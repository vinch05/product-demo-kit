const reports = [
  {id: 'q3', name: 'Q3 Summary', period: 'Jul – Sep 2026', status: 'shared', updated: 'Oct 4, 2026'},
  {id: 'sep', name: 'September Expenses', period: 'Sep 2026', status: 'ready', updated: 'Oct 2, 2026'},
  {id: 'tax', name: 'Tax Prep Draft', period: 'Jan – Sep 2026', status: 'draft', updated: 'Sep 28, 2026'},
];
const label = {draft: 'Draft', ready: 'Ready', shared: 'Shared'};
const view = document.getElementById('view');
const title = document.getElementById('title');
const modal = document.getElementById('modal');

const pages = {
  dashboard: () => `
    <div class="promo"><b>New: Reports</b> Turn your transactions into a shareable summary in seconds. <a class="btn" href="#/reports" style="margin-left:auto">Open Reports</a></div>
    <div class="cards">
      <div class="card"><h3>Income this quarter</h3><div class="big">$48,920</div><small>+12% vs last quarter</small></div>
      <div class="card"><h3>Expenses this quarter</h3><div class="big">$17,340</div><small>214 transactions</small></div>
      <div class="card"><h3>Open invoices</h3><div class="big">7</div><small>$9,180 outstanding</small></div>
    </div>
    <div class="panel"><div class="panel-head"><h2>Recent activity</h2></div>
      <table><tr><th>DATE</th><th>DESCRIPTION</th><th>AMOUNT</th></tr>
      <tr><td>Oct 6</td><td>Invoice #1042 paid · Brightline Co.</td><td>$2,400</td></tr>
      <tr><td>Oct 5</td><td>Software subscription</td><td>−$129</td></tr>
      <tr><td>Oct 3</td><td>Invoice #1041 sent · Northwind</td><td>$3,150</td></tr></table></div>`,
  reports: () => `
    <div class="panel"><div class="panel-head"><h2>Reports</h2><button class="btn" id="new">+ New report</button></div>
      <table><tr><th>NAME</th><th>PERIOD</th><th>STATUS</th><th>UPDATED</th></tr>
      ${reports.map((r) => `<tr data-row="${r.id}"><td><a href="#/report/${r.id}">${r.name}</a></td><td>${r.period}</td><td><span class="pill ${r.status}">${label[r.status]}</span></td><td>${r.updated}</td></tr>`).join('')}
      </table></div>`,
  report: (id) => {
    const r = reports.find((x) => x.id === id) ?? reports[0];
    const heights = [55, 72, 48, 80, 66, 90];
    return `
    <div class="panel"><div class="panel-head"><h2>${r.name}</h2><span class="pill ${r.status}" style="margin-left:14px">${label[r.status]}</span><button class="btn" id="export">Export PDF</button></div>
      <div class="summary">
        <div class="card"><h3>Income</h3><div class="big">$48,920</div></div>
        <div class="card"><h3>Expenses</h3><div class="big">$17,340</div></div>
        <div class="card"><h3>Net profit</h3><div class="big">$31,580</div></div>
        <div class="card"><h3>Margin</h3><div class="big">64.5%</div></div>
      </div>
      <div class="panel" style="margin-top:18px"><div class="panel-head"><h2>Net profit by month</h2></div>
        <div class="bars">${heights.map((h) => `<div style="height:${h}%"></div>`).join('')}</div>
        <div class="months"><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span></div>
      </div></div>`;
  },
};

const openNew = () => {
  modal.innerHTML = `<div class="overlay"><div class="dialog">
    <h2>New report</h2><p>Pick a period and what to include. We do the math.</p>
    <label>Report name</label><input id="name" placeholder="e.g. Q4 Summary" />
    <label>Period</label><select id="period"><option>Oct – Dec 2026</option><option>Jul – Sep 2026</option></select>
    <label>Include</label><div class="checks"><span>☑ Income</span><span>☑ Expenses</span><span>☐ Invoices</span></div>
    <div class="vendor">⚡ Powered by <b>VendorPay</b> · SOC 2 compliant</div>
    <div class="actions"><button class="btn ghost" id="cancel">Cancel</button><button class="btn" id="create">Create</button></div>
  </div></div>`;
  document.getElementById('cancel').onclick = () => (modal.innerHTML = '');
  document.getElementById('create').onclick = () => {
    const name = document.getElementById('name').value || 'Q4 Summary';
    reports.unshift({id: 'q4', name, period: document.getElementById('period').value, status: 'ready', updated: 'Just now'});
    modal.innerHTML = '';
    location.hash = '#/report/q4';
  };
};

const render = () => {
  const [page = 'dashboard', id] = location.hash.replace('#/', '').split('/');
  const fn = pages[page] ?? pages.dashboard;
  title.textContent = page === 'report' ? 'Reports' : page[0].toUpperCase() + page.slice(1);
  view.innerHTML = fn(id);
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === (page === 'report' ? 'reports' : page)));
  document.getElementById('new')?.addEventListener('click', openNew);
};
window.addEventListener('hashchange', render);
render();
