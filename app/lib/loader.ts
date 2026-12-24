export const LOADER_SEEN = "dropout_seen_loader_2";

/** Runs before first paint, so returning visitors never see a flash of the loader */
export const loaderScript = `try{if(localStorage.getItem("${LOADER_SEEN}"))document.documentElement.dataset.seen=""}catch(e){}`;

/**
 * Sits right after the loader's canvas and starts it while the page is still downloading.
 * The drawing lives in public/loader.js, on its own thread. data-loader says whether it is running.
 */
export const loaderStart = `(function(){var d=document.documentElement,c=document.getElementById("loader-canvas");
if(!c||d.dataset.seen!==undefined||matchMedia("(prefers-reduced-motion: reduce)").matches||!c.transferControlToOffscreen||!window.Worker)return;
try{var w=new Worker("/loader.js"),s=function(){return{w:innerWidth,h:innerHeight,dpr:devicePixelRatio||1}},o=c.transferControlToOffscreen();
function bad(){d.dataset.loader="fail";dispatchEvent(new Event("dropout:nofilm"))}
w.addEventListener("message",function(e){if(e.data==="fail")bad()});w.onerror=bad;
["keydown","pointerdown"].forEach(function(n){addEventListener(n,function(){d.dataset.skip=""},{once:true})});
w.postMessage({canvas:o,size:s()},[o]);addEventListener("resize",function(){w.postMessage({size:s()})});
window.__loader={worker:w,at:performance.now()};d.dataset.loader="gl"}catch(e){d.dataset.loader="fail"}})()`;

declare global {
    interface Window { __loader?: { worker: Worker; at: number } }
}
