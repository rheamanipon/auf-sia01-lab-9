// API Configuration
const SUPABASE_URL = 'https://dcqqwcwkqrgrnftnbzuc.supabase.co';
const SUPABASE_KEY = 'sb_publishable_7RDuZtuPyLdGvwMKyENlog_0QYAz7m9';
const DROPBOX_TOKEN = 'sl.u.AGY28Opo69JkBEiw0rS9ap1H7aYpNel8dItBT_b2I0HQyVE-EW-L5e0XdDvBpNhFsmYSeVt1Wi5jbIHBbB7j2uSpoiHvcgUvZ2P5DFmKoWjBZRK-Pzb0B6lHNz4jsMFQw1cHP5NDc-CDnqK0bdeB4H-xgrhurELaGmsVzvckoXWpHt6KOI_6BFvXndoZrjLQvJdwRxs2s7GIgwMOHH1_gn7njhq9-lxncjMeKOYc5WI72APdilRidq-vTyYTVDfa3QDk-4X6VqULOpjfr2-w-ilNLpkarqDbu-OEmKyx443jL4SBdwcdqR8Y1CCnvNwIR-Mxsyh_RV0gictXBRt8MB4JxyGJi_KNXwwpJHmg2rX3C21jRfey0XqrxciX-uGKrm1NvMHtRdmrbfz4RDo2i96ZukCRoIMsdhT8wfjHGCN83lTDH6jNtcayRy2sfwJbD1UAp5rzEiwJNHXK_Ome12Gc4A9O0nfbr0AJSTrSo4W6S7xEytaUkf6ZFGqf-tL8BeyUhBL8-FO05ujBcvTvDLII4U0U7nEAx2dx-40x8wRYbIe8q6h8VuFYBxSRJpP7WESjPt6zuV9z9Qws_AUFelNUePjtmMF6NaoESS6UlQIsNyftAQkbnV1IYG2gw-cwifIVkxiQK71MDom3LbzHuFSOLiAuAiwNiKOeKU-TCoj8bE38ba_WhaPhn5UwXwdCEvFUVo-a_5bzNvGPbA-iIpi3ydx7yCA8uIQKyznLns-DQUH-DctzhuYfpeuT4b5f-T0eNJHVQaLNoZ2SZVd9tLM2psPQY_rwlM6inNA9jYGLjLDGYSoeD3IXGesvNnA29Ug5ieDNh8rzgpOGUWoNs0wjpRvzLLeTF3-496TSV8HQOlcT8bC9RprwbUE7jASmfGVW8wEIkNwy5SL3thb27jZg6f9YAa-ITVRP6Z5yLDuGEhlWDtfvTHWFHOXFOe1OzsPyBqc8LE6NwTSO1XLszpCjtK8A9AmKdBC_tJV8zcs6qpxYIcvBd_kUmQjCOXyrdtiH2UkL-wYVuEMiKQ3uxMSXKDhUTT270w0iv7ioBUD5rdNQIcD7RZytRUD-omQWGcTJaSgr9cHuB1Mm3nlNKh5Xk_DaVqfOXcUK3J6PUqOz49klgFPYcIwYUmjR1c3jS6JW2X-Nfz3Qxu47Y2zewNwEnrpoG_E8EtXaHbhqAjk7zip-ceb28WBW-3s9BQ87sFsYpku9U-ZqxkAlNXyxvhXxpkAxNUKk52xZQQ9xSqkwqi9eT7r5RVeTcKNtsHqCL51VIm3FLzl_cZZLT0HNXRuEClrObH5ro01Chzv2Dszpqi-G6kV0Ggxkas5jxzgjDsliHEacRQqyhDoyx1bs6n6pxAy4yATJVsmDc-jUYPz4VEBZU2GSCLAVSWPyFSGnFV6KNx_f69eYCppJSZANJU6cB_-OyB6HbGVpdaL1iuW8YX29IRRJByOxvC4c6Pew5BI';
const DROPBOX_FOLDER = '/job-application-uploader';
const MAX_FILE_SIZE = 10 * 1024 * 1024;

