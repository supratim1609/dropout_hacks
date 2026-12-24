export const LOADER_SEEN = "dropout_seen_loader";

/** Runs before first paint, so returning visitors never see a flash of the loader */
export const loaderScript = `try{if(localStorage.getItem("${LOADER_SEEN}"))document.documentElement.dataset.seen=""}catch(e){}`;
