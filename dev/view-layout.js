window.Vaadin ||= {};
window.Vaadin.featureFlags ||= {};
window.Vaadin.featureFlags.viewLayoutComponent = true;
await Promise.all([
  import('@vaadin/view-layout'),
  import('@vaadin/breadcrumbs'),
  import('@vaadin/button'),
  import('@vaadin/grid'),
  import('@vaadin/tabs'),
]);

const members = [
  ['Alex Morgan', 'alex@northline.example', 'Owner'],
  ['Sam Rivera', 'sam@northline.example', 'Admin'],
  ['Robin Shah', 'robin@northline.example', 'Member'],
  ['Jo Kim', 'jo@northline.example', 'Member'],
  ['Nora Ali', 'nora@northline.example', 'Member'],
  ['Emil Berg', 'emil@northline.example', 'Member'],
];

for (const [name, email, role] of members) {
  const item = document.createElement('li');
  const person = document.createElement('div');
  const address = document.createElement('small');
  address.textContent = email;
  person.append(name, address);
  item.append(person, role);
  document.querySelector('#member-list').append(item);
}

document.querySelector('#export-members').addEventListener('click', () => {
  const csv = [['Name', 'Email', 'Role'], ...members].map((row) => row.join(',')).join('\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  link.download = 'northline-members.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 0);
});

const tabs = document.querySelector('#settings-tabs');
tabs.addEventListener('selected-changed', () => {
  document.querySelector('#members').hidden = tabs.selected !== 0;
  document.querySelector('#invitations').hidden = tabs.selected !== 1;
});

const dialog = document.querySelector('#invite-dialog');
for (const button of document.querySelectorAll('[data-invite]')) {
  button.addEventListener('click', () => {
    dialog.returnValue = '';
    dialog.showModal();
  });
}

dialog.addEventListener('close', () => {
  if (dialog.returnValue === 'invite') {
    const item = document.createElement('li');
    const status = document.createElement('small');
    status.textContent = 'Pending';
    item.append(dialog.querySelector('input').value, status);
    document.querySelector('#invite-list').append(item);
    tabs.selected = 1;
  }
  dialog.querySelector('form').reset();
});

document.querySelector('#bookings').items = [
  { guest: 'Alex Morgan', room: 'Garden suite 1', arrival: '13:30' },
  { guest: 'Nora Ali', room: 'Garden suite 2', arrival: '14:00' },
  { guest: 'Sam Rivera', room: 'Courtyard double', arrival: '15:15' },
  { guest: 'Jo Kim', room: 'Terrace studio', arrival: '16:30' },
  { guest: 'Robin Shah', room: 'Courtyard twin', arrival: '19:45' },
];

const workshop = document.querySelector('#workshop');
const workshopTabs = workshop.querySelector('#workshop-tabs');
workshopTabs.addEventListener('selected-changed', () => {
  for (const tab of workshopTabs.items) {
    document.getElementById(tab.getAttribute('aria-controls')).hidden =
      tab !== workshopTabs.items[workshopTabs.selected];
  }
  workshop.scrollTop = 0;
});
