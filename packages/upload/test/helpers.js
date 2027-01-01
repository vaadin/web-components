import { MockHttpRequest } from './mock-http-request.js';

export const touchDevice = (function () {
  try {
    document.createEvent('TouchEvent');
    return true;
  } catch (_) {
    return false;
  }
})();

let fileCounter = 0;

/**
 * Creates a File suitable to add to FormData.
 */
export function createFile(fileSize, contentType) {
  const array = [];
  for (let i = 0; i < (fileSize || 512); i++) {
    array.push('A');
  }
  const file = new Blob([new Uint8Array(array)], { type: contentType || 'application/x-octet-stream' });
  file.name = `file-${fileCounter}`;
  fileCounter += 1;
  return file;
}

/**
 * Creates an array of Files suitable to add to FormData.
 */
export function createFiles(arraySize, fileSize, contentType) {
  const files = [];
  for (let i = 0; i < arraySize; i++) {
    files.push(createFile(fileSize, contentType));
  }
  return files;
}

/**
 * Creates a FileSystemFileEntry object suitable to be used in a DataTransferItem.
 */
export function createFileSystemFileEntry(fileSize, contentType) {
  const file = createFile(fileSize, contentType);
  return {
    isFile: true,
    isDirectory: false,
    file(callback) {
      callback(file);
    },
    _file: file, // expose the file for assertions
  };
}

/**
 * Creates a FileSystemFileEntry object that returns an error when trying to read the file.
 */
export function createUnreadableFileSystemFileEntry() {
  return {
    isFile: true,
    isDirectory: false,
    file(_, errorCallback) {
      if (errorCallback) {
        errorCallback(new DOMException('File could not be read'));
      }
    },
  };
}

/**
 * Creates a FileSystemDirectoryEntry object suitable to be used in a DataTransferItem.
 */
export function createFileSystemDirectoryEntry(fileEntries) {
  const batchSize = 100;
  return {
    isFile: false,
    isDirectory: true,
    createReader() {
      let index = 0;
      return {
        readEntries(callback) {
          const batch = fileEntries.slice(index, index + batchSize);
          index += batch.length;
          callback(batch);
        },
      };
    },
  };
}

/**
 * Creates a FileSystemDirectoryEntry object that returns an error when trying to read the directory.
 */
export function createUnreadableFileSystemDirectoryEntry() {
  return {
    isFile: false,
    isDirectory: true,
    createReader() {
      return {
        readEntries(_, errorCallback) {
          if (errorCallback) {
            errorCallback(new DOMException('Directory could not be read'));
          }
        },
      };
    },
  };
}

/**
 * Creates xhr objects configured for testing
 *
 *  @param cfg Object
 *     size: size of the request
 *     connectTime: time to sleep before notifying any progress
 *     uploadTime: time to spend
 *     stepTime: time between two progress updates
 *     serverTime: time to sleep in server after progress is 100%
 *     serverMessage: the payload sent by server.
 *     serverType: the contentType of the serverResponse.
 *     serverValidation: a function run once the file has been sent.
 */
export function xhrCreator(c) {
  c ||= {};
  const cfg = {
    size: c.size || 100,
    connectTime: c.connectTime || 10,
    uploadTime: c.uploadTime || 10,
    stepTime: c.stepTime || 5,
    serverTime: c.serverTime || 10,
    serverMessage: c.message || '{"message": "ok"}',
    serverType: c.serverType || 'application/json',
    serverValidation: c.serverValidation || function () {},
    sync: c.sync || false,
  };
  return function () {
    const xhr = new MockHttpRequest();
    xhr.upload = {
      onprogress() {},
    };
    xhr.abort = function () {
      if (xhr.onabort) {
        xhr.onabort();
      }
    };
    xhr.onsend = function () {
      if (xhr.upload.onloadstart) {
        xhr.upload.onloadstart();
      }
      const total = cfg.size;
      let done = 0;
      const step = (total / cfg.uploadTime) * cfg.stepTime;

      function finish() {
        const error = cfg.serverValidation(xhr);
        if (error) {
          xhr.setResponseHeader('Content-Type', cfg.serverType);
          const status = error.status !== undefined ? error.status : 500;
          const statusText = error.statusText || error;
          xhr.receive(status, { error: statusText });
        } else if (xhr.readyState === 0) {
          xhr.onreadystatechange();
        } else if (xhr.readyState < 4) {
          xhr.setResponseHeader('Content-Type', cfg.serverType);
          xhr.receive(200, cfg.serverMessage);
        }
      }

      function progress() {
        // Check if handler still exists (may be null after abort cleanup)
        if (xhr.upload.onprogress) {
          xhr.upload.onprogress({ total, loaded: done });
        }
        if (done < total) {
          if (cfg.sync) {
            done = Math.min(total, done + step);
            progress();
          } else {
            setTimeout(progress, cfg.stepTime);
            done = Math.min(total, done + step);
          }
        } else if (cfg.sync) {
          finish();
        } else {
          setTimeout(finish, cfg.serverTime);
        }
      }

      if (cfg.sync) {
        progress();
      } else {
        setTimeout(progress, cfg.connectTime);
      }
    };
    return xhr;
  };
}

/**
 * Removes a file at given index.
 */
export function removeFile(upload, idx = 0) {
  const files = upload.querySelectorAll('vaadin-upload-file');
  const file = files[idx];
  file.shadowRoot.querySelector('[part="remove-button"]').click();
}

/**
 * Adds files to the upload component through the file input (with validation).
 * @param {HTMLElement} upload - The upload component
 * @param {File[]} files - Array of files to add
 */
export function addFilesViaInput(upload, files) {
  const input = upload.$.fileInput;
  // We can't simply assign `files` property of input[type="file"].
  // Tweaking __proto__ to make it assignable.
  Object.setPrototypeOf(input, HTMLElement.prototype);
  input.files = files;
  input.dispatchEvent(new Event('change'));
}
