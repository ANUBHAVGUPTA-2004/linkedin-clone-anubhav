const API_BASE = prompt('Enter backend URL (e.g. https://your-backend.onrender.com)') || '';

const authArea = document.getElementById('auth-area');
const appArea = document.getElementById('app-area');
const authBtn = document.getElementById('auth-btn');
const toggleBtn = document.getElementById('toggle-btn');
const nameIn = document.getElementById('name');
const emailIn = document.getElementById('email');
const passIn = document.getElementById('password');
const postText = document.getElementById('post-text');
const postBtn = document.getElementById('post-btn');
const postsDiv = document.getElementById('posts');
const usernameSpan = document.getElementById('username');
const logoutBtn = document.getElementById('logout');

let isLogin = true;
let currentUser = localStorage.getItem('user');

function showAuth(){
  authArea.style.display = currentUser ? 'none' : 'block';
  appArea.style.display = currentUser ? 'block' : 'none';
  if (currentUser) usernameSpan.innerText = currentUser;
}

toggleBtn.onclick = () => {
  isLogin = !isLogin;
  document.getElementById('auth-title').innerText = isLogin ? 'Login' : 'Register';
  authBtn.innerText = isLogin ? 'Login' : 'Register';
  nameIn.style.display = isLogin ? 'none' : 'block';
  toggleBtn.innerText = isLogin ? 'Switch to Register' : 'Switch to Login';
};

authBtn.onclick = async () => {
  const name = nameIn.value.trim();
  const email = emailIn.value.trim();
  const password = passIn.value.trim();
  if (!email || !password || (!isLogin && !name)) return alert('Please fill fields');
  try {
    if (isLogin) {
      const res = await fetch(API_BASE + '/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,password})});
      const data = await res.json();
      if (!res.ok) return alert(data.message || 'Login failed');
      localStorage.setItem('user', data.name);
      currentUser = data.name;
      showAuth();
      loadPosts();
    } else {
      const res = await fetch(API_BASE + '/api/auth/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,email,password})});
      const data = await res.json();
      if (!res.ok) return alert(data.message || 'Register failed');
      alert('Registered! Please login now.');
      toggleBtn.click(); // switch to login
    }
  } catch (err){ alert('Error: ' + err.message); }
};

postBtn.onclick = async () => {
  const text = postText.value.trim();
  if (!text) return alert('Write something');
  try {
    const res = await fetch(API_BASE + '/api/posts',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({user:currentUser,text})});
    if (!res.ok) { const d=await res.json(); return alert(d.message||'Error'); }
    postText.value = '';
    loadPosts();
  } catch (err){ alert(err.message); }
};

logoutBtn.onclick = () => { localStorage.removeItem('user'); currentUser = null; showAuth(); };

async function loadPosts(){
  try {
    const res = await fetch(API_BASE + '/api/posts');
    const data = await res.json();
    postsDiv.innerHTML = data.map(p=>`<div class="post"><b>${p.user}</b> <i style="float:right">${new Date(p.createdAt).toLocaleString()}</i><p>${p.text}</p></div>`).join('');
  } catch (err){ postsDiv.innerHTML = '<p>Error loading posts</p>'; }
}

showAuth();
if (currentUser) loadPosts();
