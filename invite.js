(()=>{
  const modal=document.getElementById('group-invite');
  const key='tasheel:group-invite:seen:v1';
  if(!modal||typeof modal.showModal!=='function')return;
  const seen=()=>{
    try{if(window.localStorage.getItem(key)==='1')return true;}catch{}
    try{return window.sessionStorage.getItem(key)==='1';}catch{return false;}
  };
  if(seen())return;
  modal.showModal();
  try{window.localStorage.setItem(key,'1');}catch{
    try{window.sessionStorage.setItem(key,'1');}catch{}
  }
  modal.querySelector('a').addEventListener('click',()=>modal.close());
})();
