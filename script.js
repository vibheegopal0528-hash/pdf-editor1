window.addEventListener("DOMContentLoaded", () => {

  const upload=document.getElementById("pdfUpload");
  const viewer=document.getElementById("viewer");
  const sidebar=document.getElementById("sidebar");
  
  const addTextBtn=document.getElementById("addText");
  
  const zoomIn=document.getElementById("zoomIn");
  const zoomOut=document.getElementById("zoomOut");
  const zoomLabel=document.getElementById("zoomLabel");
  
  const colorPicker=document.getElementById("colorPicker");
  const fontSizeInput=document.getElementById("fontSize");
  
  pdfjsLib.GlobalWorkerOptions.workerSrc=
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js";
  
  let pages=[];
  let selected=null;
  
  let zoom=1;
  let scale=1.5;
  
  
  /* CLEAR */
  
  function clearSelection(){
  
  if(selected){
  
  selected.classList.remove(
  "selected"
  );
  
  selected=null;
  
  }
  
  }
  
  
  /* ZOOM */
  
  function applyZoom(){
  
  viewer.style.transform=
  `scale(${zoom})`;
  
  viewer.style.transformOrigin=
  "top left";
  
  zoomLabel.innerText=
  Math.round(zoom*100)+"%";
  
  }
  
  zoomIn.onclick=()=>{
  
  zoom+=0.1;
  
  applyZoom();
  
  };
  
  zoomOut.onclick=()=>{
  
  zoom=Math.max(
  0.5,
  zoom-0.1
  );
  
  applyZoom();
  
  };
  
  
  /* DRAG */
  
  function makeDraggable(el){
  
  let dragging=false;
  
  let offsetX=0;
  let offsetY=0;
  
  el.addEventListener(
  "mousedown",
  (e)=>{
  
  if(
  el.isContentEditable &&
  document.activeElement===el
  ){
  return;
  }
  
  dragging=true;
  
  const rect=
  el.getBoundingClientRect();
  
  offsetX=
  e.clientX-rect.left;
  
  offsetY=
  e.clientY-rect.top;
  
  }
  );
  
  document.addEventListener(
  "mousemove",
  (e)=>{
  
  if(!dragging)return;
  
  const parent=
  el.parentElement.getBoundingClientRect();
  
  el.style.left=
  (e.clientX-parent.left-offsetX)
  +"px";
  
  el.style.top=
  (e.clientY-parent.top-offsetY)
  +"px";
  
  }
  );
  
  document.addEventListener(
  "mouseup",
  ()=>{
  
  dragging=false;
  
  }
  );
  
  }
  
  
  /* LOAD PDF */
  
  upload.addEventListener(
  "change",
  async(e)=>{
  
  const file=
  e.target.files[0];
  
  if(!file)return;
  
  viewer.innerHTML="";
  sidebar.innerHTML="";
  pages=[];
  
  const data=
  await file.arrayBuffer();
  
  const pdf=
  await pdfjsLib.getDocument({
  data
  }).promise;
  
  
  for(
  let i=1;
  i<=pdf.numPages;
  i++
  ){
  
  const page=
  await pdf.getPage(i);
  
  const viewport=
  page.getViewport({
  scale
  });
  
  
  /* PAGE */
  
  const wrapper=
  document.createElement(
  "div"
  );
  
  wrapper.className=
  "page-wrapper";
  
  wrapper.style.position=
  "relative";
  
  wrapper.style.width=
  viewport.width+"px";
  
  wrapper.style.height=
  viewport.height+"px";
  
  
  /* PDF CANVAS */
  
  const canvas=
  document.createElement(
  "canvas"
  );
  
  const ctx=
  canvas.getContext(
  "2d"
  );
  
  canvas.width=
  viewport.width;
  
  canvas.height=
  viewport.height;
  
  canvas.style.position=
  "relative";
  
  canvas.style.zIndex=
  "1";
  
  wrapper.appendChild(
  canvas
  );
  
  viewer.appendChild(
  wrapper
  );
  
  await page.render({
  
  canvasContext:ctx,
  viewport
  
  }).promise;
  
  
  /* TEXT EXTRACTION */
  
  const textContent=
  await page.getTextContent();
  
  textContent.items.forEach(item=>{
  
  const tx=
  pdfjsLib.Util.transform(
  viewport.transform,
  item.transform
  );
  
  const div=
  document.createElement(
  "div"
  );
  
  div.className=
  "pdf-text";
  
  div.contentEditable=
  true;
  
  div.spellcheck=
  false;
  
  div.textContent=
  item.str;
  
  div.style.position=
  "absolute";
  
  div.style.left=
  tx[4]+"px";
  
  div.style.top=
  (tx[5]-10)+"px";
  
  div.style.fontSize=
  Math.abs(
  item.transform[0]
  )+"px";
  
  div.style.color=
  "rgba(0,0,0,0.01)";
  
  div.style.caretColor=
  "black";
  
  div.style.background=
  "transparent";
  
  div.style.cursor=
  "text";
  
  div.style.zIndex=
  "2";
  
  wrapper.appendChild(
  div
  );
  
  
  /* EDIT */
  
  div.addEventListener(
  "dblclick",
  (e)=>{
  
  e.stopPropagation();
  
  clearSelection();
  
  selected=div;
  
  div.classList.add(
  "selected"
  );
  
  div.style.color=
  "black";
  
  div.focus();
  
  }
  );
  
  
  div.addEventListener(
  "blur",
  ()=>{
  
  div.style.color=
  "rgba(0,0,0,0.01)";
  
  }
  );
  
  });
  
  
  pages.push(
  wrapper
  );
  
  
  /* THUMBNAIL */
  
  const thumb=
  document.createElement(
  "div"
  );
  
  thumb.className=
  "page-thumb";
  
  const thumbCanvas=
  document.createElement(
  "canvas"
  );
  
  const thumbCtx=
  thumbCanvas.getContext(
  "2d"
  );
  
  const thumbViewport=
  page.getViewport({
  scale:0.25
  });
  
  thumbCanvas.width=
  thumbViewport.width;
  
  thumbCanvas.height=
  thumbViewport.height;
  
  await page.render({
  
  canvasContext:thumbCtx,
  viewport:thumbViewport
  
  }).promise;
  
  thumb.appendChild(
  thumbCanvas
  );
  
  const label=
  document.createElement(
  "div"
  );
  
  label.innerText=
  "Page "+i;
  
  thumb.appendChild(
  label
  );
  
  thumb.onclick=()=>{
  
  wrapper.scrollIntoView({
  
  behavior:"smooth"
  
  });
  
  };
  
  sidebar.appendChild(
  thumb
  );
  
  }
  
  }
  );
  
  
  /* ADD TEXT */
  
  addTextBtn.onclick=()=>{
  
  const value=
  prompt(
  "Enter text"
  );
  
  if(!value)return;
  
  const page=
  pages[0];
  
  if(!page)return;
  
  const box=
  document.createElement(
  "div"
  );
  
  box.className=
  "text-box";
  
  box.contentEditable=
  true;
  
  box.innerText=
  value;
  
  box.style.left=
  "100px";
  
  box.style.top=
  "100px";
  
  box.style.fontSize=
  fontSizeInput.value+"px";
  
  box.style.color=
  colorPicker.value;
  
  page.appendChild(
  box
  );
  
  makeDraggable(
  box
  );
  
  box.onclick=()=>{
  
  clearSelection();
  
  selected=box;
  
  box.classList.add(
  "selected"
  );
  
  box.focus();
  
  };
  
  };
  
  
  /* DELETE */
  
  document.addEventListener(
  "keydown",
  (e)=>{
  
  if(
  (e.key==="Delete"||
  e.key==="Backspace")
  && selected
  ){
  
  selected.remove();
  
  selected=null;
  
  }
  
  }
  );
  
  
  /* UNSELECT */
  
  viewer.onclick=()=>{
  
  clearSelection();
  
  };
  
  
  /* STYLE */
  
  fontSizeInput.oninput=()=>{
  
  if(selected){
  
  selected.style.fontSize=
  fontSizeInput.value+
  "px";
  
  }
  
  };
  
  colorPicker.oninput=()=>{
  
  if(selected){
  
  selected.style.color=
  colorPicker.value;
  
  }
  
  };
  
  });
  .logo{

    text-align:center;
    
    font-size:22px;
    
    margin-bottom:20px;
    
    color:white;
    
    }
    
    .upload-btn{
    
    background:linear-gradient(
    135deg,
    #3b82f6,
    #8b5cf6
    );
    
    padding:10px 15px;
    
    border-radius:12px;
    
    cursor:pointer;
    
    font-weight:bold;
    
    }
    
    .empty-screen{
    
    height:100%;
    
    display:flex;
    
    flex-direction:column;
    
    justify-content:center;
    
    align-items:center;
    
    color:white;
    
    opacity:0.8;
    
    }
    
    .empty-screen i{
    
    font-size:90px;
    
    margin-bottom:20px;
    
    }
    
    #zoomLabel{
    
    padding:10px;
    
    font-weight:bold;
    
    }