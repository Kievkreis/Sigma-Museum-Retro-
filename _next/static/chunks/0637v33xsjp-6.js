(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,247167,(e,t,r)=>{"use strict";var n,o;t.exports=(null==(n=e.g.process)?void 0:n.env)&&"object"==typeof(null==(o=e.g.process)?void 0:o.env)?e.g.process:e.r(935451)},879854,(e,t,r)=>{"use strict";function n(){throw Error("`forbidden()` is experimental and only allowed to be enabled when `experimental.authInterrupts` is enabled.")}e.i(247167),Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"forbidden",{enumerable:!0,get:function(){return n}}),e.r(754394).HTTP_ERROR_FALLBACK_ERROR_CODE,("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},754394,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var n={HTTPAccessErrorStatus:function(){return u},HTTP_ERROR_FALLBACK_ERROR_CODE:function(){return a},getAccessFallbackErrorTypeByStatus:function(){return l},getAccessFallbackHTTPStatus:function(){return s},isHTTPAccessFallbackError:function(){return c}};for(var o in n)Object.defineProperty(r,o,{enumerable:!0,get:n[o]});let u={NOT_FOUND:404,FORBIDDEN:403,UNAUTHORIZED:401},i=new Set(Object.values(u)),a="NEXT_HTTP_ERROR_FALLBACK";function c(e){if("object"!=typeof e||null===e||!("digest"in e)||"string"!=typeof e.digest)return!1;let[t,r]=e.digest.split(";");return t===a&&i.has(Number(r))}function s(e){return Number(e.digest.split(";")[1])}function l(e){switch(e){case 401:return"unauthorized";case 403:return"forbidden";case 404:return"not-found";default:return}}("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},265713,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"isNextRouterError",{enumerable:!0,get:function(){return u}});let n=e.r(754394),o=e.r(968391);function u(e){return(0,o.isRedirectError)(e)||(0,n.isHTTPAccessFallbackError)(e)}("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},314502,(e,t,r)=>{"use strict";let n,o;Object.defineProperty(r,"__esModule",{value:!0});var u={useDynamicRouteParams:function(){return n},useDynamicSearchParams:function(){return o}};for(var i in u)Object.defineProperty(r,i,{enumerable:!0,get:u[i]});("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},976562,(e,t,r)=>{"use strict";e.i(247167),Object.defineProperty(r,"__esModule",{value:!0});var n={ReadonlyURLSearchParams:function(){return a.ReadonlyURLSearchParams},RedirectType:function(){return d.RedirectType},ServerInsertedHTMLContext:function(){return l.ServerInsertedHTMLContext},forbidden:function(){return d.forbidden},notFound:function(){return d.notFound},permanentRedirect:function(){return d.permanentRedirect},redirect:function(){return d.redirect},unauthorized:function(){return d.unauthorized},unstable_isUnrecognizedActionError:function(){return f.unstable_isUnrecognizedActionError},unstable_rethrow:function(){return d.unstable_rethrow},useParams:function(){return m},usePathname:function(){return v},useRouter:function(){return h},useSearchParams:function(){return b},useSelectedLayoutSegment:function(){return O},useSelectedLayoutSegments:function(){return g},useServerInsertedHTML:function(){return l.useServerInsertedHTML}};for(var o in n)Object.defineProperty(r,o,{enumerable:!0,get:n[o]});let u=e.r(151836)._(e.r(271645)),i=e.r(8372),a=e.r(261994),c=e.r(813258),s=e.r(314502),l=e.r(13957),f=e.r(292838),d=e.r(592805),{instrumentParamsForClientValidation:p,instrumentSearchParamsForClientValidation:y,expectCompleteParamsInClientValidation:_}={};function b(){s.useDynamicSearchParams?.("useSearchParams()");let e=(0,u.useContext)(a.SearchParamsContext);return(0,u.useMemo)(()=>e?new a.ReadonlyURLSearchParams(e):null,[e])}function v(){return s.useDynamicRouteParams?.("usePathname()"),(0,u.useContext)(a.PathnameContext)}function h(){let e=(0,u.useContext)(i.AppRouterContext);if(null===e)throw Error("invariant expected app router to be mounted");let t=(0,u.useContext)(i.LayoutRouterContext),r=t?.parentRenderTree.data.bfcacheId??0;return(0,u.useMemo)(()=>({back:e.back,forward:e.forward,refresh:e.refresh,hmrRefresh:e.hmrRefresh,push:e.push,replace:e.replace,prefetch:e.prefetch,experimental_gesturePush:e.experimental_gesturePush,bfcacheId:"_b_"+r+"_"}),[e,r])}function m(){return s.useDynamicRouteParams?.("useParams()"),(0,u.useContext)(a.PathParamsContext)}function g(e="children"){s.useDynamicRouteParams?.("useSelectedLayoutSegments()");let t=(0,u.useContext)(i.LayoutRouterContext);return t?(0,c.getSelectedLayoutSegmentPath)(t.parentTree,e):null}function O(e="children"){s.useDynamicRouteParams?.("useSelectedLayoutSegment()"),(0,u.useContext)(a.NavigationPromisesContext);let t=g(e);return(0,c.computeSelectedLayoutSegment)(t,e)}("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},592805,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var n={ReadonlyURLSearchParams:function(){return u.ReadonlyURLSearchParams},RedirectType:function(){return d},forbidden:function(){return c.forbidden},notFound:function(){return a.notFound},permanentRedirect:function(){return i.permanentRedirect},redirect:function(){return i.redirect},unauthorized:function(){return s.unauthorized},unstable_isUnrecognizedActionError:function(){return f},unstable_rethrow:function(){return l.unstable_rethrow}};for(var o in n)Object.defineProperty(r,o,{enumerable:!0,get:n[o]});let u=e.r(903680),i=e.r(124063),a=e.r(222783),c=e.r(879854),s=e.r(122683),l=e.r(115507);function f(){throw Error("`unstable_isUnrecognizedActionError` can only be used on the client.")}let d={push:"push",replace:"replace"};("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},222783,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"notFound",{enumerable:!0,get:function(){return u}});let n=e.r(754394),o=`${n.HTTP_ERROR_FALLBACK_ERROR_CODE};404`;function u(){let e=Error(o);throw e.digest=o,e}("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},903680,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"ReadonlyURLSearchParams",{enumerable:!0,get:function(){return o}});class n extends Error{constructor(){super("Method unavailable on `ReadonlyURLSearchParams`. Read more: https://nextjs.org/docs/app/api-reference/functions/use-search-params#updating-searchparams")}}class o extends URLSearchParams{append(){throw new n}delete(){throw new n}set(){throw new n}sort(){throw new n}}("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},968391,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var n={REDIRECT_ERROR_CODE:function(){return i},isRedirectError:function(){return a}};for(var o in n)Object.defineProperty(r,o,{enumerable:!0,get:n[o]});let u=e.r(476963),i="NEXT_REDIRECT";function a(e){if("object"!=typeof e||null===e||!("digest"in e)||"string"!=typeof e.digest)return!1;let t=e.digest.split(";"),[r,n]=t,o=t.slice(2,-2).join(";"),a=Number(t.at(-2));return r===i&&("replace"===n||"push"===n)&&"string"==typeof o&&!isNaN(a)&&a in u.RedirectStatusCode}("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},476963,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"RedirectStatusCode",{enumerable:!0,get:function(){return o}});var n,o=((n={})[n.SeeOther=303]="SeeOther",n[n.TemporaryRedirect=307]="TemporaryRedirect",n[n.PermanentRedirect=308]="PermanentRedirect",n);("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},124063,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var n={getRedirectError:function(){return c},getRedirectStatusCodeFromError:function(){return p},getRedirectTypeFromError:function(){return d},getURLFromRedirectError:function(){return f},permanentRedirect:function(){return l},redirect:function(){return s}};for(var o in n)Object.defineProperty(r,o,{enumerable:!0,get:n[o]});let u=e.r(476963),i=e.r(968391),a=e.r(901425);function c(e,t,r=u.RedirectStatusCode.TemporaryRedirect){let n=Error(i.REDIRECT_ERROR_CODE);return n.digest=`${i.REDIRECT_ERROR_CODE};${t};${e};${r};`,n}function s(e,t){throw c(e,t??=a.actionAsyncStorage?.getStore()?.isAction?"push":"replace",u.RedirectStatusCode.TemporaryRedirect)}function l(e,t="replace"){throw c(e,t,u.RedirectStatusCode.PermanentRedirect)}function f(e){return(0,i.isRedirectError)(e)?e.digest.split(";").slice(2,-2).join(";"):null}function d(e){if(!(0,i.isRedirectError)(e))throw Error("Not a redirect error");return e.digest.split(";",2)[1]}function p(e){if(!(0,i.isRedirectError)(e))throw Error("Not a redirect error");return Number(e.digest.split(";").at(-2))}("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},901425,(e,t,r)=>{"use strict";let n,o,u;Object.defineProperty(r,"__esModule",{value:!0});var i={actionAsyncStorage:function(){return n},workAsyncStorage:function(){return o},workUnitAsyncStorage:function(){return u}};for(var a in i)Object.defineProperty(r,a,{enumerable:!0,get:i[a]});("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},122683,(e,t,r)=>{"use strict";function n(){throw Error("`unauthorized()` is experimental and only allowed to be used when `experimental.authInterrupts` is enabled.")}e.i(247167),Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"unauthorized",{enumerable:!0,get:function(){return n}}),e.r(754394).HTTP_ERROR_FALLBACK_ERROR_CODE,("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},292838,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var n={UnrecognizedActionError:function(){return u},unstable_isUnrecognizedActionError:function(){return i}};for(var o in n)Object.defineProperty(r,o,{enumerable:!0,get:n[o]});class u extends Error{constructor(...e){super(...e),this.name="UnrecognizedActionError"}}function i(e){return!!(e&&"object"==typeof e&&e instanceof u)}("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},115507,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"unstable_rethrow",{enumerable:!0,get:function(){return function e(t){if((0,o.isNextRouterError)(t)||(0,n.isBailoutToCSRError)(t))throw t;t instanceof Error&&"cause"in t&&e(t.cause)}}});let n=e.r(132061),o=e.r(265713);("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},935451,(e,t,r)=>{var n={156:function(e){var t,r,n,o=e.exports={};function u(){throw Error("setTimeout has not been defined")}function i(){throw Error("clearTimeout has not been defined")}try{t="function"==typeof setTimeout?setTimeout:u}catch(e){t=u}try{r="function"==typeof clearTimeout?clearTimeout:i}catch(e){r=i}function a(e){if(t===setTimeout)return setTimeout(e,0);if((t===u||!t)&&setTimeout)return t=setTimeout,setTimeout(e,0);try{return t(e,0)}catch(r){try{return t.call(null,e,0)}catch(r){return t.call(this,e,0)}}}var c=[],s=!1,l=-1;function f(){s&&n&&(s=!1,n.length?c=n.concat(c):l=-1,c.length&&d())}function d(){if(!s){var e=a(f);s=!0;for(var t=c.length;t;){for(n=c,c=[];++l<t;)n&&n[l].run();l=-1,t=c.length}n=null,s=!1,function(e){if(r===clearTimeout)return clearTimeout(e);if((r===i||!r)&&clearTimeout)return r=clearTimeout,clearTimeout(e);try{r(e)}catch(t){try{return r.call(null,e)}catch(t){return r.call(this,e)}}}(e)}}function p(e,t){this.fun=e,this.array=t}function y(){}o.nextTick=function(e){var t=Array(arguments.length-1);if(arguments.length>1)for(var r=1;r<arguments.length;r++)t[r-1]=arguments[r];c.push(new p(e,t)),1!==c.length||s||a(d)},p.prototype.run=function(){this.fun.apply(null,this.array)},o.title="browser",o.browser=!0,o.env={},o.argv=[],o.version="",o.versions={},o.on=y,o.addListener=y,o.once=y,o.off=y,o.removeListener=y,o.removeAllListeners=y,o.emit=y,o.prependListener=y,o.prependOnceListener=y,o.listeners=function(e){return[]},o.binding=function(e){throw Error("process.binding is not supported")},o.cwd=function(){return"/"},o.chdir=function(e){throw Error("process.chdir is not supported")},o.umask=function(){return 0}}},o={};function u(e){var t=o[e];if(void 0!==t)return t.exports;var r=o[e]={exports:{}},i=!0;try{n[e](r,r.exports,u),i=!1}finally{i&&delete o[e]}return r.exports}u.ab="/ROOT/node_modules/next/dist/compiled/process/",t.exports=u(156)},818800,(e,t,r)=>{"use strict";var n=e.r(271645);function o(e){var t="https://react.dev/errors/"+e;if(1<arguments.length){t+="?args[]="+encodeURIComponent(arguments[1]);for(var r=2;r<arguments.length;r++)t+="&args[]="+encodeURIComponent(arguments[r])}return"Minified React error #"+e+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function u(){}var i={d:{f:u,r:function(){throw Error(o(522))},D:u,C:u,L:u,m:u,X:u,S:u,M:u},p:0,findDOMNode:null},a=Symbol.for("react.portal"),c=Symbol.for("react.recoverable"),s=Symbol.for("react.optimistic_key"),l=n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function f(e,t){return"font"===e?"":"string"==typeof t?"use-credentials"===t?t:"":void 0}r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=i,r.browser=function(e){return{$$typeof:c,_reason:e}},r.createPortal=function(e,t){var r=2<arguments.length&&void 0!==arguments[2]?arguments[2]:null;if(!t||1!==t.nodeType&&9!==t.nodeType&&11!==t.nodeType)throw Error(o(299));return function(e,t,r){var n=3<arguments.length&&void 0!==arguments[3]?arguments[3]:null;return{$$typeof:a,key:null==n?null:n===s?s:""+n,children:e,containerInfo:t,implementation:r}}(e,t,null,r)},r.flushSync=function(e){var t=l.T,r=i.p;try{if(l.T=null,i.p=2,e)return e()}finally{l.T=t,i.p=r,i.d.f()}},r.preconnect=function(e,t){"string"==typeof e&&(t=t?"string"==typeof(t=t.crossOrigin)?"use-credentials"===t?t:"":void 0:null,i.d.C(e,t))},r.prefetchDNS=function(e){"string"==typeof e&&i.d.D(e)},r.preinit=function(e,t){if("string"==typeof e&&t&&"string"==typeof t.as){var r=t.as,n=f(r,t.crossOrigin),o="string"==typeof t.integrity?t.integrity:void 0,u="string"==typeof t.fetchPriority?t.fetchPriority:void 0;"style"===r?i.d.S(e,"string"==typeof t.precedence?t.precedence:void 0,{crossOrigin:n,integrity:o,fetchPriority:u}):"script"===r&&i.d.X(e,{crossOrigin:n,integrity:o,fetchPriority:u,nonce:"string"==typeof t.nonce?t.nonce:void 0})}},r.preinitModule=function(e,t){if("string"==typeof e)if("object"==typeof t&&null!==t){if(null==t.as||"script"===t.as){var r=f(t.as,t.crossOrigin);i.d.M(e,{crossOrigin:r,integrity:"string"==typeof t.integrity?t.integrity:void 0,nonce:"string"==typeof t.nonce?t.nonce:void 0,fetchPriority:"string"==typeof t.fetchPriority?t.fetchPriority:void 0})}}else null==t&&i.d.M(e)},r.preload=function(e,t){if("string"==typeof e&&"object"==typeof t&&null!==t&&"string"==typeof t.as){var r=t.as,n=f(r,t.crossOrigin);i.d.L(e,r,{crossOrigin:n,integrity:"string"==typeof t.integrity?t.integrity:void 0,nonce:"string"==typeof t.nonce?t.nonce:void 0,type:"string"==typeof t.type?t.type:void 0,fetchPriority:"string"==typeof t.fetchPriority?t.fetchPriority:void 0,referrerPolicy:"string"==typeof t.referrerPolicy?t.referrerPolicy:void 0,imageSrcSet:"string"==typeof t.imageSrcSet?t.imageSrcSet:void 0,imageSizes:"string"==typeof t.imageSizes?t.imageSizes:void 0,media:"string"==typeof t.media?t.media:void 0})}},r.preloadModule=function(e,t){if("string"==typeof e)if(t){var r=f(t.as,t.crossOrigin);i.d.m(e,{as:"string"==typeof t.as&&"script"!==t.as?t.as:void 0,crossOrigin:r,integrity:"string"==typeof t.integrity?t.integrity:void 0,nonce:"string"==typeof t.nonce?t.nonce:void 0,fetchPriority:"string"==typeof t.fetchPriority?t.fetchPriority:void 0})}else i.d.m(e)},r.requestFormReset=function(e){i.d.r(e)},r.unstable_batchedUpdates=function(e,t){return e(t)},r.useFormState=function(e,t,r){return l.H.useFormState(e,t,r)},r.useFormStatus=function(){return l.H.useHostTransitionStatus()},r.version="19.3.0-canary-278794d7-20261002"},174080,(e,t,r)=>{"use strict";e.i(247167),!function e(){if("u">typeof __REACT_DEVTOOLS_GLOBAL_HOOK__&&"function"==typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE)try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(e)}catch(e){console.error(e)}}(),t.exports=e.r(818800)},745689,(e,t,r)=>{"use strict";var n=Symbol.for("react.transitional.element");function o(e,t,r){var o=null;if(void 0!==r&&(o=""+r),void 0!==t.key&&(o=""+t.key),"key"in t)for(var u in r={},t)"key"!==u&&(r[u]=t[u]);else r=t;return{$$typeof:n,type:e,key:o,ref:void 0!==(t=r.ref)?t:null,props:r}}r.Fragment=Symbol.for("react.fragment"),r.jsx=o,r.jsxs=o},350740,(e,t,r)=>{"use strict";var n=e.i(247167),o=Symbol.for("react.transitional.element"),u=Symbol.for("react.portal"),i=Symbol.for("react.fragment"),a=Symbol.for("react.strict_mode"),c=Symbol.for("react.profiler"),s=Symbol.for("react.consumer"),l=Symbol.for("react.context"),f=Symbol.for("react.forward_ref"),d=Symbol.for("react.suspense"),p=Symbol.for("react.memo"),y=Symbol.for("react.lazy"),_=Symbol.for("react.activity"),b=Symbol.for("react.view_transition"),v=Symbol.iterator,h={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},m=Object.assign,g={};function O(e,t,r){this.props=e,this.context=t,this.refs=g,this.updater=r||h}function R(){}function E(e,t,r){this.props=e,this.context=t,this.refs=g,this.updater=r||h}O.prototype.isReactComponent={},O.prototype.setState=function(e,t){if("object"!=typeof e&&"function"!=typeof e&&null!=e)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,t,"setState")},O.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")},R.prototype=O.prototype;var P=E.prototype=new R;P.constructor=E,m(P,O.prototype),P.isPureReactComponent=!0;var S=Array.isArray;function j(){}var T={H:null,A:null,T:null,S:null},C=Object.prototype.hasOwnProperty;function x(e,t,r){var n=r.ref;return{$$typeof:o,type:e,key:t,ref:void 0!==n?n:null,props:r}}function M(e){return"object"==typeof e&&null!==e&&e.$$typeof===o}var w=/\/+/g;function A(e,t){var r,n;return"object"==typeof e&&null!==e&&null!=e.key?(r=""+e.key,n={"=":"=0",":":"=2"},"$"+r.replace(/[=:]/g,function(e){return n[e]})):t.toString(36)}function L(e,t,r){if(null==e)return e;var n=[],i=0;return!function e(t,r,n,i,a){var c,s,l,f=typeof t;("undefined"===f||"boolean"===f)&&(t=null);var d=!1;if(null===t)d=!0;else switch(f){case"bigint":case"string":case"number":d=!0;break;case"object":switch(t.$$typeof){case o:case u:d=!0;break;case y:return e((d=t._init)(t._payload),r,n,i,a)}}if(d)return a=a(t),d=""===i?"."+A(t,0):i,S(a)?(n="",null!=d&&(n=d.replace(w,"$&/")+"/"),e(a,r,n,"",function(e){return e})):null!=a&&(M(a)&&(c=a,s=n+(null==a.key||t&&t.key===a.key?"":(""+a.key).replace(w,"$&/")+"/")+d,a=x(c.type,s,c.props)),r.push(a)),1;d=0;var p=""===i?".":i+":";if(S(t))for(var _=0;_<t.length;_++)f=p+A(i=t[_],_),d+=e(i,r,n,f,a);else if("function"==typeof(_=null===(l=t)||"object"!=typeof l?null:"function"==typeof(l=v&&l[v]||l["@@iterator"])?l:null))for(t=_.call(t),_=0;!(i=t.next()).done;)f=p+A(i=i.value,_++),d+=e(i,r,n,f,a);else if("object"===f){if("function"==typeof t.then)return e(function(e){switch(e.status){case"fulfilled":return e.value;case"rejected":throw e.reason;default:switch("string"==typeof e.status?e.then(j,j):(e.status="pending",e.then(function(t){"pending"===e.status&&(e.status="fulfilled",e.value=t)},function(t){"pending"===e.status&&(e.status="rejected",e.reason=t)})),e.status){case"fulfilled":return e.value;case"rejected":throw e.reason}}throw e}(t),r,n,i,a);throw Error("Objects are not valid as a React child (found: "+("[object Object]"===(r=String(t))?"object with keys {"+Object.keys(t).join(", ")+"}":r)+"). If you meant to render a collection of children, use an array instead.")}return d}(e,n,"","",function(e){return t.call(r,e,i++)}),n}function N(e){if(-1===e._status){var t=(0,e._result)();t.then(function(r){(0===e._status||-1===e._status)&&(e._status=1,e._result=r,void 0===t.status&&(t.status="fulfilled",t.value=r))},function(r){(0===e._status||-1===e._status)&&(e._status=2,e._result=r,void 0===t.status&&(t.status="rejected",t.reason=r))}),-1===e._status&&(e._status=0,e._result=t)}if(1===e._status)return e._result.default;throw e._result}var D="function"==typeof reportError?reportError:function(e){if("object"==typeof window&&"function"==typeof window.ErrorEvent){var t=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:"object"==typeof e&&null!==e&&"string"==typeof e.message?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if("object"==typeof n.default&&"function"==typeof n.default.emit)return void n.default.emit("uncaughtException",e);console.error(e)};function H(e){var t=T.T,r={};r.types=null!==t?t.types:null,T.T=r;try{var n=e(),o=T.S;null!==o&&o(r,n),"object"==typeof n&&null!==n&&"function"==typeof n.then&&n.then(j,D)}catch(e){D(e)}finally{null!==t&&null!==r.types&&(t.types=r.types),T.T=t}}function U(e){var t=T.T;if(null!==t){var r=t.types;null===r?t.types=[e]:-1===r.indexOf(e)&&r.push(e)}else H(U.bind(null,e))}r.Activity=_,r.Children={map:L,forEach:function(e,t,r){L(e,function(){t.apply(this,arguments)},r)},count:function(e){var t=0;return L(e,function(){t++}),t},toArray:function(e){return L(e,function(e){return e})||[]},only:function(e){if(!M(e))throw Error("React.Children.only expected to receive a single React element child.");return e}},r.Component=O,r.Fragment=i,r.Profiler=c,r.PureComponent=E,r.StrictMode=a,r.Suspense=d,r.ViewTransition=b,r.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=T,r.__COMPILER_RUNTIME={__proto__:null,c:function(e){return T.H.useMemoCache(e)}},r.addTransitionType=U,r.cache=function(e){return function(){return e.apply(null,arguments)}},r.cacheSignal=function(){return null},r.cloneElement=function(e,t,r){if(null==e)throw Error("The argument must be a React element, but you passed "+e+".");var n=m({},e.props),o=e.key;if(null!=t)for(u in void 0!==t.key&&(o=""+t.key),t)C.call(t,u)&&"key"!==u&&"__self"!==u&&"__source"!==u&&("ref"!==u||void 0!==t.ref)&&(n[u]=t[u]);var u=arguments.length-2;if(1===u)n.children=r;else if(1<u){for(var i=Array(u),a=0;a<u;a++)i[a]=arguments[a+2];n.children=i}return x(e.type,o,n)},r.createContext=function(e){return(e={$$typeof:l,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null}).Provider=e,e.Consumer={$$typeof:s,_context:e},e},r.createElement=function(e,t,r){var n,o={},u=null;if(null!=t)for(n in void 0!==t.key&&(u=""+t.key),t)C.call(t,n)&&"key"!==n&&"__self"!==n&&"__source"!==n&&(o[n]=t[n]);var i=arguments.length-2;if(1===i)o.children=r;else if(1<i){for(var a=Array(i),c=0;c<i;c++)a[c]=arguments[c+2];o.children=a}if(e&&e.defaultProps)for(n in i=e.defaultProps)void 0===o[n]&&(o[n]=i[n]);return x(e,u,o)},r.createRef=function(){return{current:null}},r.forwardRef=function(e){return{$$typeof:f,render:e}},r.isValidElement=M,r.lazy=function(e){return{$$typeof:y,_payload:{_status:-1,_result:e},_init:N}},r.memo=function(e,t){return{$$typeof:p,type:e,compare:void 0===t?null:t}},r.startTransition=H,r.unstable_useCacheRefresh=function(){return T.H.useCacheRefresh()},r.use=function(e){return T.H.use(e)},r.useActionState=function(e,t,r){return T.H.useActionState(e,t,r)},r.useCallback=function(e,t){return T.H.useCallback(e,t)},r.useContext=function(e){return T.H.useContext(e)},r.useDebugValue=function(){},r.useDeferredValue=function(e,t){return T.H.useDeferredValue(e,t)},r.useEffect=function(e,t){return T.H.useEffect(e,t)},r.useEffectEvent=function(e){return T.H.useEffectEvent(e)},r.useId=function(){return T.H.useId()},r.useImperativeHandle=function(e,t,r){return T.H.useImperativeHandle(e,t,r)},r.useInsertionEffect=function(e,t){return T.H.useInsertionEffect(e,t)},r.useLayoutEffect=function(e,t){return T.H.useLayoutEffect(e,t)},r.useMemo=function(e,t){return T.H.useMemo(e,t)},r.useOptimistic=function(e,t){return T.H.useOptimistic(e,t)},r.useReducer=function(e,t,r){return T.H.useReducer(e,t,r)},r.useRef=function(e){return T.H.useRef(e)},r.useState=function(e){return T.H.useState(e)},r.useSyncExternalStore=function(e,t,r){return T.H.useSyncExternalStore(e,t,r)},r.useTransition=function(){return T.H.useTransition()},r.version="19.3.0-canary-278794d7-20261002"},271645,(e,t,r)=>{"use strict";e.i(247167),t.exports=e.r(350740)},843476,(e,t,r)=>{"use strict";e.i(247167),t.exports=e.r(745689)},8372,(e,t,r)=>{"use strict";e.i(247167),Object.defineProperty(r,"__esModule",{value:!0});var n={AppRouterContext:function(){return i},GlobalLayoutRouterContext:function(){return c},LayoutRouterContext:function(){return a},MissingSlotContext:function(){return l},TemplateContext:function(){return s}};for(var o in n)Object.defineProperty(r,o,{enumerable:!0,get:n[o]});let u=e.r(563141)._(e.r(271645)),i=u.default.createContext(null),a=u.default.createContext(null),c=u.default.createContext(null),s=u.default.createContext(null),l=u.default.createContext(new Set)},261994,(e,t,r)=>{"use strict";e.i(247167),Object.defineProperty(r,"__esModule",{value:!0});var n={NavigationPromisesContext:function(){return l},PathParamsContext:function(){return s},PathnameContext:function(){return c},ReadonlyURLSearchParams:function(){return i.ReadonlyURLSearchParams},SearchParamsContext:function(){return a},createDevToolsInstrumentedPromise:function(){return f}};for(var o in n)Object.defineProperty(r,o,{enumerable:!0,get:n[o]});let u=e.r(271645),i=e.r(903680),a=(0,u.createContext)(null),c=(0,u.createContext)(null),s=(0,u.createContext)(null),l=(0,u.createContext)(null);function f(e,t){let r=Promise.resolve(t);return r.status="fulfilled",r.value=t,r.displayName=`${e} (SSR)`,r}},132061,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var n={BailoutToCSRError:function(){return i},isBailoutToCSRError:function(){return a}};for(var o in n)Object.defineProperty(r,o,{enumerable:!0,get:n[o]});let u="BAILOUT_TO_CLIENT_SIDE_RENDERING";class i extends Error{constructor(e){super(`Bail out to client-side rendering: ${e}`),this.reason=e,this.digest=u}}function a(e){return"object"==typeof e&&null!==e&&"digest"in e&&e.digest===u}},813258,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var n={DEFAULT_SEGMENT_KEY:function(){return l},NOT_FOUND_SEGMENT_KEY:function(){return f},PAGE_SEGMENT_KEY:function(){return s},computeSelectedLayoutSegment:function(){return c},getSegmentValue:function(){return u},getSelectedLayoutSegmentPath:function(){return function e(t,r,n=!0,o=[]){let i;if(n)i=t[1][r];else{let e=t[1];i=e.children??Object.values(e)[0]}if(!i)return o;let a=u(i[0]);return a&&a!==s?(o.push(a),e(i,r,!1,o)):o}},isGroupSegment:function(){return i},isParallelRouteSegment:function(){return a}};for(var o in n)Object.defineProperty(r,o,{enumerable:!0,get:n[o]});function u(e){return Array.isArray(e)?e[1]:e}function i(e){return"("===e[0]&&e.endsWith(")")}function a(e){return e.startsWith("@")&&"@children"!==e}function c(e,t){if(!e||0===e.length)return null;let r="children"===t?e[0]:e[e.length-1];return r===l?null:r}let s="__PAGE__",l="__DEFAULT__",f="/_not-found"},13957,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var n={ServerInsertedHTMLContext:function(){return i},useServerInsertedHTML:function(){return a}};for(var o in n)Object.defineProperty(r,o,{enumerable:!0,get:n[o]});let u=e.r(151836)._(e.r(271645)),i=u.default.createContext(null);function a(e){let t=(0,u.useContext)(i);t&&t(e)}},563141,(e,t,r)=>{"use strict";r._=function(e){return e&&e.__esModule?e:{default:e}}},151836,(e,t,r)=>{"use strict";function n(e){if("function"!=typeof WeakMap)return null;var t=new WeakMap,r=new WeakMap;return(n=function(e){return e?r:t})(e)}r._=function(e,t){if(!t&&e&&e.__esModule)return e;if(null===e||"object"!=typeof e&&"function"!=typeof e)return{default:e};var r=n(t);if(r&&r.has(e))return r.get(e);var o={__proto__:null},u=Object.defineProperty&&Object.getOwnPropertyDescriptor;for(var i in e)if("default"!==i&&Object.prototype.hasOwnProperty.call(e,i)){var a=u?Object.getOwnPropertyDescriptor(e,i):null;a&&(a.get||a.set)?Object.defineProperty(o,i,a):o[i]=e[i]}return o.default=e,r&&r.set(e,o),o}}]);
/*<museum-custom>*/
/* ===== Custom behaviour (source: custom/custom.js, applied by custom/apply.py) ===== */
;(function () {
  if (window.__museumCustom) return; window.__museumCustom = true;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* 3D Museum link, second in every menu. Added after the page's own scripts have settled. */
  function addNav() {
    var uls = document.querySelectorAll('ul.menu');
    for (var i = 0; i < uls.length; i++) {
      var ul = uls[i]; if (ul.querySelector('.menu-item--3d')) continue;
      var li = document.createElement('li'); li.className = 'menu-item menu-item--3d';
      var a = document.createElement('a'); a.href = './computer-museum/rooms.html'; a.textContent = '3D Museum';
      li.appendChild(a); ul.insertBefore(li, ul.children[1] || null);
    }
  }

  /* Hero: the flat illustration is replaced by a 3D computer (an iframe so the 3D code keeps its own folder).
     Scrolling turns it to face you, flies into its screen, and comes out at the museum door. */
  function initHero() {
    var hero = document.getElementById('hero'), door = document.getElementById('door'); if (!hero || !door) return;
    var links = document.querySelectorAll('a[href="#exhibits"]'); for (var i = 0; i < links.length; i++) links[i].setAttribute('href', '#door');
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    var root = document.documentElement, fr = document.createElement('iframe');
    fr.id = 'hero3d'; fr.src = './computer-museum/hero.html'; fr.setAttribute('aria-hidden', 'true'); fr.tabIndex = -1; fr.title = '3D computer';
    document.body.appendChild(fr); root.classList.add('hero3d-on');
    var el = document.createElement('div'); el.id = 'jump'; el.setAttribute('aria-hidden', 'true'); document.body.appendChild(el);
    var el2 = document.createElement('div'); el2.className = 'jump__in'; el2.innerHTML = '<b>Old but Gold</b><span>ENTERING THE MUSEUM</span><i><u></u></i><em>29 EXHIBITS \u00B7 1987 \u2192 2006</em>'; el.appendChild(el2); var fillBar = el2.querySelector('u');
    var ready = false, queued = false, shown = true, mx = 0, my = 0;
    addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; if (scrollY < innerHeight) queue(); }, { passive: true });
    addEventListener('message', function (e) {
      if (e.source !== fr.contentWindow || !e.data) return;
      if (e.data.museumHeroReady) { ready = true; fr.classList.add('on'); queue(); }
      if (e.data.museumHeroFail) { ready = false; fr.remove(); root.classList.remove('hero3d-on'); window.dispatchEvent(new Event('resize')); }
    });
    function draw() {
      queued = false;
      /* The flight uses the scroll up to the moment the door section reaches the bottom of the window, so the
         3D computer never sits on top of the door. The dark screen then fades away gently while the door scrolls in. */
      var vh = innerHeight, end = door.getBoundingClientRect().top + scrollY, E = Math.max(1, end - vh), p = scrollY / E, active = p < 0.97;
      if (active !== shown) { shown = active; fr.style.visibility = active ? 'visible' : 'hidden'; }
      if (ready && fr.contentWindow) fr.contentWindow.postMessage({ museumHero: Math.min(p, 1.05), active: active, mx: mx, my: my }, '*');
      var o = clamp((p - 0.78) / 0.12, 0, 1) * (1 - clamp((scrollY - E) / (vh * 0.85), 0, 1));
      el.style.opacity = String(o); el.style.visibility = o > 0 ? 'visible' : 'hidden';
      fillBar.style.width = (clamp((p - 0.82) / 0.16, 0, 1) * 100) + '%';
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
    addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); queue();
    /* the taller hero moves everything below it: let the page's scroll effects re-measure */
    setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 400);
  }

  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* Photo reel: replaces the scattered marquee with one line and one big photo in the middle. */
  function initReel() {
    var wrap = document.querySelector('.idea .marquee-wrap'); if (!wrap || wrap.querySelector('.reel')) return;
    var seen = {}, list = [], imgs = wrap.querySelectorAll('.marquee-item img');
    for (var i = 0; i < imgs.length; i++) { var s = imgs[i].getAttribute('src'); if (s && !seen[s]) { seen[s] = 1; list.push({ src: s, alt: imgs[i].getAttribute('alt') || '', w: imgs[i].getAttribute('width'), h: imgs[i].getAttribute('height') }); } }
    if (list.length < 3) return;
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var reel = mk('div', 'reel'), track = mk('div', 'reel__track'), items = [];
    track.tabIndex = 0; track.setAttribute('role', 'group'); track.setAttribute('aria-label', 'Photos from the museum. Use the arrow keys.');
    list.forEach(function (p, i) {
      var f = mk('figure', 'reel__item'), im = mk('img'); im.src = p.src; im.alt = p.alt; im.loading = 'lazy'; im.decoding = 'async'; im.draggable = false;
      if (p.w && p.h) { im.width = p.w; im.height = p.h; }
      f.appendChild(im); f.appendChild(mk('span', 'reel__tag', 'PHOTO ' + pad(i + 1))); track.appendChild(f); items.push(f);
    });
    var bar = mk('div', 'reel__bar'), prev = mk('button', null, '◀'), next = mk('button', null, '▶'), count = mk('span', 'reel__count'), pause = mk('button', null, 'Pause');
    prev.type = next.type = pause.type = 'button'; prev.setAttribute('aria-label', 'Previous photo'); next.setAttribute('aria-label', 'Next photo'); pause.setAttribute('aria-pressed', 'false');
    bar.appendChild(prev); bar.appendChild(count); bar.appendChild(next); bar.appendChild(pause);
    reel.appendChild(track); reel.appendChild(bar); wrap.insertBefore(reel, wrap.firstChild); wrap.classList.add('has-reel');
    var cur = -1, paused = reduce, hover = false, visible = false, queued = false;
    function center(i) { var f = items[i]; return f.offsetLeft + f.offsetWidth / 2 - track.clientWidth / 2; }
    function go(i, instant) { i = (i + items.length) % items.length; track.scrollTo({ left: center(i), behavior: instant || reduce ? 'auto' : 'smooth' }); }
    function mark() { queued = false; var mid = track.scrollLeft + track.clientWidth / 2, best = 0, bd = 1e9;
      for (var i = 0; i < items.length; i++) { var d = Math.abs(items[i].offsetLeft + items[i].offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } }
      if (best !== cur) { if (cur >= 0) items[cur].classList.remove('on'); cur = best; items[cur].classList.add('on'); count.textContent = pad(cur + 1) + ' / ' + pad(items.length); } }
    track.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
    prev.addEventListener('click', function () { go(cur - 1); }); next.addEventListener('click', function () { go(cur + 1); });
    pause.addEventListener('click', function () { paused = !paused; pause.textContent = paused ? 'Play' : 'Pause'; pause.setAttribute('aria-pressed', String(paused)); });
    track.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { go(cur + 1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { go(cur - 1); e.preventDefault(); } });
    items.forEach(function (f, i) { f.addEventListener('click', function () { if (moved < 6 && i !== cur) go(i); }); });
    /* drag with the mouse */
    var down = false, sx = 0, sl = 0, moved = 0;
    track.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = track.scrollLeft; });
    addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); if (moved > 5) { track.classList.add('drag'); track.scrollLeft = sl - dx; } });
    addEventListener('pointerup', function () { if (!down) return; down = false; if (track.classList.contains('drag')) { track.classList.remove('drag'); go(cur); } });
    reel.addEventListener('pointerenter', function () { hover = true; }); reel.addEventListener('pointerleave', function () { hover = false; });
    if (window.IntersectionObserver) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.4 }).observe(reel); else visible = true;
    setInterval(function () { if (visible && !paused && !hover && !down && !document.hidden) go(cur + 1); }, 4500);
    addEventListener('resize', function () { if (cur >= 0) go(cur, true); });
    setTimeout(function () { go(0, true); mark(); }, 50);
  }

  /* The door: an animated pixel street. People queue, walk into the light, and new ones join. Clicking opens the 3D museum. */
  function initDoor() {
    var ex = document.getElementById('exhibits'); if (!ex || document.getElementById('door')) return;
    var W = 384, BH = 160, H = BH, EX = 0, GY = 147, DX = 280, SLOT = 22, FIRST = 238;
    var sec = mk('section', 'door'); sec.id = 'door'; sec.setAttribute('aria-label', 'Entrance to the 3D museum');
    var a = mk('a', 'door__scene'); a.href = './computer-museum/rooms.html'; a.setAttribute('aria-label', 'Enter the 3D museum');
    var cv = mk('canvas'); cv.width = W; cv.height = H; cv.setAttribute('aria-hidden', 'true');
    var sign = mk('span', 'door__sign'); sign.appendChild(mk('b', null, 'Old but Gold')); sign.appendChild(mk('i', null, '3D MUSEUM · OPEN'));
    var say = mk('span', 'door__say'); say.setAttribute('role', 'status');
    a.appendChild(cv); a.appendChild(sign); a.appendChild(mk('span', 'door__tip', 'Enter the museum →')); a.appendChild(say); a.appendChild(mk('span', 'door__hint', 'Click anyone in the queue')); sec.appendChild(a);
    ex.insertAdjacentElement('afterend', sec);
    var c = cv.getContext('2d'), hot = false, hotK = 0;
    a.addEventListener('pointerenter', function () { hot = true; }); a.addEventListener('pointerleave', function () { hot = false; });
    a.addEventListener('focus', function () { hot = true; }); a.addEventListener('blur', function () { hot = false; });
    /* ---------- 16-bit look: everything is drawn at twice the old resolution, with shading, outlines and dithering ---------- */
    function r(x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, w, h); }
    var shadeCache = {};
    function sh(hex, f) { var k = hex + f, v = shadeCache[k]; if (v) return v; var n = parseInt(hex.slice(1), 16), R = n >> 16, G = n >> 8 & 255, B = n & 255;
      if (f < 1) { R *= f; G *= f; B *= f; } else { R += (255 - R) * (f - 1); G += (255 - G) * (f - 1); B += (255 - B) * (f - 1); }
      return (shadeCache[k] = 'rgb(' + (R | 0) + ',' + (G | 0) + ',' + (B | 0) + ')'); }
    var INK = '#170f2e';
    /* who is in the queue */
    var CAST = [
      { skin: '#e8b48a', hair: '#f1d36b', cut: 'long', shirt: '#2aa6a1', pants: '#e9d1b2', item: 'surf', line: "Dude. Any waves in there? No? Still going in." },
      { skin: '#8d5a3b', hair: '#1a1210', cut: 'flat', shirt: '#e84e19', pants: '#2b3a67', item: 'boombox', line: "Eight D batteries. Worth every one." },
      { skin: '#f0c9a4', hair: '#c9c4bd', cut: 'bald', shirt: '#6b7a4f', pants: '#4a3a2e', item: 'crt', line: "Careful, it weighs 20 kilos. I am donating it." },
      { skin: '#e8b48a', hair: '#7b3fa0', cut: 'bun', shirt: '#f7a918', pants: '#261b16', item: 'phone', line: "Wait. Phones had BUTTONS?" },
      { skin: '#c68a5e', hair: '#261b16', cut: 'cap', shirt: '#52ae32', pants: '#3a3f55', item: 'skate', line: "I heard there is a Sega inside." },
      { skin: '#f0c9a4', hair: '#b5482a', cut: 'long', shirt: '#d94f8c', pants: '#2b3a67', item: 'game', line: "Level 9. Do not talk to me.", kid: 1 },
      { skin: '#8d5a3b', hair: '#1a1210', cut: 'afro', shirt: '#e9d1b2', pants: '#7a2f3c', item: 'phones', line: "Cannot hear you. Mixtape, side B." },
      { skin: '#e8b48a', hair: '#3a2a20', cut: 'flat', shirt: '#3f6fd1', pants: '#5a4a3a', item: 'floppy', line: "My whole thesis is on this. 1.44 megabytes." },
      { skin: '#f0c9a4', hair: '#e9e4dc', cut: 'bun', shirt: '#7a2f3c', pants: '#3a3f55', item: 'camera', line: "Say cheese! It prints in a minute." },
      { skin: '#c68a5e', hair: '#52ae32', cut: 'mohawk', shirt: '#1a1210', pants: '#1a1210', item: 'none', line: "I was into retro before it was retro." }
    ];
    function person(p, t) {
      var s = p.s, x = p.x, walk = Math.abs(p.tx - p.x) > 0.6, kid = s.kid ? 5 : 0;
      var y = GY - (p.hop > 0 ? Math.round(Math.abs(Math.sin(p.hop / 150 * Math.PI)) * 6) : 0);
      var bob = walk ? 0 : (Math.floor(t / 560 + p.ph) % 2) * 0.5, fr = walk ? Math.floor(t / 120) % 4 : -1;
      var ty = y - 21 + kid - bob, hy = ty - 9.5, q = function (dx, dy, w, h, col) { r(x + dx, dy, w, h, col); };
      c.globalAlpha = p.a * 0.3; r(x - 5.5, GY - 0.5, 11, 2, '#000'); c.globalAlpha = p.a;
      /* things carried behind the body */
      if (s.item === 'surf') { q(-9.5, y - 40, 5, 38, INK); q(-9, y - 39.5, 4, 37, '#fbe36a'); q(-8, y - 41, 2, 2, '#fbe36a'); q(-7.5, y - 36, 1, 30, '#e84e19'); q(-9, y - 39.5, 1, 37, '#fff6b0'); q(-6, y - 30, 1, 20, '#d9b93a'); }
      if (s.item === 'skate') { q(-8.5, ty + 1, 4, 14, INK); q(-8, ty + 1.5, 3, 13, '#b23a52'); q(-8, ty + 1.5, 1, 13, '#d9627a'); q(-8.5, ty + 2.5, 1, 2, '#f3d3a6'); q(-8.5, ty + 11, 1, 2, '#f3d3a6'); }
      /* legs and shoes */
      var l1 = fr === 1 ? -1.5 : fr === 3 ? 1 : 0, l2 = fr === 1 ? 1 : fr === 3 ? -1.5 : 0, lh = 10 - kid * 0.6, ly = y - lh - 1;
      q(-4, ly - 0.5, 8, lh + 1, INK);
      q(-3.5 + l1, ly, 3.5, lh, s.pants); q(-3.5 + l1, ly, 1, lh, sh(s.pants, 1.25)); q(0.5 + l2, ly, 3, lh, sh(s.pants, 0.78));
      q(-4.5 + l1, y - 2, 5, 2, INK); q(-4 + l1, y - 2, 4.5, 1, '#f3ead8'); q(0 + l2, y - 2, 5, 2, INK); q(0.5 + l2, y - 2, 4.5, 1, '#d8ccb6');
      /* torso */
      var th = 10.5 - kid * 0.5;
      q(-5, ty - 0.5, 10, th + 1, INK); q(-4.5, ty, 9, th, s.shirt); q(-4.5, ty, 1.5, th, sh(s.shirt, 1.28)); q(2, ty, 2.5, th, sh(s.shirt, 0.74)); q(-4.5, ty + th - 1.5, 9, 1.5, sh(s.pants, 0.6)); q(-0.5, ty + th - 1.5, 1.5, 1.5, '#f7c948');
      q(-1.5, ty - 1.5, 3, 2, sh(s.skin, 0.82)); q(-3, ty + 3, 5, 1, sh(s.shirt, 1.4)); q(-3, ty + 5, 3.5, 1, sh(s.shirt, 0.6));
      /* head */
      q(-5, hy - 0.5, 10, 9.5, INK); q(-4.5, hy, 9, 8.5, s.skin); q(-4.5, hy, 2, 8.5, sh(s.skin, 0.86)); q(-4.5, hy + 7, 9, 1.5, sh(s.skin, 0.84)); q(4.5, hy + 4, 1, 1.5, s.skin); q(4.5, hy + 5.5, 1, 0.5, INK);
      q(1, hy + 2.5, 2.5, 2.5, '#fff'); q(2, hy + 3, 1.5, 2, INK); q(0.5, hy + 1.5, 3.5, 0.5, sh(s.hair, 0.7)); q(1.5, hy + 6.5, 2.5, 0.5, '#7a2f3c'); q(-0.5, hy + 5, 1.5, 1, '#f08a8a');
      if (s.cut === 'long') { q(-5.5, hy - 2, 10.5, 3.5, INK); q(-5, hy - 1.5, 9.5, 3, s.hair); q(-5.5, hy, 3.5, 13, INK); q(-5, hy, 2.5, 12.5, s.hair); q(-5, hy - 1.5, 6, 1, sh(s.hair, 1.35)); q(3, hy + 1, 1.5, 2, s.hair); }
      else if (s.cut === 'flat') { q(-5.5, hy - 2, 10.5, 3.5, INK); q(-5, hy - 1.5, 9.5, 3, s.hair); q(-5, hy, 2, 4, s.hair); q(-4, hy - 1.5, 5, 1, sh(s.hair, 1.5)); }
      else if (s.cut === 'bald') { q(-5, hy + 2, 2, 5, s.hair); q(-4.5, hy - 0.5, 9, 1, sh(s.skin, 1.2)); q(-3, hy + 6, 6.5, 2.5, s.hair); q(0.5, hy + 2, 4, 0.5, INK); q(0.5, hy + 2, 0.5, 3, INK); q(3.5, hy + 2, 0.5, 3, INK); q(0.5, hy + 5, 3.5, 0.5, INK); }
      else if (s.cut === 'bun') { q(-5.5, hy - 2, 10.5, 3.5, INK); q(-5, hy - 1.5, 9.5, 3, s.hair); q(-8, hy - 3.5, 5, 5, INK); q(-7.5, hy - 3, 4, 4, s.hair); q(-7, hy - 3, 2, 1, sh(s.hair, 1.4)); q(-5, hy, 2, 5, s.hair); }
      else if (s.cut === 'cap') { q(-5.5, hy - 2.5, 10.5, 4, INK); q(-5, hy - 2, 9.5, 3, '#e84e19'); q(4, hy, 4.5, 2, INK); q(4, hy + 0.5, 4, 1, '#e84e19'); q(-5, hy - 2, 5, 1, '#ff8a5a'); q(-5, hy + 1, 2, 3, s.hair); }
      else if (s.cut === 'afro') { q(-7, hy - 5, 14, 8, INK); q(-6.5, hy - 4.5, 13, 7, s.hair); q(-7, hy, 3.5, 6, INK); q(-6.5, hy, 2.5, 5.5, s.hair); q(-4, hy - 4.5, 6, 1, sh(s.hair, 1.6)); }
      else if (s.cut === 'mohawk') { q(-2.5, hy - 6, 5.5, 6.5, INK); q(-2, hy - 5.5, 4.5, 6, s.hair); q(-2, hy - 5.5, 1.5, 6, sh(s.hair, 1.4)); q(-4.5, hy, 1.5, 3, sh(s.skin, 0.7)); }
      /* front arm and what it holds */
      var ay = ty + 1 + (walk ? (fr % 2 ? 0.5 : -0.5) : 0);
      q(1, ay - 0.5, 4, 8.5, INK); q(1.5, ay, 3, 7.5, sh(s.shirt, 0.9)); q(1.5, ay, 1, 7.5, sh(s.shirt, 1.2)); q(2, ay + 6.5, 3, 2.5, INK); q(2.5, ay + 7, 2, 1.5, s.skin);
      if (s.item === 'boombox') { q(3, ay + 5, 14, 9, INK); q(3.5, ay + 5.5, 13, 8, '#3b3d4a'); q(3.5, ay + 5.5, 13, 1, '#6b6e80'); q(4.5, ay + 8, 4, 4, INK); q(5, ay + 8.5, 3, 3, '#b9bfd0'); q(11.5, ay + 8, 4, 4, INK); q(12, ay + 8.5, 3, 3, '#b9bfd0'); q(9, ay + 7, 2, 1, '#ff5a7a'); q(9, ay + 9, 2, 3, '#22242c'); q(5, ay + 3.5, 10, 2, INK); q(5.5, ay + 4, 9, 1, '#9aa0b4'); }
      else if (s.item === 'crt') { q(2.5, ay - 1, 12, 11, INK); q(3, ay - 0.5, 11, 10, '#e6dcc0'); q(3, ay - 0.5, 11, 1, '#fff7e0'); q(12, ay - 0.5, 2, 10, '#bdb294'); q(4, ay + 0.5, 7.5, 6.5, INK); q(4.5, ay + 1, 6.5, 5.5, '#3fae4a'); q(5, ay + 1.5, 3, 1, '#b6f5a0'); q(5, ay + 3.5, 5, 0.5, '#b6f5a0'); q(10, ay + 8, 1, 1, '#ff5a3a'); }
      else if (s.item === 'phone') { q(3, ay + 3.5, 3.5, 6, INK); q(3.5, ay + 4, 2.5, 5, '#eef2fb'); q(3.5, ay + 4, 2.5, 3, '#8fd0ff'); c.globalAlpha = p.a * 0.25; q(0, hy + 1, 5, 7, '#bfe3ff'); c.globalAlpha = p.a; }
      else if (s.item === 'game') { q(2.5, ay + 4, 7, 5.5, INK); q(3, ay + 4.5, 6, 4.5, '#c9ccd6'); q(4, ay + 5, 3.5, 2.5, '#8fe06a'); q(3.5, ay + 8, 1, 0.5, INK); q(7.5, ay + 7.5, 1, 1, '#d6427a'); }
      else if (s.item === 'phones') { q(-5.5, hy + 1, 2, 5.5, INK); q(-5, hy + 1.5, 1.5, 4.5, '#ff5a3a'); q(-5, hy - 3, 10, 1.5, INK); q(-4.5, hy - 2.5, 9, 0.5, '#ff5a3a'); q(4, hy + 1, 2, 5.5, INK); q(4.5, hy + 1.5, 1, 4.5, '#ff5a3a'); }
      else if (s.item === 'floppy') { q(3, ay + 3.5, 7, 7, INK); q(3.5, ay + 4, 6, 6, '#2f4f9f'); q(5, ay + 4, 3, 2, '#d6dbe6'); q(4.5, ay + 7, 4, 3, '#f3ead8'); q(5, ay + 8, 3, 0.5, '#8a8fa0'); }
      else if (s.item === 'camera') { q(2.5, ay + 2, 9, 7, INK); q(3, ay + 2.5, 8, 6, '#3b3d4a'); q(3, ay + 2.5, 8, 1, '#6b6e80'); q(5.5, ay + 4, 4, 4, INK); q(6, ay + 4.5, 3, 3, '#8fd0ff'); q(6.5, ay + 5, 1, 1, '#fff'); q(3.5, ay + 1, 3, 1.5, '#f3ead8'); if (p.flash > 0) { c.globalAlpha = p.a * 0.85; q(1, ay - 6, 16, 16, '#fff'); c.globalAlpha = p.a * 0.4; q(-4, ay - 11, 26, 26, '#fff'); c.globalAlpha = p.a; } }
      c.globalAlpha = 1;
    }
    var queue = [], castI = 0, lastT = 0, nextMove = 2600, step = 0;
    function spawn(x, tx) { var s = CAST[castI++ % CAST.length]; queue.push({ s: s, x: x, tx: tx, a: 1, ph: Math.random() * 4, flash: 0, hop: 0, leaving: false }); }
    for (var i = 0; i < 9; i++) spawn(FIRST - i * SLOT, FIRST - i * SLOT);
    var bg = document.createElement('canvas'), SUNSET = ['#150f33', '#211448', '#33175f', '#531b74', '#7e2283', '#b02d86', '#dc4a78', '#f47261', '#f9a257', '#fdd07c'];
    var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    /* everything that does not move is painted once into an off-screen canvas */
    function paintBG() {
      bg.width = W * 2; bg.height = H * 2; var g = bg.getContext('2d'), oy = EX, hz = 104 + EX, i, x, y, k;
      function R(x, y, w, h, col) { g.fillStyle = col; g.fillRect(Math.round(x * 2), Math.round(y * 2), Math.round(w * 2), Math.round(h * 2)); }
      function A(a) { g.globalAlpha = a; }
      /* dithered sunset sky */
      var hp = hz * 2, im = g.createImageData(W * 2, hp), d = im.data, cols = SUNSET.map(function (h) { var n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; });
      for (y = 0; y < hp; y++) { var f = Math.pow(y / hp, 1.25) * (cols.length - 1), ci = Math.min(cols.length - 2, Math.floor(f)), fr = f - ci;
        for (x = 0; x < W * 2; x++) { var cc = cols[(BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < fr ? ci + 1 : ci], o = (y * W * 2 + x) * 4; d[o] = cc[0]; d[o + 1] = cc[1]; d[o + 2] = cc[2]; d[o + 3] = 255; } }
      g.putImageData(im, 0, 0);
      for (i = 0; i < 70; i++) { x = (i * 97 + 13) % 200; y = (i * 53) % Math.max(20, hz * 0.55); A(0.35 + (i % 4) * 0.2); R(x, y, i % 9 ? 0.5 : 1, i % 9 ? 0.5 : 1, '#fff6e0'); } A(1);
      /* striped retro sun, half behind the skyline */
      var sx = 104, sy = hz - 8, sr = 38;
      for (y = -sr; y < sr; y += 0.5) { var hw = Math.sqrt(sr * sr - y * y), tt = (y + sr) / (2 * sr), slit = y > -6 && ((y + 6) % (5 - tt * 1.5)) < (0.6 + tt * 2.2); if (slit) continue;
        R(sx - hw, sy + y, hw * 2, 0.5, tt < 0.3 ? '#fff3a8' : tt < 0.5 ? '#ffd76a' : tt < 0.68 ? '#ffa14e' : tt < 0.84 ? '#ff6a5e' : '#e8457c'); }
      A(0.16); for (k = 0; k < 4; k++) { g.beginPath(); g.arc(sx * 2, sy * 2, (sr + 6 + k * 7) * 2, 0, 7); g.fillStyle = '#ffb36a'; g.fill(); } A(1);
      /* clouds */
      [[18, 30, 34], [150, 18, 46], [64, 52, 26], [176, 60, 22]].forEach(function (cl) { var cy = cl[1] * (1 + EX / 110); R(cl[0], cy, cl[2], 3, '#f4a6c0'); R(cl[0] + 4, cy - 2, cl[2] - 12, 2, '#ffc9d8'); R(cl[0] + 8, cy - 3.5, cl[2] * 0.4, 1.5, '#ffe3ea'); R(cl[0] + 2, cy + 3, cl[2] - 6, 1.5, '#c9649c'); R(cl[0] - 3, cy + 1, 4, 2, '#f4a6c0'); R(cl[0] + cl[2] - 1, cy + 1, 5, 1.5, '#f4a6c0'); });
      /* two layers of skyline */
      var far = [[0, 22, 40], [20, 18, 58], [44, 26, 34], [76, 16, 66], [96, 30, 44], [130, 20, 52], [156, 24, 38], [178, 26, 60]];
      far.forEach(function (b, n) { R(b[0], hz - b[2], b[1], b[2], '#4a2478'); R(b[0], hz - b[2], 1, b[2], '#6a3a9a'); if (n % 3 === 0) { R(b[0] + b[1] / 2, hz - b[2] - 7, 0.5, 7, '#4a2478'); R(b[0] + b[1] / 2 - 0.5, hz - b[2] - 7, 1.5, 1, '#ff5a7a'); }
        for (y = hz - b[2] + 3; y < hz - 3; y += 4) for (x = b[0] + 2.5; x < b[0] + b[1] - 2; x += 3.5) if ((x * 5 + y * 3 + n) % 7 < 2) R(x, y, 1.5, 2, '#b06ad6'); });
      var near = [[-4, 34, 44], [26, 22, 60], [52, 36, 36], [84, 24, 52], [112, 40, 30], [148, 28, 56], [172, 30, 42]];
      near.forEach(function (b, n) { var top = hz + 6 - b[2]; R(b[0], top, b[1], b[2], '#1b1040'); R(b[0], top, b[1], 1, '#3a2470'); R(b[0], top, 1, b[2], '#2c1a5c'); R(b[0] + 2, top - 2, b[1] - 4, 2, '#1b1040');
        if (n === 1) { R(b[0] + 6, top - 9, 9, 5, '#1b1040'); R(b[0] + 7, top - 4, 1, 2, '#1b1040'); R(b[0] + 13, top - 4, 1, 2, '#1b1040'); R(b[0] + 6, top - 10, 9, 1, '#3a2470'); }
        if (n === 4) { R(b[0] + 8, top + 6, 24, 9, '#0d0826'); R(b[0] + 9, top + 7, 22, 1, '#ff5ab0'); R(b[0] + 9, top + 13, 22, 1, '#ff5ab0'); R(b[0] + 11, top + 9, 4, 3, '#5ae0ff'); R(b[0] + 17, top + 9, 5, 3, '#ffd76a'); R(b[0] + 24, top + 9, 4, 3, '#5ae0ff'); }
        for (y = top + 4; y < hz + 2; y += 5) for (x = b[0] + 3; x < b[0] + b[1] - 3; x += 4.5) { var hsh = (Math.floor(x) * 7 + Math.floor(y) * 3 + n * 5) % 9; if (n === 4 && y < top + 17) continue; R(x, y, 2, 2.5, hsh < 2 ? '#ffd76a' : hsh < 3 ? '#ff8ac0' : hsh < 4 ? '#7ae0ff' : '#2a1a58'); if (hsh < 4) R(x, y, 2, 0.5, '#fff6d0'); } });
      /* street wall with framed posters and a string of lights */
      R(0, 100 + oy, 204, 30, '#2a1a52'); R(0, 100 + oy, 204, 1.5, '#5a3a8c'); R(0, 101.5 + oy, 204, 0.5, '#170f2e');
      for (y = 103; y < 130; y += 3.5) for (x = ((y / 3.5 | 0) % 2 ? 0 : 4); x < 204; x += 8) { R(x, y + oy, 0.5, 3, '#1c1140'); } for (y = 106.5; y < 130; y += 3.5) R(0, y + oy, 204, 0.5, '#1c1140');
      var posters = [['#f7a918', 'pc'], ['#3fae4a', 'disk'], ['#e84e19', 'pad'], ['#f3d3a6', 'tape'], ['#3f6fd1', 'pc'], ['#d6427a', 'disk']];
      posters.forEach(function (p, n) { x = 8 + n * 33; y = 104.5 + oy; R(x - 1, y - 1, 22, 21, INK); R(x, y, 20, 19, p[0]); R(x, y, 20, 1, sh(p[0], 1.35)); R(x + 19, y, 1, 19, sh(p[0], 0.7)); R(x, y + 18, 20, 1, sh(p[0], 0.7));
        if (p[1] === 'pc') { R(x + 5, y + 3, 10, 8, INK); R(x + 6, y + 4, 8, 6, '#f3ead8'); R(x + 7, y + 5, 6, 4, '#2a1a52'); R(x + 9, y + 11, 2, 1.5, INK); R(x + 4, y + 12.5, 12, 3, INK); R(x + 5, y + 13, 10, 2, '#f3ead8'); }
        else if (p[1] === 'disk') { R(x + 5, y + 3, 10, 11, INK); R(x + 5.5, y + 3.5, 9, 10, '#2a1a52'); R(x + 7, y + 3.5, 6, 3, '#d6dbe6'); R(x + 7, y + 9, 6, 4.5, '#f3ead8'); }
        else if (p[1] === 'pad') { R(x + 3, y + 6, 14, 7, INK); R(x + 3.5, y + 6.5, 13, 6, '#f3ead8'); R(x + 5, y + 9, 3, 1, INK); R(x + 6, y + 8, 1, 3, INK); R(x + 12, y + 8, 1.5, 1.5, '#d6427a'); R(x + 14, y + 10, 1.5, 1.5, '#3f6fd1'); }
        else { R(x + 3, y + 5, 14, 9, INK); R(x + 3.5, y + 5.5, 13, 8, '#3b3d4a'); R(x + 5, y + 7, 10, 4, '#f3ead8'); R(x + 6.5, y + 8, 2, 2, INK); R(x + 11.5, y + 8, 2, 2, INK); }
        R(x + 3, y + 16, 14, 1, 'rgba(23,15,46,.55)'); });
      for (x = 2; x < 204; x += 7) { var by = 97 + oy + Math.sin(x / 204 * Math.PI * 4) * 1.2; R(x, by, 7, 0.5, '#170f2e'); var bc = ['#ffd76a', '#ff5ab0', '#5ae0ff', '#8fe06a'][(x / 7 | 0) % 4]; A(0.3); R(x + 2, by, 3.5, 3.5, bc); A(1); R(x + 3, by + 0.5, 1.5, 2, bc); }
      /* the museum: indigo brick, pilasters, ledges */
      R(200, 8, 184, 122 + oy, '#2d1d5c');
      for (y = 9; y < 130 + oy; y += 3) { R(200, y + 2.5, 184, 0.5, '#1f1345'); for (x = 200 + ((y / 3 | 0) % 2 ? 0 : 5); x < W; x += 10) { R(x, y, 0.5, 2.5, '#1f1345'); var hb = (Math.floor(x) * 13 + Math.floor(y) * 7) % 23; if (hb < 3) R(x + 0.5, y, 9.5, 2.5, '#3a2872'); else if (hb < 5) R(x + 0.5, y, 9.5, 2.5, '#261750'); } }
      R(200, 8, 2.5, 122 + oy, '#4a3486'); R(200, 8, 0.5, 122 + oy, '#ff7ac0'); R(202.5, 8, 1, 122 + oy, '#1f1345');
      R(197, 5, 187, 4.5, '#cdb8f0'); R(197, 5, 187, 1, '#f0e4ff'); R(197, 9, 187, 1.5, '#8a72c0'); R(197, 10.5, 187, 0.5, INK);
      var ly2 = 8 + oy; if (oy > 20) { R(198, ly2 - 1, 186, 3.5, '#cdb8f0'); R(198, ly2 - 1, 186, 0.5, '#f0e4ff'); R(198, ly2 + 2, 186, 1, '#8a72c0'); R(198, ly2 + 3, 186, 2.5, 'rgba(15,8,40,.45)'); }
      function win(x, y, w, h, lit, kind) { R(x - 2.5, y - 2.5, w + 5, h + 5, INK); R(x - 2, y - 2, w + 4, h + 4, '#f3d3a6'); R(x - 2, y - 2, w + 4, 1, '#fff1d6'); R(x + w + 1, y - 2, 1, h + 4, '#c9a678'); R(x - 3, y + h + 2, w + 6, 2, '#cdb8f0'); R(x - 3, y + h + 4, w + 6, 0.5, INK);
        if (lit) { R(x, y, w, h, '#ffcf70'); R(x, y, w, h * 0.35, '#ffe6a6'); R(x, y, 3.5, h, '#e86a5a'); R(x + w - 3.5, y, 3.5, h, '#e86a5a'); R(x + 1, y, 1, h, '#ff9a84'); if (kind === 1) { R(x + w / 2 - 3, y + h - 8, 6, 5, '#a8552e'); R(x + w / 2 - 1, y + h - 3, 2, 3, '#a8552e'); } if (kind === 2) { R(x + w / 2 - 2, y + h - 11, 4, 4, '#a8552e'); R(x + w / 2 - 3, y + h - 7, 6, 7, '#a8552e'); } }
        else { R(x, y, w, h, '#101a3a'); R(x, y, w, h * 0.5, '#1a2a5a'); for (k = 0; k < 3; k++) R(x + 2 + k * 2, y + h - 3 - k * 2.5, 2.5, 0.5, '#5a7ad0'); if (kind === 3) { R(x + 3, y + h - 9, 9, 7, '#e6dcc0'); R(x + 4, y + h - 8, 7, 4.5, '#3fae4a'); R(x + 5, y + h - 7, 3, 0.5, '#b6f5a0'); } if (kind === 4) { R(x + w - 12, y + 4, 8, 6, '#e6dcc0'); R(x + w - 11, y + 5, 6, 3.5, '#5ab0ff'); } }
        R(x + w / 2 - 0.75, y, 1.5, h, '#f3d3a6'); R(x, y + h / 2 - 0.75, w, 1.5, '#f3d3a6'); A(0.25); R(x, y + h + 4.5, w, 2, '#000'); A(1); }
      if (oy >= 46) { var wy = 14 + Math.round((oy - 34) / 2); [[212, 1, 1], [252, 0, 0], [292, 1, 2], [332, 0, 0], [372, 1, 0]].forEach(function (w) { win(w[0], wy, 22, 26, w[1], w[2]); }); }
      win(208, 70 + oy, 30, 32, 0, 3); win(336, 70 + oy, 30, 32, 0, 4);
      /* retro-striped banners either side of the sign */
      [[210, 0], [350, 1]].forEach(function (b) { var bx = b[0], top = 14 + oy; R(bx - 1, top - 2, 16, 1.5, '#cdb8f0'); R(bx - 0.5, top - 0.5, 15, 46, INK); ['#1d3a5f', '#2f6f9f', '#7fb2c8', '#f3d3a6', '#f08a2a', '#e5512a', '#b0282a'].forEach(function (cl, n) { R(bx + n * 2, top, 2, 45, cl); }); for (k = 0; k < 7; k++) R(bx + k * 2, top + 45, 2, k % 2 ? 2 : 3.5, ['#1d3a5f', '#2f6f9f', '#7fb2c8', '#f3d3a6', '#f08a2a', '#e5512a', '#b0282a'][k]); A(0.18); R(bx, top, 14, 6, '#000'); R(bx + 10, top, 4, 45, '#000'); A(1); });
      /* marquee sign: dark board, two neon tubes, bulbs */
      A(0.22); R(222, 12 + oy, 116, 46, '#ff8a4a'); A(0.3); R(226, 16 + oy, 108, 38, '#ffb36a'); A(1);
      R(228.5, 18.5 + oy, 103, 33, INK); R(229, 19 + oy, 102, 32, '#f7a918'); R(230, 20 + oy, 100, 30, '#0e0820'); R(231, 21 + oy, 98, 28, '#ff5ab0'); R(231.5, 21.5 + oy, 97, 27, '#0e0820');
      for (x = 234; x < 327; x += 4) { [23, 46].forEach(function (yy) { A(0.35); R(x - 0.75, yy - 0.75 + oy, 3, 3, '#ffe9a0'); A(1); R(x, yy + oy, 1.5, 1.5, '#fff6d0'); }); }
      R(277, 51 + oy, 1.5, 4, INK); R(283, 51 + oy, 1.5, 4, INK);
      /* door: stone frame, open wooden doors, warm hall, steps and carpet */
      var dy = oy; A(0.14); R(238, 48 + dy, 84, 90, '#ffd36b'); A(0.2); R(248, 56 + dy, 64, 78, '#ffe08a'); A(1);
      R(253.5, 59.5 + dy, 53, 71, INK); R(254, 60 + dy, 52, 70, '#cdb8f0'); R(254, 60 + dy, 52, 1, '#f0e4ff'); R(254, 60 + dy, 1.5, 70, '#f0e4ff'); R(303.5, 60 + dy, 2.5, 70, '#8a72c0'); R(252, 57 + dy, 56, 3.5, '#e0d0ff'); R(252, 60.5 + dy, 56, 1, '#8a72c0'); R(254, 122 + dy, 6, 8, '#b09ae0'); R(300, 122 + dy, 6, 8, '#8a72c0');
      R(261.5, 67.5 + dy, 37, 63, INK);
      var warm = ['#e8792e', '#f3962f', '#f9b445', '#fdcf66', '#ffe392', '#fff3c4', '#fffbe6'];
      for (x = 0; x < 36; x += 0.5) { var dd = Math.abs(x - 17.75) / 18; R(262 + x, 68 + dy, 0.5, 62, warm[Math.min(6, Math.floor((1 - dd) * 7.4))]); }
      A(0.5); R(262, 68 + dy, 36, 8, '#e8792e'); A(0.3); R(262, 76 + dy, 36, 5, '#e8792e'); A(1);
      /* inside: plinths with silhouettes of exhibits, receding */
      A(0.42); R(265, 108 + dy, 9, 22, '#8a4a16'); R(266, 100 + dy, 7, 7, '#8a4a16'); R(268, 107 + dy, 3, 1.5, '#8a4a16'); R(286, 104 + dy, 9, 26, '#8a4a16'); R(287, 97 + dy, 7, 6, '#8a4a16'); A(0.26); R(276, 112 + dy, 5, 18, '#8a4a16'); R(276.5, 107 + dy, 4, 4, '#8a4a16'); A(1);
      R(270, 122 + dy, 20, 8, '#a8283a'); R(270, 122 + dy, 1.5, 8, '#f7c948'); R(288.5, 122 + dy, 1.5, 8, '#f7c948');
      [[250, 262, 0], [298, 310, 1]].forEach(function (l) { var x0 = l[0], right = l[2]; for (x = 0; x < 12; x += 0.5) { var sk = right ? x / 3 : (11.5 - x) / 3; R(x0 + x, 68 + dy + Math.floor(sk), 0.5, 62 - Math.floor(sk) + Math.floor(sk / 2), (x % 4 < 0.5) ? '#4a2a16' : (x < 1 || x > 10.5) ? '#5a3418' : '#8a5428'); }
        R(x0 + 2, 76 + dy, 8, 16, '#6e4020'); R(x0 + 3, 77 + dy, 6, 14, '#9a6230'); R(x0 + 2, 98 + dy, 8, 22, '#6e4020'); R(x0 + 3, 99 + dy, 6, 20, '#9a6230'); R(x0 + (right ? 2 : 9), 94 + dy, 1.5, 3, '#f7c948'); });
      /* pavement */
      var py = 130 + oy; R(0, py, W, 30, '#4a3a70'); R(0, py, W, 1, '#8a72c0'); R(0, py + 1, W, 0.5, '#2a1a52');
      for (x = -20; x < W; x += 22) { for (k = 0; k < 22; k += 0.5) R(x + 8 + k * 0.5, py + 1.5 + k, 0.5, 0.5, '#33265a'); } for (y = 7; y < 23; y += 8) R(0, py + y, W, 0.5, '#33265a');
      for (i = 0; i < 60; i++) R((i * 61) % W, py + 2 + (i * 17) % 20, 1.5, 0.5, i % 3 ? '#5a4a86' : '#3a2c62');
      R(252, py - 1.5, 56, 2.5, '#e0d0ff'); R(252, py + 1, 56, 1, '#8a72c0'); R(248, py + 1.5, 64, 2, '#cdb8f0'); R(248, py + 3.5, 64, 1, '#7a62b0');
      for (y = 0; y < 24; y += 0.5) { A(0.5 * (1 - y / 26)); R(262 - y * 1.5, py + 4.5 + y, 36 + y * 3, 0.5, '#ffd98a'); } A(1);
      for (y = 0; y < 20; y += 0.5) { R(270 - y * 0.35, py + 4.5 + y, 20 + y * 0.7, 0.5, y % 4 < 0.5 ? '#8a1f30' : '#b02a40'); R(270 - y * 0.35, py + 4.5 + y, 1.5, 0.5, '#f7c948'); R(288.5 + y * 0.35, py + 4.5 + y, 1.5, 0.5, '#f7c948'); }
      R(0, py + 23, W, 7, '#170f2e'); R(0, py + 23, W, 1, '#6a56a0'); for (x = 6; x < W; x += 26) R(x, py + 26.5, 12, 1, '#f3d3a6');
      /* puddles that catch the sign and the door */
      [[150, 12, 26, '#ff8a4a'], [226, 16, 20, '#ffd98a'], [322, 10, 30, '#ff5ab0']].forEach(function (p) { A(0.16); R(p[0], py + p[1], p[2], 2, p[3]); A(0.3); R(p[0] + 3, py + p[1] + 0.5, p[2] - 8, 0.5, '#fff'); A(1); });
      /* rope posts, plants */
      [[246, 0], [312, 1]].forEach(function (p) { R(p[0] - 0.5, py - 11.5, 4, 12.5, INK); R(p[0], py - 11, 3, 12, '#f7c948'); R(p[0], py - 11, 1, 12, '#fff0a0'); R(p[0] - 1.5, py - 13.5, 6, 3, INK); R(p[0] - 1, py - 13, 5, 2, '#ffe07a'); R(p[0] - 2, py, 7, 1.5, INK); R(p[0] - 1.5, py, 6, 1, '#c99a2a'); });
      for (x = 0; x < 9; x += 0.5) { var sag = Math.sin(x / 9 * Math.PI) * 3; R(249 + x, py - 10 + sag, 0.5, 1.5, '#b02a40'); R(303 + x, py - 10 + sag, 0.5, 1.5, '#b02a40'); }
      [[240, 0], [319, 1]].forEach(function (p) { x = p[0]; R(x - 0.5, py - 7.5, 8, 8.5, INK); R(x, py - 7, 7, 8, '#b5553a'); R(x, py - 7, 7, 1.5, '#d9785a'); R(x + 5.5, py - 7, 1.5, 8, '#8a3a26'); [[1, -16, 5, 9], [-2, -12, 4, 6], [5, -13, 4, 7], [2, -20, 3, 5]].forEach(function (lf, n) { R(x + lf[0] - 0.5, py + lf[1] - 0.5, lf[2] + 1, lf[3] + 1, INK); R(x + lf[0], py + lf[1], lf[2], lf[3], n % 2 ? '#3fae4a' : '#2f8a3e'); R(x + lf[0], py + lf[1], 1, lf[3], '#7ad66a'); }); });
      /* street lamp */
      var lx = 190; A(0.1); g.beginPath(); g.arc((lx - 9) * 2, (py - 58) * 2, 44, 0, 7); g.fillStyle = '#ffd98a'; g.fill(); A(0.14); g.beginPath(); g.arc((lx - 9) * 2, (py - 58) * 2, 24, 0, 7); g.fill(); A(1);
      R(lx - 0.5, py - 62, 3, 62, INK); R(lx, py - 61.5, 2, 61.5, '#3a2c62'); R(lx, py - 61.5, 0.5, 61.5, '#7a62b0'); R(lx - 2, py - 3, 6, 3, INK); R(lx - 1.5, py - 2.5, 5, 2.5, '#3a2c62'); R(lx - 11, py - 63, 13, 2, INK); R(lx - 10.5, py - 62.5, 12, 1, '#3a2c62'); R(lx - 13.5, py - 62, 8, 5, INK); R(lx - 13, py - 61.5, 7, 3, '#3a2c62'); R(lx - 12.5, py - 58.5, 6, 1.5, '#fff3c4');
      for (y = 0; y < 60; y += 0.5) { A(0.11 * (1 - y / 70)); R(lx - 9.5 - y * 0.28, py - 57 + y, 1 + y * 0.56, 0.5, '#ffe6a6'); } A(1);
    }
    function scene(t) {
      c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(bg, 0, 0);
      c.setTransform(2, 0, 0, 2, 0, EX * 2);
      for (var i = queue.length - 1; i >= 0; i--) person(queue[i], t);
      c.setTransform(1, 0, 0, 1, 0, 0);
    }
    function tick(t) {
      var dt = Math.min(200, t - lastT); lastT = t; step = Math.floor(t / 240);
      nextMove -= dt;
      if (nextMove <= 0 && queue.length) { nextMove = 3400; var f = queue[0]; if (!f.leaving) { f.leaving = true; f.tx = DX + 2; for (var i = 1; i < queue.length; i++) queue[i].tx += SLOT; spawn(-14, FIRST - (queue.length - 1) * SLOT); } }
      for (var j = queue.length - 1; j >= 0; j--) { var p = queue[j], d = p.tx - p.x, v = 26 * dt / 1000; p.x += Math.abs(d) <= v ? d : (d > 0 ? v : -v);
        if (p.hop > 0) p.hop -= dt;
        if (p.flash > 0) p.flash -= dt;
        if (p.leaving && p.x > DX - 14) p.a = Math.max(0, (DX + 2 - p.x) / 16); if (p.leaving && p.x >= DX + 1.5) queue.splice(j, 1); }
      if (talker) { if (queue.indexOf(talker) < 0 || t > talkEnd) { talker = null; say.style.display = 'none'; } else { say.style.left = (talker.x / W * 100) + '%'; } }
      scene(t);
    }
    /* click a person: they hop and say their line; click anywhere else to go in */
    var talker = null, talkEnd = 0;
    a.addEventListener('click', function (e) {
      var rc = cv.getBoundingClientRect(), cx = (e.clientX - rc.left) / rc.width * W, cy = (e.clientY - rc.top) / rc.height * H - EX, best = null, bd = 9;
      for (var i = 0; i < queue.length; i++) { var d = Math.abs(queue[i].x - cx); if (d < bd && cy > GY - 46 && cy < GY + 4 && !queue[i].leaving) { bd = d; best = queue[i]; } }
      if (!best) return;
      e.preventDefault(); best.hop = 450; if (best.s.item === 'camera') best.flash = 160;
      talker = best; talkEnd = performance.now() + 3200; say.textContent = best.s.line; say.style.left = (best.x / W * 100) + '%'; say.style.top = ((GY + EX - (best.s.item === 'surf' ? 46 : 38)) / H * 100) + '%'; say.style.display = 'block';
      if (reduce) setTimeout(function () { say.style.display = 'none'; talker = null; }, 3200);
    });
    var on = false, timer = null;
    function run() { if (timer || reduce) return; timer = setInterval(function () { if (on && !document.hidden) tick(performance.now()); }, 66); }
    if (window.IntersectionObserver) new IntersectionObserver(function (en) { on = en[0].isIntersecting; }, { rootMargin: '200px' }).observe(sec); else on = true;
    /* the section fills the window: the canvas gets as many extra rows of sky and building as the window is tall,
       and on narrow screens the scene is cropped around the door */
    var tipEl = a.querySelector('.door__tip'), hintEl = a.querySelector('.door__hint');
    function layout() {
      var vw = sec.clientWidth || innerWidth, vh = innerHeight;
      H = clamp(Math.round(W * vh / vw), BH, 260); EX = H - BH; cv.width = W * 2; cv.height = H * 2; paintBG();
      var ww = Math.max(vw, vh * W / H), tx = clamp(0.6 * vw - 0.729 * ww, vw - ww, 0);
      sec.style.height = Math.min(vh, ww * H / W) + 'px'; a.style.width = ww + 'px'; a.style.transform = 'translateX(' + tx + 'px)';
      sign.style.top = ((26.4 + EX) / H * 100) + '%'; tipEl.style.top = ((56.8 + EX) / H * 100) + '%'; hintEl.style.left = (16 - tx) + 'px';
      scene(performance.now());
    }
    addEventListener('resize', function () { layout(); window.dispatchEvent(new Event('museum:layout')); });
    lastT = performance.now(); layout(); run();
  }

  /* Screensaver: a minute without input and the title starts bouncing around a black screen. */
  function initSaver() {
    if (reduce) return;
    var el = mk('div'); el.id = 'saver'; el.setAttribute('aria-hidden', 'true'); var b = mk('b', null, 'Old but Gold'), hint = mk('i', null, 'move the mouse to wake up'); el.appendChild(b); el.appendChild(hint); document.body.appendChild(el);
    var cols = ['#52ae32', '#f7a918', '#e84e19', '#e9d1b2', '#3f6fd1'], ci = 0, x = 60, y = 60, vx = 2.4, vy = 1.8, raf = 0, idle = 0;
    function loop() { var w = innerWidth - b.offsetWidth, h = innerHeight - b.offsetHeight; x += vx; y += vy;
      if (x < 0 || x > w) { vx = -vx; x = clamp(x, 0, w); b.style.color = cols[++ci % cols.length]; } if (y < 0 || y > h) { vy = -vy; y = clamp(y, 0, h); b.style.color = cols[++ci % cols.length]; }
      b.style.transform = 'translate(' + x + 'px,' + y + 'px)'; raf = requestAnimationFrame(loop); }
    function wake() { if (el.classList.contains('on')) { el.classList.remove('on'); cancelAnimationFrame(raf); } clearTimeout(idle); idle = setTimeout(function () { if (document.hidden) return wake(); b.style.color = cols[0]; el.classList.add('on'); loop(); }, 60000); }
    ['pointermove', 'pointerdown', 'keydown', 'scroll', 'wheel', 'touchstart'].forEach(function (ev) { addEventListener(ev, wake, { passive: true }); }); wake();
  }

  /* The journey: replaces the green playlist panel. A retro-striped ribbon runs through a night sky while you scroll,
     past four short chapters, comes down to the ground as a road, and a little coupe drives it into the sunset. */
  function initJourney() {
    var main = document.getElementById('main'); if (!main || document.getElementById('journey')) return;
    var NS = 'http://www.w3.org/2000/svg', COLS = ['#1d3a5f', '#2f6f9f', '#7fb2c8', '#f3d3a6', '#f08a2a', '#e5512a', '#b0282a'];
    var old = document.querySelector('.panel--green a[href*="spotify"]'), spotify = old ? old.href : 'https://open.spotify.com/';
    var sec = mk('section', 'journey'); sec.id = 'journey'; sec.setAttribute('aria-label', 'Old but Gold: the story in four chapters');
    var pin = mk('div', 'journey__pin'), stars = mk('div', 'journey__stars'), track = mk('div', 'journey__track');
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'journey__svg'); svg.setAttribute('aria-hidden', 'true');
    var CH = [
      { x: 12, y: 43, k: '1987', h: 'A beige box lands on a desk.', p: 'It weighs twenty kilos, hums all night and never really leaves.' },
      { x: 112, y: 12, k: 'The 90s', h: 'Modems scream.', p: 'Games fit on one floppy, and every toy is 100 in 1.' },
      { x: 246, y: 38, k: 'The 2000s', h: 'Phones lose their antennas.', p: 'Then their buttons. Everything gets thinner and nothing lasts a week.' },
      { x: 372, y: 20, k: 'Today', h: 'We kept all of it.', p: 'It still works, and you are allowed to touch it.' }
    ];
    var caps = CH.map(function (c2) { var d = mk('div', 'journey__cap'); d.appendChild(mk('b', null, c2.k)); d.appendChild(mk('h3', null, c2.h)); d.appendChild(mk('p', null, c2.p)); track.appendChild(d); return d; });
    var sun = mk('div', 'journey__sun'), hills = mk('div', 'journey__hills'), end = mk('div', 'journey__end');
    end.appendChild(mk('b', null, 'Old but Gold')); end.appendChild(mk('p', null, 'Feel the vibes. Our playlist for the road.'));
    var row = mk('div', 'journey__row'), a1 = mk('a', 'journey__btn', 'Listen on Spotify ↗'), a2 = mk('a', 'journey__btn journey__btn--ghost', 'Enter the museum →');
    a1.href = spotify; a1.target = '_blank'; a1.rel = 'noopener'; a2.href = './computer-museum/rooms.html'; row.appendChild(a1); row.appendChild(a2); end.appendChild(row);
    track.appendChild(sun); track.appendChild(hills); track.appendChild(svg); track.appendChild(end);
    /* the car: an original 80s wedge coupe in the ribbon's colours */
    var car = mk('div', 'journey__car'); car.setAttribute('aria-hidden', 'true');
    car.innerHTML = '<svg viewBox="0 0 250 84" xmlns="' + NS + '"><ellipse cx="125" cy="76" rx="112" ry="6" fill="#ff5ab0" opacity=".35"/>' +
      '<path d="M8 62 L14 44 L62 39 L100 20 L162 18 L200 36 L236 42 L244 54 L244 64 L8 64 Z" fill="#170f2e"/>' +
      '<path d="M11 60 L16 46 L63 41 L101 22 L161 20 L199 38 L234 44 L241 54 L241 61 Z" fill="#f3d3a6"/>' +
      '<path d="M16 46 L63 41 L101 22 L161 20 L165 23 L104 25 L66 44 L17 49 Z" fill="#fff1d6"/>' +
      '<path d="M104 26 L158 24 L190 38 L94 40 Z" fill="#1d3a5f"/><path d="M104 26 L132 25 L120 39 L94 40 Z" fill="#2f6f9f" opacity=".7"/><path d="M144 24 L150 24 L156 39 L149 39 Z" fill="#f3d3a6"/>' +
      '<path d="M66 43 L96 29 M72 43 L100 30 M78 43 L104 31 M84 42 L108 32" stroke="#170f2e" stroke-width="2"/>' +
      '<path d="M12 50 H241 V53 H12 Z" fill="#f08a2a"/><path d="M12 53 H241 V56 H12 Z" fill="#e5512a"/><path d="M12 56 H241 V59 H12 Z" fill="#b0282a"/><path d="M10 59 H242 V64 H10 Z" fill="#170f2e"/>' +
      '<path d="M232 45 H241 V50 H230 Z" fill="#fff3a8"/><path d="M11 47 H18 V53 H10 Z" fill="#ff3a5a"/><path d="M196 40 H206 V44 H198 Z" fill="#170f2e" opacity=".5"/>' +
      '<g class="wh" style="transform-origin:58px 64px"><circle cx="58" cy="64" r="15" fill="#170f2e"/><circle cx="58" cy="64" r="9" fill="#cdb8f0"/><path d="M58 55 V73 M49 64 H67 M52 58 L64 70 M64 58 L52 70" stroke="#170f2e" stroke-width="2.5"/><circle cx="58" cy="64" r="3" fill="#f7a918"/></g>' +
      '<g class="wh" style="transform-origin:190px 64px"><circle cx="190" cy="64" r="15" fill="#170f2e"/><circle cx="190" cy="64" r="9" fill="#cdb8f0"/><path d="M190 55 V73 M181 64 H199 M184 58 L196 70 M196 58 L184 70" stroke="#170f2e" stroke-width="2.5"/><circle cx="190" cy="64" r="3" fill="#f7a918"/></g></svg>';
    pin.appendChild(stars); pin.appendChild(track); pin.appendChild(car); sec.appendChild(pin); main.appendChild(sec);
    var wheels = car.querySelectorAll('.wh'), u = 8, vw = 1, vh = 1, trackW = 1, groundX = 0, span = 1, queued = false;
    /* the ribbon as parallel SVG paths: straight runs and circular arcs, so every stripe keeps its own lane */
    var PLAN = [['F', 96], ['A', 18, 90], ['F', 6], ['A', 18, -90], ['F', 40], ['A', 15, -360], ['F', 50], ['A', 18, -90], ['F', 10], ['A', 18, 90], ['F', 70], ['A', 18, 90], ['F', 16], ['A', 18, -90], ['G'], ['F', 250]];
    function build() {
      vw = sec.clientWidth || innerWidth; vh = innerHeight; u = vh / 100;
      var bw = 2.3, ds = [], o, i, endX = 0;
      for (var s = 0; s < COLS.length; s++) { o = (s - 3) * bw; var x = -16, y = 30, th = 0, d = 'M' + (x * u).toFixed(1) + ' ' + ((y + o) * u).toFixed(1);
        for (i = 0; i < PLAN.length; i++) { var cmd = PLAN[i];
          if (cmd[0] === 'G') { if (s === 3) groundX = x; }
          else if (cmd[0] === 'F') { x += Math.cos(th) * cmd[1]; y += Math.sin(th) * cmd[1]; d += ' L' + ((x - Math.sin(th) * o) * u).toFixed(1) + ' ' + ((y + Math.cos(th) * o) * u).toFixed(1); }
          else { var R = cmd[1], dir = cmd[2] > 0 ? 1 : -1, n = Math.ceil(Math.abs(cmd[2]) / 45), step = cmd[2] / n * Math.PI / 180;
            for (var k = 0; k < n; k++) { var cx = x - Math.sin(th) * R * dir, cy = y + Math.cos(th) * R * dir; th += step; x = cx + Math.sin(th) * R * dir; y = cy - Math.cos(th) * R * dir;
              var rr = (R - o * dir) * u; d += ' A' + rr.toFixed(1) + ' ' + rr.toFixed(1) + ' 0 0 ' + (dir > 0 ? 1 : 0) + ' ' + ((x - Math.sin(th) * o) * u).toFixed(1) + ' ' + ((y + Math.cos(th) * o) * u).toFixed(1); } } }
        ds.push(d); if (s === 3) endX = x; }
      trackW = Math.max(endX * u, vw * 2); span = trackW - vw;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.setAttribute('width', trackW); svg.setAttribute('height', vh); svg.setAttribute('viewBox', '0 0 ' + trackW + ' ' + vh);
      ds.forEach(function (d, s) { var p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', COLS[s]); p.setAttribute('stroke-width', (bw * u + 0.8).toFixed(1)); svg.appendChild(p); });
      track.style.width = trackW + 'px'; sec.style.height = (vh + span) + 'px';
      caps.forEach(function (el, i) { el.style.left = (CH[i].x * u) + 'px'; el.style.top = (CH[i].y * u) + 'px'; });
      draw();
    }
    function draw() {
      queued = false;
      var r = sec.getBoundingClientRect(), p = clamp(-r.top / span, 0, 1);
      /* pinned by hand (the page's containers clip position:sticky) */
      if (r.top > 0) { pin.style.position = 'absolute'; pin.style.top = '0'; } else if (r.bottom < vh) { pin.style.position = 'absolute'; pin.style.top = span + 'px'; } else { pin.style.position = 'fixed'; pin.style.top = '0'; }
      if (r.bottom < -vh || r.top > vh * 2) return;
      var tx = -p * span; track.style.transform = 'translate3d(' + tx + 'px,0,0)'; stars.style.transform = 'translate3d(' + (tx * 0.25) + 'px,0,0)';
      var gx = (groundX + 8) * u + tx, cx = Math.max(vw * 0.1, gx); car.style.transform = 'translate3d(' + cx + 'px,0,0)'; car.style.opacity = gx < vw * 1.1 ? '1' : '0';
      var rot = (gx < vw * 0.1 ? -tx : 0) / (2.2 * u) * 57.3; for (var i = 0; i < wheels.length; i++) wheels[i].style.transform = 'rotate(' + rot + 'deg)';
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
    addEventListener('scroll', queue, { passive: true }); addEventListener('resize', build); build();
    setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 300);
  }

  function start() {
    addNav(); initDoor(); initReel(); initJourney(); initHero(); initSaver();
    var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(addNav, 200); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'complete') setTimeout(start, 600); else addEventListener('load', function () { setTimeout(start, 600); });
})();
/*</museum-custom>*/
