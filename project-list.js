class ProjectList extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.projects = [];
    this.isLoading = false;
    this.error = null;
    this.render();
  }

  connectedCallback() {
    this.fetchProjects();
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          color: #333;
          --primary-color: #0077cc;
          --border-color: #e0e0e0;
        }
        .container { max-width: 100%; padding: 1rem; }
        .loading { text-align: center; padding: 2rem; color: #757575; }
        .error { color: #d32f2f; padding: 1rem; background: #ffebee; border-radius: 4px; margin-bottom: 1rem; }
        .empty { text-align: center; padding: 2rem; color: #757575; }
        table { width: 100%; border-collapse: collapse; }
        th, td { text-align: left; padding: 0.75rem; border-bottom: 1px solid var(--border-color); }
        th { background: #f5f5f5; font-weight: 600; font-size: 0.85rem; text-transform: uppercase; color: #555; }
        tr:hover { background: #f9f9f9; }
        .cloud-badge {
          display: inline-block;
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 500;
          background: #e3f2fd;
          color: #1565c0;
          margin-right: 4px;
        }
        .count { color: #757575; font-size: 0.9rem; margin-bottom: 0.75rem; }
      </style>
      <div class="container">
        <h2>Projects</h2>
        <div class="count" id="count"></div>
        <div class="error" id="error" style="display:none;"></div>
        <div class="loading" id="loading" style="display:none;">Loading projects...</div>
        <table id="table" style="display:none;">
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th>Cloud</th>
              <th>Last Modified</th>
            </tr>
          </thead>
          <tbody id="table-body"></tbody>
        </table>
        <div class="empty" id="empty" style="display:none;">No projects found.</div>
      </div>
    `;
  }

  async fetchProjects() {
    this.setLoading(true);
    try {
      var response = await fetch('/cc-ui/v1/stacks/');
      if (!response.ok) throw new Error('API request failed: ' + response.status);
      var data = await response.json();
      this.projects = Array.isArray(data) ? data : [];
      this.updateTable();
    } catch (err) {
      this.showError(err.message);
    } finally {
      this.setLoading(false);
    }
  }

  updateTable() {
    var tbody = this.shadowRoot.getElementById('table-body');
    var table = this.shadowRoot.getElementById('table');
    var empty = this.shadowRoot.getElementById('empty');
    var count = this.shadowRoot.getElementById('count');

    if (this.projects.length === 0) {
      table.style.display = 'none';
      empty.style.display = 'block';
      count.textContent = '';
      return;
    }

    count.textContent = this.projects.length + ' project' + (this.projects.length !== 1 ? 's' : '');
    table.style.display = 'table';
    empty.style.display = 'none';

    tbody.innerHTML = this.projects.map(function (p) {
      var clouds = (p.allowedClouds || []).map(function (c) {
        return '<span class="cloud-badge">' + c + '</span>';
      }).join('');
      var modified = p.lastModifiedDate ? new Date(p.lastModifiedDate).toLocaleDateString() : '-';
      return '<tr>' +
        '<td>' + (p.name || '-') + '</td>' +
        '<td>' + (p.description || '-') + '</td>' +
        '<td>' + (clouds || '-') + '</td>' +
        '<td>' + modified + '</td>' +
        '</tr>';
    }).join('');
  }

  setLoading(v) {
    this.shadowRoot.getElementById('loading').style.display = v ? 'block' : 'none';
  }

  showError(msg) {
    var el = this.shadowRoot.getElementById('error');
    el.textContent = msg;
    el.style.display = 'block';
  }
}

customElements.define('project-list', ProjectList);