// DOM Elements
const listPage = {
  container: document.getElementById('jobs-container'),
  loading: document.getElementById('jobs-loading'),
  error: document.getElementById('jobs-error')
};

const jobPage = {
  loading: document.getElementById('job-loading'),
  error: document.getElementById('job-error'),
  detail: document.getElementById('job-detail'),
  content: document.getElementById('job-content'),
  title: document.getElementById('job-title'),
  description: document.getElementById('job-description'),
  salary: document.getElementById('job-salary'),
  deadline: document.getElementById('job-deadline'),
  skills: document.getElementById('job-skills'),
  form: document.getElementById('application-form'),
  section: document.getElementById('application-section'),
  jobId: document.getElementById('job-id'),
  email: document.getElementById('applicant-email'),
  file: document.getElementById('cv-file'),
  status: document.getElementById('application-status')
};

// Helper Functions
function parseSkills(data) {
  if (Array.isArray(data)) return data;
  if (typeof data === 'string') return data.split(',').map(s => s.trim()).filter(Boolean);
  return [];
}

function renderSkills(container, skills) {
  container.innerHTML = '';
  const items = skills.length ? skills : ['Not specified'];
  items.forEach(skill => {
    const li = document.createElement('li');
    li.textContent = skill;
    container.appendChild(li);
  });
}

function showMessage(element, text, isError = false) {
  if (!element) return;
  element.textContent = text;
  element.className = isError ? 'error' : 'success';
  element.classList.remove('hidden');
}

function formatDate(date) {
  return date ? new Date(date).toLocaleDateString() : 'Not specified';
}

// API Calls
async function fetchSupabase(table, filter = '') {
  const url = `${SUPABASE_URL}/rest/v1/${table}${filter}`;
  const response = await fetch(url, {
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json'
    }
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function uploadFile(file) {
  const path = `${DROPBOX_FOLDER}/${Date.now()}-${file.name}`;
  const response = await fetch('https://content.dropboxapi.com/2/files/upload', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${DROPBOX_TOKEN}`,
      'Content-Type': 'application/octet-stream',
      'Dropbox-API-Arg': JSON.stringify({ path, mode: 'add', autorename: true })
    },
    body: file
  });
  if (!response.ok) throw new Error('Upload failed');
  const data = await response.json();
  return data.path_lower || data.path_display;
}

async function getShareLink(path) {
  let response = await fetch('https://api.dropboxapi.com/2/sharing/create_shared_link_with_settings', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${DROPBOX_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ path, settings: { requested_visibility: 'public' } })
  });

  if (response.ok) return (await response.json()).url;

  const error = await response.json();
  if (error.error?.['.tag'] === 'shared_link_already_exists') {
    response = await fetch('https://api.dropboxapi.com/2/sharing/list_shared_links', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${DROPBOX_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ path, direct_only: true })
    });
    const data = await response.json();
    return data.links?.[0]?.url;
  }
  throw new Error('Share link failed');
}

async function saveApplication(jobId, email, cvUrl) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/jobs_applicants`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ job_id: Number(jobId), email, cv_url: cvUrl })
  });
  if (!response.ok) throw new Error('Save failed');
}

// Job List Page
function renderJobCard(job) {
  const card = document.createElement('article');
  card.className = 'job-card';
  
  const skillsList = parseSkills(job.required_skills);
  const skillsHtml = skillsList.map(s => `<li>${s}</li>`).join('');
  
  card.innerHTML = `
    <h2>${job.position || 'Untitled Job'}</h2>
    <p>${job.description || 'No description'}</p>
    <p>Salary: ${job.salary || 'Not specified'}</p>
    <p>Ends at: ${formatDate(job.ends_at)}</p>
    <strong>Required Skills:</strong>
    <ul class="skill-list">${skillsHtml || '<li>Not specified</li>'}</ul>
    <a href="job.html?id=${encodeURIComponent(job.id)}" class="apply-button">View job / Apply</a>
  `;
  
  listPage.container.appendChild(card);
}

