/**
 * Development only. Browser extensions such as wallets run inside the page, so when one of them
 * fails Next shows its error as ours. This drops errors thrown by extension files and nothing else.
 */
export const ignoreExtensionErrors = `(function(){var x=/(chrome|moz|safari-web)-extension:\\/\\//;function f(e){var r=e.reason||e.error;if(x.test((r&&r.stack)||"")||x.test(e.filename||"")){e.stopImmediatePropagation();e.preventDefault()}}addEventListener("error",f,true);addEventListener("unhandledrejection",f,true)})()`;