async function loadJobs() {
  try {
    listPage.loading.textContent = 'Loading jobs...';
    listPage.loading.style.display = 'block';
    listPage.error.classList.add('hidden');
    listPage.container.innerHTML = '';
    
    const jobs = await fetchSupabase('jobs', '?select=*');
    if (!jobs.length) {
      listPage.loading.textContent = 'No jobs available';
      return;
    }
    
    listPage.loading.classList.add('hidden');
    listPage.loading.style.display = 'none';
    jobs.forEach(renderJobCard);
  } catch (error) {
    listPage.loading.classList.add('hidden');
    listPage.loading.style.display = 'none';
    listPage.error.classList.remove('hidden');
    listPage.error.textContent = `Error: ${error.message}`;
  }
}

// Job Detail Page
function renderJobDetail(job) {
  jobPage.title.textContent = job.position || 'Untitled Job';
  jobPage.description.textContent = job.description || 'No description';
  jobPage.salary.textContent = `Salary: ${job.salary || 'Not specified'}`;
  jobPage.deadline.textContent = `Ends at: ${formatDate(job.ends_at)}`;
  renderSkills(jobPage.skills, parseSkills(job.required_skills));
}

async function handleSubmit(event) {
  event.preventDefault();
  jobPage.status.classList.add('hidden');
  
  const jobId = jobPage.jobId.value?.trim();
  const email = jobPage.email.value?.trim();
  const file = jobPage.file.files?.[0];
  
  if (!jobId || !email || !file) {
    showMessage(jobPage.status, 'Please fill all fields', true);
    return;
  }
  
  if (file.size > MAX_FILE_SIZE) {
    showMessage(jobPage.status, 'File too large (max 10MB)', true);
    return;
  }
  
  try {
    showMessage(jobPage.status, 'Processing...');
    const filePath = await uploadFile(file);
    const shareLink = await getShareLink(filePath);
    await saveApplication(jobId, email, shareLink);
    showMessage(jobPage.status, 'Application submitted!');
    jobPage.form.reset();
  } catch (error) {
    showMessage(jobPage.status, error.message, true);
  }
}

async function loadJobDetail() {
  try {
    const jobId = new URLSearchParams(window.location.search).get('id');
    if (!jobId) throw new Error('No job selected');

    jobPage.loading.textContent = 'Loading job details...';
    jobPage.loading.style.display = 'block';
    jobPage.loading.classList.remove('hidden');
    jobPage.detail.classList.add('hidden');
    jobPage.content.classList.add('hidden');
    jobPage.section.classList.add('hidden');
    jobPage.error.classList.add('hidden');

    const jobs = await fetchSupabase('jobs', `?select=*&id=eq.${encodeURIComponent(jobId)}`);
    const job = jobs[0];
    if (!job) throw new Error('Job not found');

    renderJobDetail(job);
    jobPage.jobId.value = job.id;
    jobPage.loading.classList.add('hidden');
    jobPage.loading.style.display = 'none';
    jobPage.content.classList.remove('hidden');
    jobPage.detail.classList.remove('hidden');
    jobPage.section.classList.remove('hidden');
    jobPage.form.addEventListener('submit', handleSubmit);
  } catch (error) {
    jobPage.loading.classList.add('hidden');
    jobPage.loading.style.display = 'none';
    jobPage.section.classList.add('hidden');
    jobPage.detail.classList.add('hidden');
    jobPage.content.classList.add('hidden');
    jobPage.error.classList.remove('hidden');
    jobPage.error.textContent = error.message;
  }
}

// Initialize
if (listPage.container) loadJobs();
if (jobPage.loading) loadJobDetail();
