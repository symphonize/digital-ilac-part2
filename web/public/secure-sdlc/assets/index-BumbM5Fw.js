(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))r(i);new MutationObserver(i=>{for(const o of i)if(o.type==="childList")for(const s of o.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&r(s)}).observe(document,{childList:!0,subtree:!0});function t(i){const o={};return i.integrity&&(o.integrity=i.integrity),i.referrerPolicy&&(o.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?o.credentials="include":i.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function r(i){if(i.ep)return;i.ep=!0;const o=t(i);fetch(i.href,o)}})();var ns=typeof globalThis<"u"?globalThis:typeof window<"u"?window:typeof global<"u"?global:typeof self<"u"?self:{};function Wm(e){return e&&e.__esModule&&Object.prototype.hasOwnProperty.call(e,"default")?e.default:e}var Hm={exports:{}},Vs={},Km={exports:{}},q={};/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Zi=Symbol.for("react.element"),Nv=Symbol.for("react.portal"),Gv=Symbol.for("react.fragment"),Bv=Symbol.for("react.strict_mode"),Vv=Symbol.for("react.profiler"),Ov=Symbol.for("react.provider"),_v=Symbol.for("react.context"),Uv=Symbol.for("react.forward_ref"),Fv=Symbol.for("react.suspense"),jv=Symbol.for("react.memo"),Wv=Symbol.for("react.lazy"),kd=Symbol.iterator;function Hv(e){return e===null||typeof e!="object"?null:(e=kd&&e[kd]||e["@@iterator"],typeof e=="function"?e:null)}var qm={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},$m=Object.assign,Zm={};function Br(e,n,t){this.props=e,this.context=n,this.refs=Zm,this.updater=t||qm}Br.prototype.isReactComponent={};Br.prototype.setState=function(e,n){if(typeof e!="object"&&typeof e!="function"&&e!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,n,"setState")};Br.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function Xm(){}Xm.prototype=Br.prototype;function Bu(e,n,t){this.props=e,this.context=n,this.refs=Zm,this.updater=t||qm}var Vu=Bu.prototype=new Xm;Vu.constructor=Bu;$m(Vu,Br.prototype);Vu.isPureReactComponent=!0;var Dd=Array.isArray,Qm=Object.prototype.hasOwnProperty,Ou={current:null},Jm={key:!0,ref:!0,__self:!0,__source:!0};function Ym(e,n,t){var r,i={},o=null,s=null;if(n!=null)for(r in n.ref!==void 0&&(s=n.ref),n.key!==void 0&&(o=""+n.key),n)Qm.call(n,r)&&!Jm.hasOwnProperty(r)&&(i[r]=n[r]);var a=arguments.length-2;if(a===1)i.children=t;else if(1<a){for(var l=Array(a),u=0;u<a;u++)l[u]=arguments[u+2];i.children=l}if(e&&e.defaultProps)for(r in a=e.defaultProps,a)i[r]===void 0&&(i[r]=a[r]);return{$$typeof:Zi,type:e,key:o,ref:s,props:i,_owner:Ou.current}}function Kv(e,n){return{$$typeof:Zi,type:e.type,key:n,ref:e.ref,props:e.props,_owner:e._owner}}function _u(e){return typeof e=="object"&&e!==null&&e.$$typeof===Zi}function qv(e){var n={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(t){return n[t]})}var Td=/\/+/g;function ua(e,n){return typeof e=="object"&&e!==null&&e.key!=null?qv(""+e.key):n.toString(36)}function Ro(e,n,t,r,i){var o=typeof e;(o==="undefined"||o==="boolean")&&(e=null);var s=!1;if(e===null)s=!0;else switch(o){case"string":case"number":s=!0;break;case"object":switch(e.$$typeof){case Zi:case Nv:s=!0}}if(s)return s=e,i=i(s),e=r===""?"."+ua(s,0):r,Dd(i)?(t="",e!=null&&(t=e.replace(Td,"$&/")+"/"),Ro(i,n,t,"",function(u){return u})):i!=null&&(_u(i)&&(i=Kv(i,t+(!i.key||s&&s.key===i.key?"":(""+i.key).replace(Td,"$&/")+"/")+e)),n.push(i)),1;if(s=0,r=r===""?".":r+":",Dd(e))for(var a=0;a<e.length;a++){o=e[a];var l=r+ua(o,a);s+=Ro(o,n,t,l,i)}else if(l=Hv(e),typeof l=="function")for(e=l.call(e),a=0;!(o=e.next()).done;)o=o.value,l=r+ua(o,a++),s+=Ro(o,n,t,l,i);else if(o==="object")throw n=String(e),Error("Objects are not valid as a React child (found: "+(n==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":n)+"). If you meant to render a collection of children, use an array instead.");return s}function ao(e,n,t){if(e==null)return e;var r=[],i=0;return Ro(e,r,"","",function(o){return n.call(t,o,i++)}),r}function $v(e){if(e._status===-1){var n=e._result;n=n(),n.then(function(t){(e._status===0||e._status===-1)&&(e._status=1,e._result=t)},function(t){(e._status===0||e._status===-1)&&(e._status=2,e._result=t)}),e._status===-1&&(e._status=0,e._result=n)}if(e._status===1)return e._result.default;throw e._result}var Ue={current:null},Lo={transition:null},Zv={ReactCurrentDispatcher:Ue,ReactCurrentBatchConfig:Lo,ReactCurrentOwner:Ou};function eh(){throw Error("act(...) is not supported in production builds of React.")}q.Children={map:ao,forEach:function(e,n,t){ao(e,function(){n.apply(this,arguments)},t)},count:function(e){var n=0;return ao(e,function(){n++}),n},toArray:function(e){return ao(e,function(n){return n})||[]},only:function(e){if(!_u(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};q.Component=Br;q.Fragment=Gv;q.Profiler=Vv;q.PureComponent=Bu;q.StrictMode=Bv;q.Suspense=Fv;q.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=Zv;q.act=eh;q.cloneElement=function(e,n,t){if(e==null)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+e+".");var r=$m({},e.props),i=e.key,o=e.ref,s=e._owner;if(n!=null){if(n.ref!==void 0&&(o=n.ref,s=Ou.current),n.key!==void 0&&(i=""+n.key),e.type&&e.type.defaultProps)var a=e.type.defaultProps;for(l in n)Qm.call(n,l)&&!Jm.hasOwnProperty(l)&&(r[l]=n[l]===void 0&&a!==void 0?a[l]:n[l])}var l=arguments.length-2;if(l===1)r.children=t;else if(1<l){a=Array(l);for(var u=0;u<l;u++)a[u]=arguments[u+2];r.children=a}return{$$typeof:Zi,type:e.type,key:i,ref:o,props:r,_owner:s}};q.createContext=function(e){return e={$$typeof:_v,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},e.Provider={$$typeof:Ov,_context:e},e.Consumer=e};q.createElement=Ym;q.createFactory=function(e){var n=Ym.bind(null,e);return n.type=e,n};q.createRef=function(){return{current:null}};q.forwardRef=function(e){return{$$typeof:Uv,render:e}};q.isValidElement=_u;q.lazy=function(e){return{$$typeof:Wv,_payload:{_status:-1,_result:e},_init:$v}};q.memo=function(e,n){return{$$typeof:jv,type:e,compare:n===void 0?null:n}};q.startTransition=function(e){var n=Lo.transition;Lo.transition={};try{e()}finally{Lo.transition=n}};q.unstable_act=eh;q.useCallback=function(e,n){return Ue.current.useCallback(e,n)};q.useContext=function(e){return Ue.current.useContext(e)};q.useDebugValue=function(){};q.useDeferredValue=function(e){return Ue.current.useDeferredValue(e)};q.useEffect=function(e,n){return Ue.current.useEffect(e,n)};q.useId=function(){return Ue.current.useId()};q.useImperativeHandle=function(e,n,t){return Ue.current.useImperativeHandle(e,n,t)};q.useInsertionEffect=function(e,n){return Ue.current.useInsertionEffect(e,n)};q.useLayoutEffect=function(e,n){return Ue.current.useLayoutEffect(e,n)};q.useMemo=function(e,n){return Ue.current.useMemo(e,n)};q.useReducer=function(e,n,t){return Ue.current.useReducer(e,n,t)};q.useRef=function(e){return Ue.current.useRef(e)};q.useState=function(e){return Ue.current.useState(e)};q.useSyncExternalStore=function(e,n,t){return Ue.current.useSyncExternalStore(e,n,t)};q.useTransition=function(){return Ue.current.useTransition()};q.version="18.3.1";Km.exports=q;var N=Km.exports;/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Xv=N,Qv=Symbol.for("react.element"),Jv=Symbol.for("react.fragment"),Yv=Object.prototype.hasOwnProperty,eC=Xv.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,nC={key:!0,ref:!0,__self:!0,__source:!0};function nh(e,n,t){var r,i={},o=null,s=null;t!==void 0&&(o=""+t),n.key!==void 0&&(o=""+n.key),n.ref!==void 0&&(s=n.ref);for(r in n)Yv.call(n,r)&&!nC.hasOwnProperty(r)&&(i[r]=n[r]);if(e&&e.defaultProps)for(r in n=e.defaultProps,n)i[r]===void 0&&(i[r]=n[r]);return{$$typeof:Qv,type:e,key:o,ref:s,props:i,_owner:eC.current}}Vs.Fragment=Jv;Vs.jsx=nh;Vs.jsxs=nh;Hm.exports=Vs;var w=Hm.exports,th={exports:{}},sn={},rh={exports:{}},ih={};/**
 * @license React
 * scheduler.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */(function(e){function n(E,O){var v=E.length;E.push(O);e:for(;0<v;){var K=v-1>>>1,Y=E[K];if(0<i(Y,O))E[K]=O,E[v]=Y,v=K;else break e}}function t(E){return E.length===0?null:E[0]}function r(E){if(E.length===0)return null;var O=E[0],v=E.pop();if(v!==O){E[0]=v;e:for(var K=0,Y=E.length,C=Y>>>1;K<C;){var be=2*(K+1)-1,yn=E[be],ae=be+1,In=E[ae];if(0>i(yn,v))ae<Y&&0>i(In,yn)?(E[K]=In,E[ae]=v,K=ae):(E[K]=yn,E[be]=v,K=be);else if(ae<Y&&0>i(In,v))E[K]=In,E[ae]=v,K=ae;else break e}}return O}function i(E,O){var v=E.sortIndex-O.sortIndex;return v!==0?v:E.id-O.id}if(typeof performance=="object"&&typeof performance.now=="function"){var o=performance;e.unstable_now=function(){return o.now()}}else{var s=Date,a=s.now();e.unstable_now=function(){return s.now()-a}}var l=[],u=[],c=1,d=null,p=3,f=!1,h=!1,S=!1,A=typeof setTimeout=="function"?setTimeout:null,m=typeof clearTimeout=="function"?clearTimeout:null,g=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function y(E){for(var O=t(u);O!==null;){if(O.callback===null)r(u);else if(O.startTime<=E)r(u),O.sortIndex=O.expirationTime,n(l,O);else break;O=t(u)}}function b(E){if(S=!1,y(E),!h)if(t(l)!==null)h=!0,Q(k);else{var O=t(u);O!==null&&me(b,O.startTime-E)}}function k(E,O){h=!1,S&&(S=!1,m(D),D=-1),f=!0;var v=p;try{for(y(O),d=t(l);d!==null&&(!(d.expirationTime>O)||E&&!L());){var K=d.callback;if(typeof K=="function"){d.callback=null,p=d.priorityLevel;var Y=K(d.expirationTime<=O);O=e.unstable_now(),typeof Y=="function"?d.callback=Y:d===t(l)&&r(l),y(O)}else r(l);d=t(l)}if(d!==null)var C=!0;else{var be=t(u);be!==null&&me(b,be.startTime-O),C=!1}return C}finally{d=null,p=v,f=!1}}var P=!1,T=null,D=-1,R=5,I=-1;function L(){return!(e.unstable_now()-I<R)}function B(){if(T!==null){var E=e.unstable_now();I=E;var O=!0;try{O=T(!0,E)}finally{O?H():(P=!1,T=null)}}else P=!1}var H;if(typeof g=="function")H=function(){g(B)};else if(typeof MessageChannel<"u"){var Z=new MessageChannel,F=Z.port2;Z.port1.onmessage=B,H=function(){F.postMessage(null)}}else H=function(){A(B,0)};function Q(E){T=E,P||(P=!0,H())}function me(E,O){D=A(function(){E(e.unstable_now())},O)}e.unstable_IdlePriority=5,e.unstable_ImmediatePriority=1,e.unstable_LowPriority=4,e.unstable_NormalPriority=3,e.unstable_Profiling=null,e.unstable_UserBlockingPriority=2,e.unstable_cancelCallback=function(E){E.callback=null},e.unstable_continueExecution=function(){h||f||(h=!0,Q(k))},e.unstable_forceFrameRate=function(E){0>E||125<E?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):R=0<E?Math.floor(1e3/E):5},e.unstable_getCurrentPriorityLevel=function(){return p},e.unstable_getFirstCallbackNode=function(){return t(l)},e.unstable_next=function(E){switch(p){case 1:case 2:case 3:var O=3;break;default:O=p}var v=p;p=O;try{return E()}finally{p=v}},e.unstable_pauseExecution=function(){},e.unstable_requestPaint=function(){},e.unstable_runWithPriority=function(E,O){switch(E){case 1:case 2:case 3:case 4:case 5:break;default:E=3}var v=p;p=E;try{return O()}finally{p=v}},e.unstable_scheduleCallback=function(E,O,v){var K=e.unstable_now();switch(typeof v=="object"&&v!==null?(v=v.delay,v=typeof v=="number"&&0<v?K+v:K):v=K,E){case 1:var Y=-1;break;case 2:Y=250;break;case 5:Y=1073741823;break;case 4:Y=1e4;break;default:Y=5e3}return Y=v+Y,E={id:c++,callback:O,priorityLevel:E,startTime:v,expirationTime:Y,sortIndex:-1},v>K?(E.sortIndex=v,n(u,E),t(l)===null&&E===t(u)&&(S?(m(D),D=-1):S=!0,me(b,v-K))):(E.sortIndex=Y,n(l,E),h||f||(h=!0,Q(k))),E},e.unstable_shouldYield=L,e.unstable_wrapCallback=function(E){var O=p;return function(){var v=p;p=O;try{return E.apply(this,arguments)}finally{p=v}}}})(ih);rh.exports=ih;var tC=rh.exports;/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var rC=N,on=tC;function M(e){for(var n="https://reactjs.org/docs/error-decoder.html?invariant="+e,t=1;t<arguments.length;t++)n+="&args[]="+encodeURIComponent(arguments[t]);return"Minified React error #"+e+"; visit "+n+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}var oh=new Set,Di={};function Xt(e,n){xr(e,n),xr(e+"Capture",n)}function xr(e,n){for(Di[e]=n,e=0;e<n.length;e++)oh.add(n[e])}var Xn=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),ul=Object.prototype.hasOwnProperty,iC=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,xd={},Id={};function oC(e){return ul.call(Id,e)?!0:ul.call(xd,e)?!1:iC.test(e)?Id[e]=!0:(xd[e]=!0,!1)}function sC(e,n,t,r){if(t!==null&&t.type===0)return!1;switch(typeof n){case"function":case"symbol":return!0;case"boolean":return r?!1:t!==null?!t.acceptsBooleans:(e=e.toLowerCase().slice(0,5),e!=="data-"&&e!=="aria-");default:return!1}}function aC(e,n,t,r){if(n===null||typeof n>"u"||sC(e,n,t,r))return!0;if(r)return!1;if(t!==null)switch(t.type){case 3:return!n;case 4:return n===!1;case 5:return isNaN(n);case 6:return isNaN(n)||1>n}return!1}function Fe(e,n,t,r,i,o,s){this.acceptsBooleans=n===2||n===3||n===4,this.attributeName=r,this.attributeNamespace=i,this.mustUseProperty=t,this.propertyName=e,this.type=n,this.sanitizeURL=o,this.removeEmptyString=s}var Me={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e){Me[e]=new Fe(e,0,!1,e,null,!1,!1)});[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(e){var n=e[0];Me[n]=new Fe(n,1,!1,e[1],null,!1,!1)});["contentEditable","draggable","spellCheck","value"].forEach(function(e){Me[e]=new Fe(e,2,!1,e.toLowerCase(),null,!1,!1)});["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(e){Me[e]=new Fe(e,2,!1,e,null,!1,!1)});"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e){Me[e]=new Fe(e,3,!1,e.toLowerCase(),null,!1,!1)});["checked","multiple","muted","selected"].forEach(function(e){Me[e]=new Fe(e,3,!0,e,null,!1,!1)});["capture","download"].forEach(function(e){Me[e]=new Fe(e,4,!1,e,null,!1,!1)});["cols","rows","size","span"].forEach(function(e){Me[e]=new Fe(e,6,!1,e,null,!1,!1)});["rowSpan","start"].forEach(function(e){Me[e]=new Fe(e,5,!1,e.toLowerCase(),null,!1,!1)});var Uu=/[\-:]([a-z])/g;function Fu(e){return e[1].toUpperCase()}"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e){var n=e.replace(Uu,Fu);Me[n]=new Fe(n,1,!1,e,null,!1,!1)});"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e){var n=e.replace(Uu,Fu);Me[n]=new Fe(n,1,!1,e,"http://www.w3.org/1999/xlink",!1,!1)});["xml:base","xml:lang","xml:space"].forEach(function(e){var n=e.replace(Uu,Fu);Me[n]=new Fe(n,1,!1,e,"http://www.w3.org/XML/1998/namespace",!1,!1)});["tabIndex","crossOrigin"].forEach(function(e){Me[e]=new Fe(e,1,!1,e.toLowerCase(),null,!1,!1)});Me.xlinkHref=new Fe("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1);["src","href","action","formAction"].forEach(function(e){Me[e]=new Fe(e,1,!1,e.toLowerCase(),null,!0,!0)});function ju(e,n,t,r){var i=Me.hasOwnProperty(n)?Me[n]:null;(i!==null?i.type!==0:r||!(2<n.length)||n[0]!=="o"&&n[0]!=="O"||n[1]!=="n"&&n[1]!=="N")&&(aC(n,t,i,r)&&(t=null),r||i===null?oC(n)&&(t===null?e.removeAttribute(n):e.setAttribute(n,""+t)):i.mustUseProperty?e[i.propertyName]=t===null?i.type===3?!1:"":t:(n=i.attributeName,r=i.attributeNamespace,t===null?e.removeAttribute(n):(i=i.type,t=i===3||i===4&&t===!0?"":""+t,r?e.setAttributeNS(r,n,t):e.setAttribute(n,t))))}var et=rC.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,lo=Symbol.for("react.element"),or=Symbol.for("react.portal"),sr=Symbol.for("react.fragment"),Wu=Symbol.for("react.strict_mode"),cl=Symbol.for("react.profiler"),sh=Symbol.for("react.provider"),ah=Symbol.for("react.context"),Hu=Symbol.for("react.forward_ref"),dl=Symbol.for("react.suspense"),pl=Symbol.for("react.suspense_list"),Ku=Symbol.for("react.memo"),ot=Symbol.for("react.lazy"),lh=Symbol.for("react.offscreen"),Ed=Symbol.iterator;function qr(e){return e===null||typeof e!="object"?null:(e=Ed&&e[Ed]||e["@@iterator"],typeof e=="function"?e:null)}var fe=Object.assign,ca;function oi(e){if(ca===void 0)try{throw Error()}catch(t){var n=t.stack.trim().match(/\n( *(at )?)/);ca=n&&n[1]||""}return`
`+ca+e}var da=!1;function pa(e,n){if(!e||da)return"";da=!0;var t=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(n)if(n=function(){throw Error()},Object.defineProperty(n.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(n,[])}catch(u){var r=u}Reflect.construct(e,[],n)}else{try{n.call()}catch(u){r=u}e.call(n.prototype)}else{try{throw Error()}catch(u){r=u}e()}}catch(u){if(u&&r&&typeof u.stack=="string"){for(var i=u.stack.split(`
`),o=r.stack.split(`
`),s=i.length-1,a=o.length-1;1<=s&&0<=a&&i[s]!==o[a];)a--;for(;1<=s&&0<=a;s--,a--)if(i[s]!==o[a]){if(s!==1||a!==1)do if(s--,a--,0>a||i[s]!==o[a]){var l=`
`+i[s].replace(" at new "," at ");return e.displayName&&l.includes("<anonymous>")&&(l=l.replace("<anonymous>",e.displayName)),l}while(1<=s&&0<=a);break}}}finally{da=!1,Error.prepareStackTrace=t}return(e=e?e.displayName||e.name:"")?oi(e):""}function lC(e){switch(e.tag){case 5:return oi(e.type);case 16:return oi("Lazy");case 13:return oi("Suspense");case 19:return oi("SuspenseList");case 0:case 2:case 15:return e=pa(e.type,!1),e;case 11:return e=pa(e.type.render,!1),e;case 1:return e=pa(e.type,!0),e;default:return""}}function fl(e){if(e==null)return null;if(typeof e=="function")return e.displayName||e.name||null;if(typeof e=="string")return e;switch(e){case sr:return"Fragment";case or:return"Portal";case cl:return"Profiler";case Wu:return"StrictMode";case dl:return"Suspense";case pl:return"SuspenseList"}if(typeof e=="object")switch(e.$$typeof){case ah:return(e.displayName||"Context")+".Consumer";case sh:return(e._context.displayName||"Context")+".Provider";case Hu:var n=e.render;return e=e.displayName,e||(e=n.displayName||n.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case Ku:return n=e.displayName||null,n!==null?n:fl(e.type)||"Memo";case ot:n=e._payload,e=e._init;try{return fl(e(n))}catch{}}return null}function uC(e){var n=e.type;switch(e.tag){case 24:return"Cache";case 9:return(n.displayName||"Context")+".Consumer";case 10:return(n._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return e=n.render,e=e.displayName||e.name||"",n.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 5:return n;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return fl(n);case 8:return n===Wu?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof n=="function")return n.displayName||n.name||null;if(typeof n=="string")return n}return null}function Ct(e){switch(typeof e){case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function uh(e){var n=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(n==="checkbox"||n==="radio")}function cC(e){var n=uh(e)?"checked":"value",t=Object.getOwnPropertyDescriptor(e.constructor.prototype,n),r=""+e[n];if(!e.hasOwnProperty(n)&&typeof t<"u"&&typeof t.get=="function"&&typeof t.set=="function"){var i=t.get,o=t.set;return Object.defineProperty(e,n,{configurable:!0,get:function(){return i.call(this)},set:function(s){r=""+s,o.call(this,s)}}),Object.defineProperty(e,n,{enumerable:t.enumerable}),{getValue:function(){return r},setValue:function(s){r=""+s},stopTracking:function(){e._valueTracker=null,delete e[n]}}}}function uo(e){e._valueTracker||(e._valueTracker=cC(e))}function ch(e){if(!e)return!1;var n=e._valueTracker;if(!n)return!0;var t=n.getValue(),r="";return e&&(r=uh(e)?e.checked?"true":"false":e.value),e=r,e!==t?(n.setValue(e),!0):!1}function ts(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch{return e.body}}function ml(e,n){var t=n.checked;return fe({},n,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:t??e._wrapperState.initialChecked})}function Md(e,n){var t=n.defaultValue==null?"":n.defaultValue,r=n.checked!=null?n.checked:n.defaultChecked;t=Ct(n.value!=null?n.value:t),e._wrapperState={initialChecked:r,initialValue:t,controlled:n.type==="checkbox"||n.type==="radio"?n.checked!=null:n.value!=null}}function dh(e,n){n=n.checked,n!=null&&ju(e,"checked",n,!1)}function hl(e,n){dh(e,n);var t=Ct(n.value),r=n.type;if(t!=null)r==="number"?(t===0&&e.value===""||e.value!=t)&&(e.value=""+t):e.value!==""+t&&(e.value=""+t);else if(r==="submit"||r==="reset"){e.removeAttribute("value");return}n.hasOwnProperty("value")?gl(e,n.type,t):n.hasOwnProperty("defaultValue")&&gl(e,n.type,Ct(n.defaultValue)),n.checked==null&&n.defaultChecked!=null&&(e.defaultChecked=!!n.defaultChecked)}function zd(e,n,t){if(n.hasOwnProperty("value")||n.hasOwnProperty("defaultValue")){var r=n.type;if(!(r!=="submit"&&r!=="reset"||n.value!==void 0&&n.value!==null))return;n=""+e._wrapperState.initialValue,t||n===e.value||(e.value=n),e.defaultValue=n}t=e.name,t!==""&&(e.name=""),e.defaultChecked=!!e._wrapperState.initialChecked,t!==""&&(e.name=t)}function gl(e,n,t){(n!=="number"||ts(e.ownerDocument)!==e)&&(t==null?e.defaultValue=""+e._wrapperState.initialValue:e.defaultValue!==""+t&&(e.defaultValue=""+t))}var si=Array.isArray;function Cr(e,n,t,r){if(e=e.options,n){n={};for(var i=0;i<t.length;i++)n["$"+t[i]]=!0;for(t=0;t<e.length;t++)i=n.hasOwnProperty("$"+e[t].value),e[t].selected!==i&&(e[t].selected=i),i&&r&&(e[t].defaultSelected=!0)}else{for(t=""+Ct(t),n=null,i=0;i<e.length;i++){if(e[i].value===t){e[i].selected=!0,r&&(e[i].defaultSelected=!0);return}n!==null||e[i].disabled||(n=e[i])}n!==null&&(n.selected=!0)}}function yl(e,n){if(n.dangerouslySetInnerHTML!=null)throw Error(M(91));return fe({},n,{value:void 0,defaultValue:void 0,children:""+e._wrapperState.initialValue})}function Rd(e,n){var t=n.value;if(t==null){if(t=n.children,n=n.defaultValue,t!=null){if(n!=null)throw Error(M(92));if(si(t)){if(1<t.length)throw Error(M(93));t=t[0]}n=t}n==null&&(n=""),t=n}e._wrapperState={initialValue:Ct(t)}}function ph(e,n){var t=Ct(n.value),r=Ct(n.defaultValue);t!=null&&(t=""+t,t!==e.value&&(e.value=t),n.defaultValue==null&&e.defaultValue!==t&&(e.defaultValue=t)),r!=null&&(e.defaultValue=""+r)}function Ld(e){var n=e.textContent;n===e._wrapperState.initialValue&&n!==""&&n!==null&&(e.value=n)}function fh(e){switch(e){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function Sl(e,n){return e==null||e==="http://www.w3.org/1999/xhtml"?fh(n):e==="http://www.w3.org/2000/svg"&&n==="foreignObject"?"http://www.w3.org/1999/xhtml":e}var co,mh=function(e){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(n,t,r,i){MSApp.execUnsafeLocalFunction(function(){return e(n,t,r,i)})}:e}(function(e,n){if(e.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in e)e.innerHTML=n;else{for(co=co||document.createElement("div"),co.innerHTML="<svg>"+n.valueOf().toString()+"</svg>",n=co.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;n.firstChild;)e.appendChild(n.firstChild)}});function Ti(e,n){if(n){var t=e.firstChild;if(t&&t===e.lastChild&&t.nodeType===3){t.nodeValue=n;return}}e.textContent=n}var ci={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},dC=["Webkit","ms","Moz","O"];Object.keys(ci).forEach(function(e){dC.forEach(function(n){n=n+e.charAt(0).toUpperCase()+e.substring(1),ci[n]=ci[e]})});function hh(e,n,t){return n==null||typeof n=="boolean"||n===""?"":t||typeof n!="number"||n===0||ci.hasOwnProperty(e)&&ci[e]?(""+n).trim():n+"px"}function gh(e,n){e=e.style;for(var t in n)if(n.hasOwnProperty(t)){var r=t.indexOf("--")===0,i=hh(t,n[t],r);t==="float"&&(t="cssFloat"),r?e.setProperty(t,i):e[t]=i}}var pC=fe({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});function vl(e,n){if(n){if(pC[e]&&(n.children!=null||n.dangerouslySetInnerHTML!=null))throw Error(M(137,e));if(n.dangerouslySetInnerHTML!=null){if(n.children!=null)throw Error(M(60));if(typeof n.dangerouslySetInnerHTML!="object"||!("__html"in n.dangerouslySetInnerHTML))throw Error(M(61))}if(n.style!=null&&typeof n.style!="object")throw Error(M(62))}}function Cl(e,n){if(e.indexOf("-")===-1)return typeof n.is=="string";switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var bl=null;function qu(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var Pl=null,br=null,Pr=null;function Nd(e){if(e=Ji(e)){if(typeof Pl!="function")throw Error(M(280));var n=e.stateNode;n&&(n=js(n),Pl(e.stateNode,e.type,n))}}function yh(e){br?Pr?Pr.push(e):Pr=[e]:br=e}function Sh(){if(br){var e=br,n=Pr;if(Pr=br=null,Nd(e),n)for(e=0;e<n.length;e++)Nd(n[e])}}function vh(e,n){return e(n)}function Ch(){}var fa=!1;function bh(e,n,t){if(fa)return e(n,t);fa=!0;try{return vh(e,n,t)}finally{fa=!1,(br!==null||Pr!==null)&&(Ch(),Sh())}}function xi(e,n){var t=e.stateNode;if(t===null)return null;var r=js(t);if(r===null)return null;t=r[n];e:switch(n){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(e=e.type,r=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!r;break e;default:e=!1}if(e)return null;if(t&&typeof t!="function")throw Error(M(231,n,typeof t));return t}var Al=!1;if(Xn)try{var $r={};Object.defineProperty($r,"passive",{get:function(){Al=!0}}),window.addEventListener("test",$r,$r),window.removeEventListener("test",$r,$r)}catch{Al=!1}function fC(e,n,t,r,i,o,s,a,l){var u=Array.prototype.slice.call(arguments,3);try{n.apply(t,u)}catch(c){this.onError(c)}}var di=!1,rs=null,is=!1,wl=null,mC={onError:function(e){di=!0,rs=e}};function hC(e,n,t,r,i,o,s,a,l){di=!1,rs=null,fC.apply(mC,arguments)}function gC(e,n,t,r,i,o,s,a,l){if(hC.apply(this,arguments),di){if(di){var u=rs;di=!1,rs=null}else throw Error(M(198));is||(is=!0,wl=u)}}function Qt(e){var n=e,t=e;if(e.alternate)for(;n.return;)n=n.return;else{e=n;do n=e,n.flags&4098&&(t=n.return),e=n.return;while(e)}return n.tag===3?t:null}function Ph(e){if(e.tag===13){var n=e.memoizedState;if(n===null&&(e=e.alternate,e!==null&&(n=e.memoizedState)),n!==null)return n.dehydrated}return null}function Gd(e){if(Qt(e)!==e)throw Error(M(188))}function yC(e){var n=e.alternate;if(!n){if(n=Qt(e),n===null)throw Error(M(188));return n!==e?null:e}for(var t=e,r=n;;){var i=t.return;if(i===null)break;var o=i.alternate;if(o===null){if(r=i.return,r!==null){t=r;continue}break}if(i.child===o.child){for(o=i.child;o;){if(o===t)return Gd(i),e;if(o===r)return Gd(i),n;o=o.sibling}throw Error(M(188))}if(t.return!==r.return)t=i,r=o;else{for(var s=!1,a=i.child;a;){if(a===t){s=!0,t=i,r=o;break}if(a===r){s=!0,r=i,t=o;break}a=a.sibling}if(!s){for(a=o.child;a;){if(a===t){s=!0,t=o,r=i;break}if(a===r){s=!0,r=o,t=i;break}a=a.sibling}if(!s)throw Error(M(189))}}if(t.alternate!==r)throw Error(M(190))}if(t.tag!==3)throw Error(M(188));return t.stateNode.current===t?e:n}function Ah(e){return e=yC(e),e!==null?wh(e):null}function wh(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var n=wh(e);if(n!==null)return n;e=e.sibling}return null}var kh=on.unstable_scheduleCallback,Bd=on.unstable_cancelCallback,SC=on.unstable_shouldYield,vC=on.unstable_requestPaint,ye=on.unstable_now,CC=on.unstable_getCurrentPriorityLevel,$u=on.unstable_ImmediatePriority,Dh=on.unstable_UserBlockingPriority,os=on.unstable_NormalPriority,bC=on.unstable_LowPriority,Th=on.unstable_IdlePriority,Os=null,Bn=null;function PC(e){if(Bn&&typeof Bn.onCommitFiberRoot=="function")try{Bn.onCommitFiberRoot(Os,e,void 0,(e.current.flags&128)===128)}catch{}}var kn=Math.clz32?Math.clz32:kC,AC=Math.log,wC=Math.LN2;function kC(e){return e>>>=0,e===0?32:31-(AC(e)/wC|0)|0}var po=64,fo=4194304;function ai(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function ss(e,n){var t=e.pendingLanes;if(t===0)return 0;var r=0,i=e.suspendedLanes,o=e.pingedLanes,s=t&268435455;if(s!==0){var a=s&~i;a!==0?r=ai(a):(o&=s,o!==0&&(r=ai(o)))}else s=t&~i,s!==0?r=ai(s):o!==0&&(r=ai(o));if(r===0)return 0;if(n!==0&&n!==r&&!(n&i)&&(i=r&-r,o=n&-n,i>=o||i===16&&(o&4194240)!==0))return n;if(r&4&&(r|=t&16),n=e.entangledLanes,n!==0)for(e=e.entanglements,n&=r;0<n;)t=31-kn(n),i=1<<t,r|=e[t],n&=~i;return r}function DC(e,n){switch(e){case 1:case 2:case 4:return n+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n+5e3;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function TC(e,n){for(var t=e.suspendedLanes,r=e.pingedLanes,i=e.expirationTimes,o=e.pendingLanes;0<o;){var s=31-kn(o),a=1<<s,l=i[s];l===-1?(!(a&t)||a&r)&&(i[s]=DC(a,n)):l<=n&&(e.expiredLanes|=a),o&=~a}}function kl(e){return e=e.pendingLanes&-1073741825,e!==0?e:e&1073741824?1073741824:0}function xh(){var e=po;return po<<=1,!(po&4194240)&&(po=64),e}function ma(e){for(var n=[],t=0;31>t;t++)n.push(e);return n}function Xi(e,n,t){e.pendingLanes|=n,n!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,n=31-kn(n),e[n]=t}function xC(e,n){var t=e.pendingLanes&~n;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=n,e.mutableReadLanes&=n,e.entangledLanes&=n,n=e.entanglements;var r=e.eventTimes;for(e=e.expirationTimes;0<t;){var i=31-kn(t),o=1<<i;n[i]=0,r[i]=-1,e[i]=-1,t&=~o}}function Zu(e,n){var t=e.entangledLanes|=n;for(e=e.entanglements;t;){var r=31-kn(t),i=1<<r;i&n|e[r]&n&&(e[r]|=n),t&=~i}}var ee=0;function Ih(e){return e&=-e,1<e?4<e?e&268435455?16:536870912:4:1}var Eh,Xu,Mh,zh,Rh,Dl=!1,mo=[],pt=null,ft=null,mt=null,Ii=new Map,Ei=new Map,at=[],IC="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");function Vd(e,n){switch(e){case"focusin":case"focusout":pt=null;break;case"dragenter":case"dragleave":ft=null;break;case"mouseover":case"mouseout":mt=null;break;case"pointerover":case"pointerout":Ii.delete(n.pointerId);break;case"gotpointercapture":case"lostpointercapture":Ei.delete(n.pointerId)}}function Zr(e,n,t,r,i,o){return e===null||e.nativeEvent!==o?(e={blockedOn:n,domEventName:t,eventSystemFlags:r,nativeEvent:o,targetContainers:[i]},n!==null&&(n=Ji(n),n!==null&&Xu(n)),e):(e.eventSystemFlags|=r,n=e.targetContainers,i!==null&&n.indexOf(i)===-1&&n.push(i),e)}function EC(e,n,t,r,i){switch(n){case"focusin":return pt=Zr(pt,e,n,t,r,i),!0;case"dragenter":return ft=Zr(ft,e,n,t,r,i),!0;case"mouseover":return mt=Zr(mt,e,n,t,r,i),!0;case"pointerover":var o=i.pointerId;return Ii.set(o,Zr(Ii.get(o)||null,e,n,t,r,i)),!0;case"gotpointercapture":return o=i.pointerId,Ei.set(o,Zr(Ei.get(o)||null,e,n,t,r,i)),!0}return!1}function Lh(e){var n=Gt(e.target);if(n!==null){var t=Qt(n);if(t!==null){if(n=t.tag,n===13){if(n=Ph(t),n!==null){e.blockedOn=n,Rh(e.priority,function(){Mh(t)});return}}else if(n===3&&t.stateNode.current.memoizedState.isDehydrated){e.blockedOn=t.tag===3?t.stateNode.containerInfo:null;return}}}e.blockedOn=null}function No(e){if(e.blockedOn!==null)return!1;for(var n=e.targetContainers;0<n.length;){var t=Tl(e.domEventName,e.eventSystemFlags,n[0],e.nativeEvent);if(t===null){t=e.nativeEvent;var r=new t.constructor(t.type,t);bl=r,t.target.dispatchEvent(r),bl=null}else return n=Ji(t),n!==null&&Xu(n),e.blockedOn=t,!1;n.shift()}return!0}function Od(e,n,t){No(e)&&t.delete(n)}function MC(){Dl=!1,pt!==null&&No(pt)&&(pt=null),ft!==null&&No(ft)&&(ft=null),mt!==null&&No(mt)&&(mt=null),Ii.forEach(Od),Ei.forEach(Od)}function Xr(e,n){e.blockedOn===n&&(e.blockedOn=null,Dl||(Dl=!0,on.unstable_scheduleCallback(on.unstable_NormalPriority,MC)))}function Mi(e){function n(i){return Xr(i,e)}if(0<mo.length){Xr(mo[0],e);for(var t=1;t<mo.length;t++){var r=mo[t];r.blockedOn===e&&(r.blockedOn=null)}}for(pt!==null&&Xr(pt,e),ft!==null&&Xr(ft,e),mt!==null&&Xr(mt,e),Ii.forEach(n),Ei.forEach(n),t=0;t<at.length;t++)r=at[t],r.blockedOn===e&&(r.blockedOn=null);for(;0<at.length&&(t=at[0],t.blockedOn===null);)Lh(t),t.blockedOn===null&&at.shift()}var Ar=et.ReactCurrentBatchConfig,as=!0;function zC(e,n,t,r){var i=ee,o=Ar.transition;Ar.transition=null;try{ee=1,Qu(e,n,t,r)}finally{ee=i,Ar.transition=o}}function RC(e,n,t,r){var i=ee,o=Ar.transition;Ar.transition=null;try{ee=4,Qu(e,n,t,r)}finally{ee=i,Ar.transition=o}}function Qu(e,n,t,r){if(as){var i=Tl(e,n,t,r);if(i===null)wa(e,n,r,ls,t),Vd(e,r);else if(EC(i,e,n,t,r))r.stopPropagation();else if(Vd(e,r),n&4&&-1<IC.indexOf(e)){for(;i!==null;){var o=Ji(i);if(o!==null&&Eh(o),o=Tl(e,n,t,r),o===null&&wa(e,n,r,ls,t),o===i)break;i=o}i!==null&&r.stopPropagation()}else wa(e,n,r,null,t)}}var ls=null;function Tl(e,n,t,r){if(ls=null,e=qu(r),e=Gt(e),e!==null)if(n=Qt(e),n===null)e=null;else if(t=n.tag,t===13){if(e=Ph(n),e!==null)return e;e=null}else if(t===3){if(n.stateNode.current.memoizedState.isDehydrated)return n.tag===3?n.stateNode.containerInfo:null;e=null}else n!==e&&(e=null);return ls=e,null}function Nh(e){switch(e){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(CC()){case $u:return 1;case Dh:return 4;case os:case bC:return 16;case Th:return 536870912;default:return 16}default:return 16}}var ut=null,Ju=null,Go=null;function Gh(){if(Go)return Go;var e,n=Ju,t=n.length,r,i="value"in ut?ut.value:ut.textContent,o=i.length;for(e=0;e<t&&n[e]===i[e];e++);var s=t-e;for(r=1;r<=s&&n[t-r]===i[o-r];r++);return Go=i.slice(e,1<r?1-r:void 0)}function Bo(e){var n=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&n===13&&(e=13)):e=n,e===10&&(e=13),32<=e||e===13?e:0}function ho(){return!0}function _d(){return!1}function an(e){function n(t,r,i,o,s){this._reactName=t,this._targetInst=i,this.type=r,this.nativeEvent=o,this.target=s,this.currentTarget=null;for(var a in e)e.hasOwnProperty(a)&&(t=e[a],this[a]=t?t(o):o[a]);return this.isDefaultPrevented=(o.defaultPrevented!=null?o.defaultPrevented:o.returnValue===!1)?ho:_d,this.isPropagationStopped=_d,this}return fe(n.prototype,{preventDefault:function(){this.defaultPrevented=!0;var t=this.nativeEvent;t&&(t.preventDefault?t.preventDefault():typeof t.returnValue!="unknown"&&(t.returnValue=!1),this.isDefaultPrevented=ho)},stopPropagation:function(){var t=this.nativeEvent;t&&(t.stopPropagation?t.stopPropagation():typeof t.cancelBubble!="unknown"&&(t.cancelBubble=!0),this.isPropagationStopped=ho)},persist:function(){},isPersistent:ho}),n}var Vr={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Yu=an(Vr),Qi=fe({},Vr,{view:0,detail:0}),LC=an(Qi),ha,ga,Qr,_s=fe({},Qi,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:ec,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return"movementX"in e?e.movementX:(e!==Qr&&(Qr&&e.type==="mousemove"?(ha=e.screenX-Qr.screenX,ga=e.screenY-Qr.screenY):ga=ha=0,Qr=e),ha)},movementY:function(e){return"movementY"in e?e.movementY:ga}}),Ud=an(_s),NC=fe({},_s,{dataTransfer:0}),GC=an(NC),BC=fe({},Qi,{relatedTarget:0}),ya=an(BC),VC=fe({},Vr,{animationName:0,elapsedTime:0,pseudoElement:0}),OC=an(VC),_C=fe({},Vr,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),UC=an(_C),FC=fe({},Vr,{data:0}),Fd=an(FC),jC={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},WC={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},HC={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function KC(e){var n=this.nativeEvent;return n.getModifierState?n.getModifierState(e):(e=HC[e])?!!n[e]:!1}function ec(){return KC}var qC=fe({},Qi,{key:function(e){if(e.key){var n=jC[e.key]||e.key;if(n!=="Unidentified")return n}return e.type==="keypress"?(e=Bo(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?WC[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:ec,charCode:function(e){return e.type==="keypress"?Bo(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?Bo(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),$C=an(qC),ZC=fe({},_s,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),jd=an(ZC),XC=fe({},Qi,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:ec}),QC=an(XC),JC=fe({},Vr,{propertyName:0,elapsedTime:0,pseudoElement:0}),YC=an(JC),eb=fe({},_s,{deltaX:function(e){return"deltaX"in e?e.deltaX:"wheelDeltaX"in e?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:"wheelDeltaY"in e?-e.wheelDeltaY:"wheelDelta"in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),nb=an(eb),tb=[9,13,27,32],nc=Xn&&"CompositionEvent"in window,pi=null;Xn&&"documentMode"in document&&(pi=document.documentMode);var rb=Xn&&"TextEvent"in window&&!pi,Bh=Xn&&(!nc||pi&&8<pi&&11>=pi),Wd=" ",Hd=!1;function Vh(e,n){switch(e){case"keyup":return tb.indexOf(n.keyCode)!==-1;case"keydown":return n.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Oh(e){return e=e.detail,typeof e=="object"&&"data"in e?e.data:null}var ar=!1;function ib(e,n){switch(e){case"compositionend":return Oh(n);case"keypress":return n.which!==32?null:(Hd=!0,Wd);case"textInput":return e=n.data,e===Wd&&Hd?null:e;default:return null}}function ob(e,n){if(ar)return e==="compositionend"||!nc&&Vh(e,n)?(e=Gh(),Go=Ju=ut=null,ar=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(n.ctrlKey||n.altKey||n.metaKey)||n.ctrlKey&&n.altKey){if(n.char&&1<n.char.length)return n.char;if(n.which)return String.fromCharCode(n.which)}return null;case"compositionend":return Bh&&n.locale!=="ko"?null:n.data;default:return null}}var sb={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function Kd(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n==="input"?!!sb[e.type]:n==="textarea"}function _h(e,n,t,r){yh(r),n=us(n,"onChange"),0<n.length&&(t=new Yu("onChange","change",null,t,r),e.push({event:t,listeners:n}))}var fi=null,zi=null;function ab(e){Qh(e,0)}function Us(e){var n=cr(e);if(ch(n))return e}function lb(e,n){if(e==="change")return n}var Uh=!1;if(Xn){var Sa;if(Xn){var va="oninput"in document;if(!va){var qd=document.createElement("div");qd.setAttribute("oninput","return;"),va=typeof qd.oninput=="function"}Sa=va}else Sa=!1;Uh=Sa&&(!document.documentMode||9<document.documentMode)}function $d(){fi&&(fi.detachEvent("onpropertychange",Fh),zi=fi=null)}function Fh(e){if(e.propertyName==="value"&&Us(zi)){var n=[];_h(n,zi,e,qu(e)),bh(ab,n)}}function ub(e,n,t){e==="focusin"?($d(),fi=n,zi=t,fi.attachEvent("onpropertychange",Fh)):e==="focusout"&&$d()}function cb(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return Us(zi)}function db(e,n){if(e==="click")return Us(n)}function pb(e,n){if(e==="input"||e==="change")return Us(n)}function fb(e,n){return e===n&&(e!==0||1/e===1/n)||e!==e&&n!==n}var xn=typeof Object.is=="function"?Object.is:fb;function Ri(e,n){if(xn(e,n))return!0;if(typeof e!="object"||e===null||typeof n!="object"||n===null)return!1;var t=Object.keys(e),r=Object.keys(n);if(t.length!==r.length)return!1;for(r=0;r<t.length;r++){var i=t[r];if(!ul.call(n,i)||!xn(e[i],n[i]))return!1}return!0}function Zd(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function Xd(e,n){var t=Zd(e);e=0;for(var r;t;){if(t.nodeType===3){if(r=e+t.textContent.length,e<=n&&r>=n)return{node:t,offset:n-e};e=r}e:{for(;t;){if(t.nextSibling){t=t.nextSibling;break e}t=t.parentNode}t=void 0}t=Zd(t)}}function jh(e,n){return e&&n?e===n?!0:e&&e.nodeType===3?!1:n&&n.nodeType===3?jh(e,n.parentNode):"contains"in e?e.contains(n):e.compareDocumentPosition?!!(e.compareDocumentPosition(n)&16):!1:!1}function Wh(){for(var e=window,n=ts();n instanceof e.HTMLIFrameElement;){try{var t=typeof n.contentWindow.location.href=="string"}catch{t=!1}if(t)e=n.contentWindow;else break;n=ts(e.document)}return n}function tc(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n&&(n==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||n==="textarea"||e.contentEditable==="true")}function mb(e){var n=Wh(),t=e.focusedElem,r=e.selectionRange;if(n!==t&&t&&t.ownerDocument&&jh(t.ownerDocument.documentElement,t)){if(r!==null&&tc(t)){if(n=r.start,e=r.end,e===void 0&&(e=n),"selectionStart"in t)t.selectionStart=n,t.selectionEnd=Math.min(e,t.value.length);else if(e=(n=t.ownerDocument||document)&&n.defaultView||window,e.getSelection){e=e.getSelection();var i=t.textContent.length,o=Math.min(r.start,i);r=r.end===void 0?o:Math.min(r.end,i),!e.extend&&o>r&&(i=r,r=o,o=i),i=Xd(t,o);var s=Xd(t,r);i&&s&&(e.rangeCount!==1||e.anchorNode!==i.node||e.anchorOffset!==i.offset||e.focusNode!==s.node||e.focusOffset!==s.offset)&&(n=n.createRange(),n.setStart(i.node,i.offset),e.removeAllRanges(),o>r?(e.addRange(n),e.extend(s.node,s.offset)):(n.setEnd(s.node,s.offset),e.addRange(n)))}}for(n=[],e=t;e=e.parentNode;)e.nodeType===1&&n.push({element:e,left:e.scrollLeft,top:e.scrollTop});for(typeof t.focus=="function"&&t.focus(),t=0;t<n.length;t++)e=n[t],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}var hb=Xn&&"documentMode"in document&&11>=document.documentMode,lr=null,xl=null,mi=null,Il=!1;function Qd(e,n,t){var r=t.window===t?t.document:t.nodeType===9?t:t.ownerDocument;Il||lr==null||lr!==ts(r)||(r=lr,"selectionStart"in r&&tc(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),mi&&Ri(mi,r)||(mi=r,r=us(xl,"onSelect"),0<r.length&&(n=new Yu("onSelect","select",null,n,t),e.push({event:n,listeners:r}),n.target=lr)))}function go(e,n){var t={};return t[e.toLowerCase()]=n.toLowerCase(),t["Webkit"+e]="webkit"+n,t["Moz"+e]="moz"+n,t}var ur={animationend:go("Animation","AnimationEnd"),animationiteration:go("Animation","AnimationIteration"),animationstart:go("Animation","AnimationStart"),transitionend:go("Transition","TransitionEnd")},Ca={},Hh={};Xn&&(Hh=document.createElement("div").style,"AnimationEvent"in window||(delete ur.animationend.animation,delete ur.animationiteration.animation,delete ur.animationstart.animation),"TransitionEvent"in window||delete ur.transitionend.transition);function Fs(e){if(Ca[e])return Ca[e];if(!ur[e])return e;var n=ur[e],t;for(t in n)if(n.hasOwnProperty(t)&&t in Hh)return Ca[e]=n[t];return e}var Kh=Fs("animationend"),qh=Fs("animationiteration"),$h=Fs("animationstart"),Zh=Fs("transitionend"),Xh=new Map,Jd="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");function wt(e,n){Xh.set(e,n),Xt(n,[e])}for(var ba=0;ba<Jd.length;ba++){var Pa=Jd[ba],gb=Pa.toLowerCase(),yb=Pa[0].toUpperCase()+Pa.slice(1);wt(gb,"on"+yb)}wt(Kh,"onAnimationEnd");wt(qh,"onAnimationIteration");wt($h,"onAnimationStart");wt("dblclick","onDoubleClick");wt("focusin","onFocus");wt("focusout","onBlur");wt(Zh,"onTransitionEnd");xr("onMouseEnter",["mouseout","mouseover"]);xr("onMouseLeave",["mouseout","mouseover"]);xr("onPointerEnter",["pointerout","pointerover"]);xr("onPointerLeave",["pointerout","pointerover"]);Xt("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));Xt("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));Xt("onBeforeInput",["compositionend","keypress","textInput","paste"]);Xt("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));Xt("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));Xt("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var li="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),Sb=new Set("cancel close invalid load scroll toggle".split(" ").concat(li));function Yd(e,n,t){var r=e.type||"unknown-event";e.currentTarget=t,gC(r,n,void 0,e),e.currentTarget=null}function Qh(e,n){n=(n&4)!==0;for(var t=0;t<e.length;t++){var r=e[t],i=r.event;r=r.listeners;e:{var o=void 0;if(n)for(var s=r.length-1;0<=s;s--){var a=r[s],l=a.instance,u=a.currentTarget;if(a=a.listener,l!==o&&i.isPropagationStopped())break e;Yd(i,a,u),o=l}else for(s=0;s<r.length;s++){if(a=r[s],l=a.instance,u=a.currentTarget,a=a.listener,l!==o&&i.isPropagationStopped())break e;Yd(i,a,u),o=l}}}if(is)throw e=wl,is=!1,wl=null,e}function le(e,n){var t=n[Ll];t===void 0&&(t=n[Ll]=new Set);var r=e+"__bubble";t.has(r)||(Jh(n,e,2,!1),t.add(r))}function Aa(e,n,t){var r=0;n&&(r|=4),Jh(t,e,r,n)}var yo="_reactListening"+Math.random().toString(36).slice(2);function Li(e){if(!e[yo]){e[yo]=!0,oh.forEach(function(t){t!=="selectionchange"&&(Sb.has(t)||Aa(t,!1,e),Aa(t,!0,e))});var n=e.nodeType===9?e:e.ownerDocument;n===null||n[yo]||(n[yo]=!0,Aa("selectionchange",!1,n))}}function Jh(e,n,t,r){switch(Nh(n)){case 1:var i=zC;break;case 4:i=RC;break;default:i=Qu}t=i.bind(null,n,t,e),i=void 0,!Al||n!=="touchstart"&&n!=="touchmove"&&n!=="wheel"||(i=!0),r?i!==void 0?e.addEventListener(n,t,{capture:!0,passive:i}):e.addEventListener(n,t,!0):i!==void 0?e.addEventListener(n,t,{passive:i}):e.addEventListener(n,t,!1)}function wa(e,n,t,r,i){var o=r;if(!(n&1)&&!(n&2)&&r!==null)e:for(;;){if(r===null)return;var s=r.tag;if(s===3||s===4){var a=r.stateNode.containerInfo;if(a===i||a.nodeType===8&&a.parentNode===i)break;if(s===4)for(s=r.return;s!==null;){var l=s.tag;if((l===3||l===4)&&(l=s.stateNode.containerInfo,l===i||l.nodeType===8&&l.parentNode===i))return;s=s.return}for(;a!==null;){if(s=Gt(a),s===null)return;if(l=s.tag,l===5||l===6){r=o=s;continue e}a=a.parentNode}}r=r.return}bh(function(){var u=o,c=qu(t),d=[];e:{var p=Xh.get(e);if(p!==void 0){var f=Yu,h=e;switch(e){case"keypress":if(Bo(t)===0)break e;case"keydown":case"keyup":f=$C;break;case"focusin":h="focus",f=ya;break;case"focusout":h="blur",f=ya;break;case"beforeblur":case"afterblur":f=ya;break;case"click":if(t.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":f=Ud;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":f=GC;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":f=QC;break;case Kh:case qh:case $h:f=OC;break;case Zh:f=YC;break;case"scroll":f=LC;break;case"wheel":f=nb;break;case"copy":case"cut":case"paste":f=UC;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":f=jd}var S=(n&4)!==0,A=!S&&e==="scroll",m=S?p!==null?p+"Capture":null:p;S=[];for(var g=u,y;g!==null;){y=g;var b=y.stateNode;if(y.tag===5&&b!==null&&(y=b,m!==null&&(b=xi(g,m),b!=null&&S.push(Ni(g,b,y)))),A)break;g=g.return}0<S.length&&(p=new f(p,h,null,t,c),d.push({event:p,listeners:S}))}}if(!(n&7)){e:{if(p=e==="mouseover"||e==="pointerover",f=e==="mouseout"||e==="pointerout",p&&t!==bl&&(h=t.relatedTarget||t.fromElement)&&(Gt(h)||h[Qn]))break e;if((f||p)&&(p=c.window===c?c:(p=c.ownerDocument)?p.defaultView||p.parentWindow:window,f?(h=t.relatedTarget||t.toElement,f=u,h=h?Gt(h):null,h!==null&&(A=Qt(h),h!==A||h.tag!==5&&h.tag!==6)&&(h=null)):(f=null,h=u),f!==h)){if(S=Ud,b="onMouseLeave",m="onMouseEnter",g="mouse",(e==="pointerout"||e==="pointerover")&&(S=jd,b="onPointerLeave",m="onPointerEnter",g="pointer"),A=f==null?p:cr(f),y=h==null?p:cr(h),p=new S(b,g+"leave",f,t,c),p.target=A,p.relatedTarget=y,b=null,Gt(c)===u&&(S=new S(m,g+"enter",h,t,c),S.target=y,S.relatedTarget=A,b=S),A=b,f&&h)n:{for(S=f,m=h,g=0,y=S;y;y=tr(y))g++;for(y=0,b=m;b;b=tr(b))y++;for(;0<g-y;)S=tr(S),g--;for(;0<y-g;)m=tr(m),y--;for(;g--;){if(S===m||m!==null&&S===m.alternate)break n;S=tr(S),m=tr(m)}S=null}else S=null;f!==null&&ep(d,p,f,S,!1),h!==null&&A!==null&&ep(d,A,h,S,!0)}}e:{if(p=u?cr(u):window,f=p.nodeName&&p.nodeName.toLowerCase(),f==="select"||f==="input"&&p.type==="file")var k=lb;else if(Kd(p))if(Uh)k=pb;else{k=cb;var P=ub}else(f=p.nodeName)&&f.toLowerCase()==="input"&&(p.type==="checkbox"||p.type==="radio")&&(k=db);if(k&&(k=k(e,u))){_h(d,k,t,c);break e}P&&P(e,p,u),e==="focusout"&&(P=p._wrapperState)&&P.controlled&&p.type==="number"&&gl(p,"number",p.value)}switch(P=u?cr(u):window,e){case"focusin":(Kd(P)||P.contentEditable==="true")&&(lr=P,xl=u,mi=null);break;case"focusout":mi=xl=lr=null;break;case"mousedown":Il=!0;break;case"contextmenu":case"mouseup":case"dragend":Il=!1,Qd(d,t,c);break;case"selectionchange":if(hb)break;case"keydown":case"keyup":Qd(d,t,c)}var T;if(nc)e:{switch(e){case"compositionstart":var D="onCompositionStart";break e;case"compositionend":D="onCompositionEnd";break e;case"compositionupdate":D="onCompositionUpdate";break e}D=void 0}else ar?Vh(e,t)&&(D="onCompositionEnd"):e==="keydown"&&t.keyCode===229&&(D="onCompositionStart");D&&(Bh&&t.locale!=="ko"&&(ar||D!=="onCompositionStart"?D==="onCompositionEnd"&&ar&&(T=Gh()):(ut=c,Ju="value"in ut?ut.value:ut.textContent,ar=!0)),P=us(u,D),0<P.length&&(D=new Fd(D,e,null,t,c),d.push({event:D,listeners:P}),T?D.data=T:(T=Oh(t),T!==null&&(D.data=T)))),(T=rb?ib(e,t):ob(e,t))&&(u=us(u,"onBeforeInput"),0<u.length&&(c=new Fd("onBeforeInput","beforeinput",null,t,c),d.push({event:c,listeners:u}),c.data=T))}Qh(d,n)})}function Ni(e,n,t){return{instance:e,listener:n,currentTarget:t}}function us(e,n){for(var t=n+"Capture",r=[];e!==null;){var i=e,o=i.stateNode;i.tag===5&&o!==null&&(i=o,o=xi(e,t),o!=null&&r.unshift(Ni(e,o,i)),o=xi(e,n),o!=null&&r.push(Ni(e,o,i))),e=e.return}return r}function tr(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e||null}function ep(e,n,t,r,i){for(var o=n._reactName,s=[];t!==null&&t!==r;){var a=t,l=a.alternate,u=a.stateNode;if(l!==null&&l===r)break;a.tag===5&&u!==null&&(a=u,i?(l=xi(t,o),l!=null&&s.unshift(Ni(t,l,a))):i||(l=xi(t,o),l!=null&&s.push(Ni(t,l,a)))),t=t.return}s.length!==0&&e.push({event:n,listeners:s})}var vb=/\r\n?/g,Cb=/\u0000|\uFFFD/g;function np(e){return(typeof e=="string"?e:""+e).replace(vb,`
`).replace(Cb,"")}function So(e,n,t){if(n=np(n),np(e)!==n&&t)throw Error(M(425))}function cs(){}var El=null,Ml=null;function zl(e,n){return e==="textarea"||e==="noscript"||typeof n.children=="string"||typeof n.children=="number"||typeof n.dangerouslySetInnerHTML=="object"&&n.dangerouslySetInnerHTML!==null&&n.dangerouslySetInnerHTML.__html!=null}var Rl=typeof setTimeout=="function"?setTimeout:void 0,bb=typeof clearTimeout=="function"?clearTimeout:void 0,tp=typeof Promise=="function"?Promise:void 0,Pb=typeof queueMicrotask=="function"?queueMicrotask:typeof tp<"u"?function(e){return tp.resolve(null).then(e).catch(Ab)}:Rl;function Ab(e){setTimeout(function(){throw e})}function ka(e,n){var t=n,r=0;do{var i=t.nextSibling;if(e.removeChild(t),i&&i.nodeType===8)if(t=i.data,t==="/$"){if(r===0){e.removeChild(i),Mi(n);return}r--}else t!=="$"&&t!=="$?"&&t!=="$!"||r++;t=i}while(t);Mi(n)}function ht(e){for(;e!=null;e=e.nextSibling){var n=e.nodeType;if(n===1||n===3)break;if(n===8){if(n=e.data,n==="$"||n==="$!"||n==="$?")break;if(n==="/$")return null}}return e}function rp(e){e=e.previousSibling;for(var n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="$"||t==="$!"||t==="$?"){if(n===0)return e;n--}else t==="/$"&&n++}e=e.previousSibling}return null}var Or=Math.random().toString(36).slice(2),Nn="__reactFiber$"+Or,Gi="__reactProps$"+Or,Qn="__reactContainer$"+Or,Ll="__reactEvents$"+Or,wb="__reactListeners$"+Or,kb="__reactHandles$"+Or;function Gt(e){var n=e[Nn];if(n)return n;for(var t=e.parentNode;t;){if(n=t[Qn]||t[Nn]){if(t=n.alternate,n.child!==null||t!==null&&t.child!==null)for(e=rp(e);e!==null;){if(t=e[Nn])return t;e=rp(e)}return n}e=t,t=e.parentNode}return null}function Ji(e){return e=e[Nn]||e[Qn],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function cr(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(M(33))}function js(e){return e[Gi]||null}var Nl=[],dr=-1;function kt(e){return{current:e}}function ue(e){0>dr||(e.current=Nl[dr],Nl[dr]=null,dr--)}function oe(e,n){dr++,Nl[dr]=e.current,e.current=n}var bt={},Ne=kt(bt),Ke=kt(!1),Ht=bt;function Ir(e,n){var t=e.type.contextTypes;if(!t)return bt;var r=e.stateNode;if(r&&r.__reactInternalMemoizedUnmaskedChildContext===n)return r.__reactInternalMemoizedMaskedChildContext;var i={},o;for(o in t)i[o]=n[o];return r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=n,e.__reactInternalMemoizedMaskedChildContext=i),i}function qe(e){return e=e.childContextTypes,e!=null}function ds(){ue(Ke),ue(Ne)}function ip(e,n,t){if(Ne.current!==bt)throw Error(M(168));oe(Ne,n),oe(Ke,t)}function Yh(e,n,t){var r=e.stateNode;if(n=n.childContextTypes,typeof r.getChildContext!="function")return t;r=r.getChildContext();for(var i in r)if(!(i in n))throw Error(M(108,uC(e)||"Unknown",i));return fe({},t,r)}function ps(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||bt,Ht=Ne.current,oe(Ne,e),oe(Ke,Ke.current),!0}function op(e,n,t){var r=e.stateNode;if(!r)throw Error(M(169));t?(e=Yh(e,n,Ht),r.__reactInternalMemoizedMergedChildContext=e,ue(Ke),ue(Ne),oe(Ne,e)):ue(Ke),oe(Ke,t)}var Kn=null,Ws=!1,Da=!1;function eg(e){Kn===null?Kn=[e]:Kn.push(e)}function Db(e){Ws=!0,eg(e)}function Dt(){if(!Da&&Kn!==null){Da=!0;var e=0,n=ee;try{var t=Kn;for(ee=1;e<t.length;e++){var r=t[e];do r=r(!0);while(r!==null)}Kn=null,Ws=!1}catch(i){throw Kn!==null&&(Kn=Kn.slice(e+1)),kh($u,Dt),i}finally{ee=n,Da=!1}}return null}var pr=[],fr=0,fs=null,ms=0,ln=[],un=0,Kt=null,qn=1,$n="";function zt(e,n){pr[fr++]=ms,pr[fr++]=fs,fs=e,ms=n}function ng(e,n,t){ln[un++]=qn,ln[un++]=$n,ln[un++]=Kt,Kt=e;var r=qn;e=$n;var i=32-kn(r)-1;r&=~(1<<i),t+=1;var o=32-kn(n)+i;if(30<o){var s=i-i%5;o=(r&(1<<s)-1).toString(32),r>>=s,i-=s,qn=1<<32-kn(n)+i|t<<i|r,$n=o+e}else qn=1<<o|t<<i|r,$n=e}function rc(e){e.return!==null&&(zt(e,1),ng(e,1,0))}function ic(e){for(;e===fs;)fs=pr[--fr],pr[fr]=null,ms=pr[--fr],pr[fr]=null;for(;e===Kt;)Kt=ln[--un],ln[un]=null,$n=ln[--un],ln[un]=null,qn=ln[--un],ln[un]=null}var tn=null,en=null,ce=!1,wn=null;function tg(e,n){var t=dn(5,null,null,0);t.elementType="DELETED",t.stateNode=n,t.return=e,n=e.deletions,n===null?(e.deletions=[t],e.flags|=16):n.push(t)}function sp(e,n){switch(e.tag){case 5:var t=e.type;return n=n.nodeType!==1||t.toLowerCase()!==n.nodeName.toLowerCase()?null:n,n!==null?(e.stateNode=n,tn=e,en=ht(n.firstChild),!0):!1;case 6:return n=e.pendingProps===""||n.nodeType!==3?null:n,n!==null?(e.stateNode=n,tn=e,en=null,!0):!1;case 13:return n=n.nodeType!==8?null:n,n!==null?(t=Kt!==null?{id:qn,overflow:$n}:null,e.memoizedState={dehydrated:n,treeContext:t,retryLane:1073741824},t=dn(18,null,null,0),t.stateNode=n,t.return=e,e.child=t,tn=e,en=null,!0):!1;default:return!1}}function Gl(e){return(e.mode&1)!==0&&(e.flags&128)===0}function Bl(e){if(ce){var n=en;if(n){var t=n;if(!sp(e,n)){if(Gl(e))throw Error(M(418));n=ht(t.nextSibling);var r=tn;n&&sp(e,n)?tg(r,t):(e.flags=e.flags&-4097|2,ce=!1,tn=e)}}else{if(Gl(e))throw Error(M(418));e.flags=e.flags&-4097|2,ce=!1,tn=e}}}function ap(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;tn=e}function vo(e){if(e!==tn)return!1;if(!ce)return ap(e),ce=!0,!1;var n;if((n=e.tag!==3)&&!(n=e.tag!==5)&&(n=e.type,n=n!=="head"&&n!=="body"&&!zl(e.type,e.memoizedProps)),n&&(n=en)){if(Gl(e))throw rg(),Error(M(418));for(;n;)tg(e,n),n=ht(n.nextSibling)}if(ap(e),e.tag===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(M(317));e:{for(e=e.nextSibling,n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="/$"){if(n===0){en=ht(e.nextSibling);break e}n--}else t!=="$"&&t!=="$!"&&t!=="$?"||n++}e=e.nextSibling}en=null}}else en=tn?ht(e.stateNode.nextSibling):null;return!0}function rg(){for(var e=en;e;)e=ht(e.nextSibling)}function Er(){en=tn=null,ce=!1}function oc(e){wn===null?wn=[e]:wn.push(e)}var Tb=et.ReactCurrentBatchConfig;function Jr(e,n,t){if(e=t.ref,e!==null&&typeof e!="function"&&typeof e!="object"){if(t._owner){if(t=t._owner,t){if(t.tag!==1)throw Error(M(309));var r=t.stateNode}if(!r)throw Error(M(147,e));var i=r,o=""+e;return n!==null&&n.ref!==null&&typeof n.ref=="function"&&n.ref._stringRef===o?n.ref:(n=function(s){var a=i.refs;s===null?delete a[o]:a[o]=s},n._stringRef=o,n)}if(typeof e!="string")throw Error(M(284));if(!t._owner)throw Error(M(290,e))}return e}function Co(e,n){throw e=Object.prototype.toString.call(n),Error(M(31,e==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":e))}function lp(e){var n=e._init;return n(e._payload)}function ig(e){function n(m,g){if(e){var y=m.deletions;y===null?(m.deletions=[g],m.flags|=16):y.push(g)}}function t(m,g){if(!e)return null;for(;g!==null;)n(m,g),g=g.sibling;return null}function r(m,g){for(m=new Map;g!==null;)g.key!==null?m.set(g.key,g):m.set(g.index,g),g=g.sibling;return m}function i(m,g){return m=vt(m,g),m.index=0,m.sibling=null,m}function o(m,g,y){return m.index=y,e?(y=m.alternate,y!==null?(y=y.index,y<g?(m.flags|=2,g):y):(m.flags|=2,g)):(m.flags|=1048576,g)}function s(m){return e&&m.alternate===null&&(m.flags|=2),m}function a(m,g,y,b){return g===null||g.tag!==6?(g=Ra(y,m.mode,b),g.return=m,g):(g=i(g,y),g.return=m,g)}function l(m,g,y,b){var k=y.type;return k===sr?c(m,g,y.props.children,b,y.key):g!==null&&(g.elementType===k||typeof k=="object"&&k!==null&&k.$$typeof===ot&&lp(k)===g.type)?(b=i(g,y.props),b.ref=Jr(m,g,y),b.return=m,b):(b=Wo(y.type,y.key,y.props,null,m.mode,b),b.ref=Jr(m,g,y),b.return=m,b)}function u(m,g,y,b){return g===null||g.tag!==4||g.stateNode.containerInfo!==y.containerInfo||g.stateNode.implementation!==y.implementation?(g=La(y,m.mode,b),g.return=m,g):(g=i(g,y.children||[]),g.return=m,g)}function c(m,g,y,b,k){return g===null||g.tag!==7?(g=Ft(y,m.mode,b,k),g.return=m,g):(g=i(g,y),g.return=m,g)}function d(m,g,y){if(typeof g=="string"&&g!==""||typeof g=="number")return g=Ra(""+g,m.mode,y),g.return=m,g;if(typeof g=="object"&&g!==null){switch(g.$$typeof){case lo:return y=Wo(g.type,g.key,g.props,null,m.mode,y),y.ref=Jr(m,null,g),y.return=m,y;case or:return g=La(g,m.mode,y),g.return=m,g;case ot:var b=g._init;return d(m,b(g._payload),y)}if(si(g)||qr(g))return g=Ft(g,m.mode,y,null),g.return=m,g;Co(m,g)}return null}function p(m,g,y,b){var k=g!==null?g.key:null;if(typeof y=="string"&&y!==""||typeof y=="number")return k!==null?null:a(m,g,""+y,b);if(typeof y=="object"&&y!==null){switch(y.$$typeof){case lo:return y.key===k?l(m,g,y,b):null;case or:return y.key===k?u(m,g,y,b):null;case ot:return k=y._init,p(m,g,k(y._payload),b)}if(si(y)||qr(y))return k!==null?null:c(m,g,y,b,null);Co(m,y)}return null}function f(m,g,y,b,k){if(typeof b=="string"&&b!==""||typeof b=="number")return m=m.get(y)||null,a(g,m,""+b,k);if(typeof b=="object"&&b!==null){switch(b.$$typeof){case lo:return m=m.get(b.key===null?y:b.key)||null,l(g,m,b,k);case or:return m=m.get(b.key===null?y:b.key)||null,u(g,m,b,k);case ot:var P=b._init;return f(m,g,y,P(b._payload),k)}if(si(b)||qr(b))return m=m.get(y)||null,c(g,m,b,k,null);Co(g,b)}return null}function h(m,g,y,b){for(var k=null,P=null,T=g,D=g=0,R=null;T!==null&&D<y.length;D++){T.index>D?(R=T,T=null):R=T.sibling;var I=p(m,T,y[D],b);if(I===null){T===null&&(T=R);break}e&&T&&I.alternate===null&&n(m,T),g=o(I,g,D),P===null?k=I:P.sibling=I,P=I,T=R}if(D===y.length)return t(m,T),ce&&zt(m,D),k;if(T===null){for(;D<y.length;D++)T=d(m,y[D],b),T!==null&&(g=o(T,g,D),P===null?k=T:P.sibling=T,P=T);return ce&&zt(m,D),k}for(T=r(m,T);D<y.length;D++)R=f(T,m,D,y[D],b),R!==null&&(e&&R.alternate!==null&&T.delete(R.key===null?D:R.key),g=o(R,g,D),P===null?k=R:P.sibling=R,P=R);return e&&T.forEach(function(L){return n(m,L)}),ce&&zt(m,D),k}function S(m,g,y,b){var k=qr(y);if(typeof k!="function")throw Error(M(150));if(y=k.call(y),y==null)throw Error(M(151));for(var P=k=null,T=g,D=g=0,R=null,I=y.next();T!==null&&!I.done;D++,I=y.next()){T.index>D?(R=T,T=null):R=T.sibling;var L=p(m,T,I.value,b);if(L===null){T===null&&(T=R);break}e&&T&&L.alternate===null&&n(m,T),g=o(L,g,D),P===null?k=L:P.sibling=L,P=L,T=R}if(I.done)return t(m,T),ce&&zt(m,D),k;if(T===null){for(;!I.done;D++,I=y.next())I=d(m,I.value,b),I!==null&&(g=o(I,g,D),P===null?k=I:P.sibling=I,P=I);return ce&&zt(m,D),k}for(T=r(m,T);!I.done;D++,I=y.next())I=f(T,m,D,I.value,b),I!==null&&(e&&I.alternate!==null&&T.delete(I.key===null?D:I.key),g=o(I,g,D),P===null?k=I:P.sibling=I,P=I);return e&&T.forEach(function(B){return n(m,B)}),ce&&zt(m,D),k}function A(m,g,y,b){if(typeof y=="object"&&y!==null&&y.type===sr&&y.key===null&&(y=y.props.children),typeof y=="object"&&y!==null){switch(y.$$typeof){case lo:e:{for(var k=y.key,P=g;P!==null;){if(P.key===k){if(k=y.type,k===sr){if(P.tag===7){t(m,P.sibling),g=i(P,y.props.children),g.return=m,m=g;break e}}else if(P.elementType===k||typeof k=="object"&&k!==null&&k.$$typeof===ot&&lp(k)===P.type){t(m,P.sibling),g=i(P,y.props),g.ref=Jr(m,P,y),g.return=m,m=g;break e}t(m,P);break}else n(m,P);P=P.sibling}y.type===sr?(g=Ft(y.props.children,m.mode,b,y.key),g.return=m,m=g):(b=Wo(y.type,y.key,y.props,null,m.mode,b),b.ref=Jr(m,g,y),b.return=m,m=b)}return s(m);case or:e:{for(P=y.key;g!==null;){if(g.key===P)if(g.tag===4&&g.stateNode.containerInfo===y.containerInfo&&g.stateNode.implementation===y.implementation){t(m,g.sibling),g=i(g,y.children||[]),g.return=m,m=g;break e}else{t(m,g);break}else n(m,g);g=g.sibling}g=La(y,m.mode,b),g.return=m,m=g}return s(m);case ot:return P=y._init,A(m,g,P(y._payload),b)}if(si(y))return h(m,g,y,b);if(qr(y))return S(m,g,y,b);Co(m,y)}return typeof y=="string"&&y!==""||typeof y=="number"?(y=""+y,g!==null&&g.tag===6?(t(m,g.sibling),g=i(g,y),g.return=m,m=g):(t(m,g),g=Ra(y,m.mode,b),g.return=m,m=g),s(m)):t(m,g)}return A}var Mr=ig(!0),og=ig(!1),hs=kt(null),gs=null,mr=null,sc=null;function ac(){sc=mr=gs=null}function lc(e){var n=hs.current;ue(hs),e._currentValue=n}function Vl(e,n,t){for(;e!==null;){var r=e.alternate;if((e.childLanes&n)!==n?(e.childLanes|=n,r!==null&&(r.childLanes|=n)):r!==null&&(r.childLanes&n)!==n&&(r.childLanes|=n),e===t)break;e=e.return}}function wr(e,n){gs=e,sc=mr=null,e=e.dependencies,e!==null&&e.firstContext!==null&&(e.lanes&n&&(He=!0),e.firstContext=null)}function hn(e){var n=e._currentValue;if(sc!==e)if(e={context:e,memoizedValue:n,next:null},mr===null){if(gs===null)throw Error(M(308));mr=e,gs.dependencies={lanes:0,firstContext:e}}else mr=mr.next=e;return n}var Bt=null;function uc(e){Bt===null?Bt=[e]:Bt.push(e)}function sg(e,n,t,r){var i=n.interleaved;return i===null?(t.next=t,uc(n)):(t.next=i.next,i.next=t),n.interleaved=t,Jn(e,r)}function Jn(e,n){e.lanes|=n;var t=e.alternate;for(t!==null&&(t.lanes|=n),t=e,e=e.return;e!==null;)e.childLanes|=n,t=e.alternate,t!==null&&(t.childLanes|=n),t=e,e=e.return;return t.tag===3?t.stateNode:null}var st=!1;function cc(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function ag(e,n){e=e.updateQueue,n.updateQueue===e&&(n.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function Zn(e,n){return{eventTime:e,lane:n,tag:0,payload:null,callback:null,next:null}}function gt(e,n,t){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,X&2){var i=r.pending;return i===null?n.next=n:(n.next=i.next,i.next=n),r.pending=n,Jn(e,t)}return i=r.interleaved,i===null?(n.next=n,uc(r)):(n.next=i.next,i.next=n),r.interleaved=n,Jn(e,t)}function Vo(e,n,t){if(n=n.updateQueue,n!==null&&(n=n.shared,(t&4194240)!==0)){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,Zu(e,t)}}function up(e,n){var t=e.updateQueue,r=e.alternate;if(r!==null&&(r=r.updateQueue,t===r)){var i=null,o=null;if(t=t.firstBaseUpdate,t!==null){do{var s={eventTime:t.eventTime,lane:t.lane,tag:t.tag,payload:t.payload,callback:t.callback,next:null};o===null?i=o=s:o=o.next=s,t=t.next}while(t!==null);o===null?i=o=n:o=o.next=n}else i=o=n;t={baseState:r.baseState,firstBaseUpdate:i,lastBaseUpdate:o,shared:r.shared,effects:r.effects},e.updateQueue=t;return}e=t.lastBaseUpdate,e===null?t.firstBaseUpdate=n:e.next=n,t.lastBaseUpdate=n}function ys(e,n,t,r){var i=e.updateQueue;st=!1;var o=i.firstBaseUpdate,s=i.lastBaseUpdate,a=i.shared.pending;if(a!==null){i.shared.pending=null;var l=a,u=l.next;l.next=null,s===null?o=u:s.next=u,s=l;var c=e.alternate;c!==null&&(c=c.updateQueue,a=c.lastBaseUpdate,a!==s&&(a===null?c.firstBaseUpdate=u:a.next=u,c.lastBaseUpdate=l))}if(o!==null){var d=i.baseState;s=0,c=u=l=null,a=o;do{var p=a.lane,f=a.eventTime;if((r&p)===p){c!==null&&(c=c.next={eventTime:f,lane:0,tag:a.tag,payload:a.payload,callback:a.callback,next:null});e:{var h=e,S=a;switch(p=n,f=t,S.tag){case 1:if(h=S.payload,typeof h=="function"){d=h.call(f,d,p);break e}d=h;break e;case 3:h.flags=h.flags&-65537|128;case 0:if(h=S.payload,p=typeof h=="function"?h.call(f,d,p):h,p==null)break e;d=fe({},d,p);break e;case 2:st=!0}}a.callback!==null&&a.lane!==0&&(e.flags|=64,p=i.effects,p===null?i.effects=[a]:p.push(a))}else f={eventTime:f,lane:p,tag:a.tag,payload:a.payload,callback:a.callback,next:null},c===null?(u=c=f,l=d):c=c.next=f,s|=p;if(a=a.next,a===null){if(a=i.shared.pending,a===null)break;p=a,a=p.next,p.next=null,i.lastBaseUpdate=p,i.shared.pending=null}}while(!0);if(c===null&&(l=d),i.baseState=l,i.firstBaseUpdate=u,i.lastBaseUpdate=c,n=i.shared.interleaved,n!==null){i=n;do s|=i.lane,i=i.next;while(i!==n)}else o===null&&(i.shared.lanes=0);$t|=s,e.lanes=s,e.memoizedState=d}}function cp(e,n,t){if(e=n.effects,n.effects=null,e!==null)for(n=0;n<e.length;n++){var r=e[n],i=r.callback;if(i!==null){if(r.callback=null,r=t,typeof i!="function")throw Error(M(191,i));i.call(r)}}}var Yi={},Vn=kt(Yi),Bi=kt(Yi),Vi=kt(Yi);function Vt(e){if(e===Yi)throw Error(M(174));return e}function dc(e,n){switch(oe(Vi,n),oe(Bi,e),oe(Vn,Yi),e=n.nodeType,e){case 9:case 11:n=(n=n.documentElement)?n.namespaceURI:Sl(null,"");break;default:e=e===8?n.parentNode:n,n=e.namespaceURI||null,e=e.tagName,n=Sl(n,e)}ue(Vn),oe(Vn,n)}function zr(){ue(Vn),ue(Bi),ue(Vi)}function lg(e){Vt(Vi.current);var n=Vt(Vn.current),t=Sl(n,e.type);n!==t&&(oe(Bi,e),oe(Vn,t))}function pc(e){Bi.current===e&&(ue(Vn),ue(Bi))}var de=kt(0);function Ss(e){for(var n=e;n!==null;){if(n.tag===13){var t=n.memoizedState;if(t!==null&&(t=t.dehydrated,t===null||t.data==="$?"||t.data==="$!"))return n}else if(n.tag===19&&n.memoizedProps.revealOrder!==void 0){if(n.flags&128)return n}else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return null;n=n.return}n.sibling.return=n.return,n=n.sibling}return null}var Ta=[];function fc(){for(var e=0;e<Ta.length;e++)Ta[e]._workInProgressVersionPrimary=null;Ta.length=0}var Oo=et.ReactCurrentDispatcher,xa=et.ReactCurrentBatchConfig,qt=0,pe=null,Ae=null,ke=null,vs=!1,hi=!1,Oi=0,xb=0;function ze(){throw Error(M(321))}function mc(e,n){if(n===null)return!1;for(var t=0;t<n.length&&t<e.length;t++)if(!xn(e[t],n[t]))return!1;return!0}function hc(e,n,t,r,i,o){if(qt=o,pe=n,n.memoizedState=null,n.updateQueue=null,n.lanes=0,Oo.current=e===null||e.memoizedState===null?zb:Rb,e=t(r,i),hi){o=0;do{if(hi=!1,Oi=0,25<=o)throw Error(M(301));o+=1,ke=Ae=null,n.updateQueue=null,Oo.current=Lb,e=t(r,i)}while(hi)}if(Oo.current=Cs,n=Ae!==null&&Ae.next!==null,qt=0,ke=Ae=pe=null,vs=!1,n)throw Error(M(300));return e}function gc(){var e=Oi!==0;return Oi=0,e}function Mn(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return ke===null?pe.memoizedState=ke=e:ke=ke.next=e,ke}function gn(){if(Ae===null){var e=pe.alternate;e=e!==null?e.memoizedState:null}else e=Ae.next;var n=ke===null?pe.memoizedState:ke.next;if(n!==null)ke=n,Ae=e;else{if(e===null)throw Error(M(310));Ae=e,e={memoizedState:Ae.memoizedState,baseState:Ae.baseState,baseQueue:Ae.baseQueue,queue:Ae.queue,next:null},ke===null?pe.memoizedState=ke=e:ke=ke.next=e}return ke}function _i(e,n){return typeof n=="function"?n(e):n}function Ia(e){var n=gn(),t=n.queue;if(t===null)throw Error(M(311));t.lastRenderedReducer=e;var r=Ae,i=r.baseQueue,o=t.pending;if(o!==null){if(i!==null){var s=i.next;i.next=o.next,o.next=s}r.baseQueue=i=o,t.pending=null}if(i!==null){o=i.next,r=r.baseState;var a=s=null,l=null,u=o;do{var c=u.lane;if((qt&c)===c)l!==null&&(l=l.next={lane:0,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null}),r=u.hasEagerState?u.eagerState:e(r,u.action);else{var d={lane:c,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null};l===null?(a=l=d,s=r):l=l.next=d,pe.lanes|=c,$t|=c}u=u.next}while(u!==null&&u!==o);l===null?s=r:l.next=a,xn(r,n.memoizedState)||(He=!0),n.memoizedState=r,n.baseState=s,n.baseQueue=l,t.lastRenderedState=r}if(e=t.interleaved,e!==null){i=e;do o=i.lane,pe.lanes|=o,$t|=o,i=i.next;while(i!==e)}else i===null&&(t.lanes=0);return[n.memoizedState,t.dispatch]}function Ea(e){var n=gn(),t=n.queue;if(t===null)throw Error(M(311));t.lastRenderedReducer=e;var r=t.dispatch,i=t.pending,o=n.memoizedState;if(i!==null){t.pending=null;var s=i=i.next;do o=e(o,s.action),s=s.next;while(s!==i);xn(o,n.memoizedState)||(He=!0),n.memoizedState=o,n.baseQueue===null&&(n.baseState=o),t.lastRenderedState=o}return[o,r]}function ug(){}function cg(e,n){var t=pe,r=gn(),i=n(),o=!xn(r.memoizedState,i);if(o&&(r.memoizedState=i,He=!0),r=r.queue,yc(fg.bind(null,t,r,e),[e]),r.getSnapshot!==n||o||ke!==null&&ke.memoizedState.tag&1){if(t.flags|=2048,Ui(9,pg.bind(null,t,r,i,n),void 0,null),De===null)throw Error(M(349));qt&30||dg(t,n,i)}return i}function dg(e,n,t){e.flags|=16384,e={getSnapshot:n,value:t},n=pe.updateQueue,n===null?(n={lastEffect:null,stores:null},pe.updateQueue=n,n.stores=[e]):(t=n.stores,t===null?n.stores=[e]:t.push(e))}function pg(e,n,t,r){n.value=t,n.getSnapshot=r,mg(n)&&hg(e)}function fg(e,n,t){return t(function(){mg(n)&&hg(e)})}function mg(e){var n=e.getSnapshot;e=e.value;try{var t=n();return!xn(e,t)}catch{return!0}}function hg(e){var n=Jn(e,1);n!==null&&Dn(n,e,1,-1)}function dp(e){var n=Mn();return typeof e=="function"&&(e=e()),n.memoizedState=n.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:_i,lastRenderedState:e},n.queue=e,e=e.dispatch=Mb.bind(null,pe,e),[n.memoizedState,e]}function Ui(e,n,t,r){return e={tag:e,create:n,destroy:t,deps:r,next:null},n=pe.updateQueue,n===null?(n={lastEffect:null,stores:null},pe.updateQueue=n,n.lastEffect=e.next=e):(t=n.lastEffect,t===null?n.lastEffect=e.next=e:(r=t.next,t.next=e,e.next=r,n.lastEffect=e)),e}function gg(){return gn().memoizedState}function _o(e,n,t,r){var i=Mn();pe.flags|=e,i.memoizedState=Ui(1|n,t,void 0,r===void 0?null:r)}function Hs(e,n,t,r){var i=gn();r=r===void 0?null:r;var o=void 0;if(Ae!==null){var s=Ae.memoizedState;if(o=s.destroy,r!==null&&mc(r,s.deps)){i.memoizedState=Ui(n,t,o,r);return}}pe.flags|=e,i.memoizedState=Ui(1|n,t,o,r)}function pp(e,n){return _o(8390656,8,e,n)}function yc(e,n){return Hs(2048,8,e,n)}function yg(e,n){return Hs(4,2,e,n)}function Sg(e,n){return Hs(4,4,e,n)}function vg(e,n){if(typeof n=="function")return e=e(),n(e),function(){n(null)};if(n!=null)return e=e(),n.current=e,function(){n.current=null}}function Cg(e,n,t){return t=t!=null?t.concat([e]):null,Hs(4,4,vg.bind(null,n,e),t)}function Sc(){}function bg(e,n){var t=gn();n=n===void 0?null:n;var r=t.memoizedState;return r!==null&&n!==null&&mc(n,r[1])?r[0]:(t.memoizedState=[e,n],e)}function Pg(e,n){var t=gn();n=n===void 0?null:n;var r=t.memoizedState;return r!==null&&n!==null&&mc(n,r[1])?r[0]:(e=e(),t.memoizedState=[e,n],e)}function Ag(e,n,t){return qt&21?(xn(t,n)||(t=xh(),pe.lanes|=t,$t|=t,e.baseState=!0),n):(e.baseState&&(e.baseState=!1,He=!0),e.memoizedState=t)}function Ib(e,n){var t=ee;ee=t!==0&&4>t?t:4,e(!0);var r=xa.transition;xa.transition={};try{e(!1),n()}finally{ee=t,xa.transition=r}}function wg(){return gn().memoizedState}function Eb(e,n,t){var r=St(e);if(t={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null},kg(e))Dg(n,t);else if(t=sg(e,n,t,r),t!==null){var i=_e();Dn(t,e,r,i),Tg(t,n,r)}}function Mb(e,n,t){var r=St(e),i={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null};if(kg(e))Dg(n,i);else{var o=e.alternate;if(e.lanes===0&&(o===null||o.lanes===0)&&(o=n.lastRenderedReducer,o!==null))try{var s=n.lastRenderedState,a=o(s,t);if(i.hasEagerState=!0,i.eagerState=a,xn(a,s)){var l=n.interleaved;l===null?(i.next=i,uc(n)):(i.next=l.next,l.next=i),n.interleaved=i;return}}catch{}finally{}t=sg(e,n,i,r),t!==null&&(i=_e(),Dn(t,e,r,i),Tg(t,n,r))}}function kg(e){var n=e.alternate;return e===pe||n!==null&&n===pe}function Dg(e,n){hi=vs=!0;var t=e.pending;t===null?n.next=n:(n.next=t.next,t.next=n),e.pending=n}function Tg(e,n,t){if(t&4194240){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,Zu(e,t)}}var Cs={readContext:hn,useCallback:ze,useContext:ze,useEffect:ze,useImperativeHandle:ze,useInsertionEffect:ze,useLayoutEffect:ze,useMemo:ze,useReducer:ze,useRef:ze,useState:ze,useDebugValue:ze,useDeferredValue:ze,useTransition:ze,useMutableSource:ze,useSyncExternalStore:ze,useId:ze,unstable_isNewReconciler:!1},zb={readContext:hn,useCallback:function(e,n){return Mn().memoizedState=[e,n===void 0?null:n],e},useContext:hn,useEffect:pp,useImperativeHandle:function(e,n,t){return t=t!=null?t.concat([e]):null,_o(4194308,4,vg.bind(null,n,e),t)},useLayoutEffect:function(e,n){return _o(4194308,4,e,n)},useInsertionEffect:function(e,n){return _o(4,2,e,n)},useMemo:function(e,n){var t=Mn();return n=n===void 0?null:n,e=e(),t.memoizedState=[e,n],e},useReducer:function(e,n,t){var r=Mn();return n=t!==void 0?t(n):n,r.memoizedState=r.baseState=n,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:n},r.queue=e,e=e.dispatch=Eb.bind(null,pe,e),[r.memoizedState,e]},useRef:function(e){var n=Mn();return e={current:e},n.memoizedState=e},useState:dp,useDebugValue:Sc,useDeferredValue:function(e){return Mn().memoizedState=e},useTransition:function(){var e=dp(!1),n=e[0];return e=Ib.bind(null,e[1]),Mn().memoizedState=e,[n,e]},useMutableSource:function(){},useSyncExternalStore:function(e,n,t){var r=pe,i=Mn();if(ce){if(t===void 0)throw Error(M(407));t=t()}else{if(t=n(),De===null)throw Error(M(349));qt&30||dg(r,n,t)}i.memoizedState=t;var o={value:t,getSnapshot:n};return i.queue=o,pp(fg.bind(null,r,o,e),[e]),r.flags|=2048,Ui(9,pg.bind(null,r,o,t,n),void 0,null),t},useId:function(){var e=Mn(),n=De.identifierPrefix;if(ce){var t=$n,r=qn;t=(r&~(1<<32-kn(r)-1)).toString(32)+t,n=":"+n+"R"+t,t=Oi++,0<t&&(n+="H"+t.toString(32)),n+=":"}else t=xb++,n=":"+n+"r"+t.toString(32)+":";return e.memoizedState=n},unstable_isNewReconciler:!1},Rb={readContext:hn,useCallback:bg,useContext:hn,useEffect:yc,useImperativeHandle:Cg,useInsertionEffect:yg,useLayoutEffect:Sg,useMemo:Pg,useReducer:Ia,useRef:gg,useState:function(){return Ia(_i)},useDebugValue:Sc,useDeferredValue:function(e){var n=gn();return Ag(n,Ae.memoizedState,e)},useTransition:function(){var e=Ia(_i)[0],n=gn().memoizedState;return[e,n]},useMutableSource:ug,useSyncExternalStore:cg,useId:wg,unstable_isNewReconciler:!1},Lb={readContext:hn,useCallback:bg,useContext:hn,useEffect:yc,useImperativeHandle:Cg,useInsertionEffect:yg,useLayoutEffect:Sg,useMemo:Pg,useReducer:Ea,useRef:gg,useState:function(){return Ea(_i)},useDebugValue:Sc,useDeferredValue:function(e){var n=gn();return Ae===null?n.memoizedState=e:Ag(n,Ae.memoizedState,e)},useTransition:function(){var e=Ea(_i)[0],n=gn().memoizedState;return[e,n]},useMutableSource:ug,useSyncExternalStore:cg,useId:wg,unstable_isNewReconciler:!1};function Pn(e,n){if(e&&e.defaultProps){n=fe({},n),e=e.defaultProps;for(var t in e)n[t]===void 0&&(n[t]=e[t]);return n}return n}function Ol(e,n,t,r){n=e.memoizedState,t=t(r,n),t=t==null?n:fe({},n,t),e.memoizedState=t,e.lanes===0&&(e.updateQueue.baseState=t)}var Ks={isMounted:function(e){return(e=e._reactInternals)?Qt(e)===e:!1},enqueueSetState:function(e,n,t){e=e._reactInternals;var r=_e(),i=St(e),o=Zn(r,i);o.payload=n,t!=null&&(o.callback=t),n=gt(e,o,i),n!==null&&(Dn(n,e,i,r),Vo(n,e,i))},enqueueReplaceState:function(e,n,t){e=e._reactInternals;var r=_e(),i=St(e),o=Zn(r,i);o.tag=1,o.payload=n,t!=null&&(o.callback=t),n=gt(e,o,i),n!==null&&(Dn(n,e,i,r),Vo(n,e,i))},enqueueForceUpdate:function(e,n){e=e._reactInternals;var t=_e(),r=St(e),i=Zn(t,r);i.tag=2,n!=null&&(i.callback=n),n=gt(e,i,r),n!==null&&(Dn(n,e,r,t),Vo(n,e,r))}};function fp(e,n,t,r,i,o,s){return e=e.stateNode,typeof e.shouldComponentUpdate=="function"?e.shouldComponentUpdate(r,o,s):n.prototype&&n.prototype.isPureReactComponent?!Ri(t,r)||!Ri(i,o):!0}function xg(e,n,t){var r=!1,i=bt,o=n.contextType;return typeof o=="object"&&o!==null?o=hn(o):(i=qe(n)?Ht:Ne.current,r=n.contextTypes,o=(r=r!=null)?Ir(e,i):bt),n=new n(t,o),e.memoizedState=n.state!==null&&n.state!==void 0?n.state:null,n.updater=Ks,e.stateNode=n,n._reactInternals=e,r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=i,e.__reactInternalMemoizedMaskedChildContext=o),n}function mp(e,n,t,r){e=n.state,typeof n.componentWillReceiveProps=="function"&&n.componentWillReceiveProps(t,r),typeof n.UNSAFE_componentWillReceiveProps=="function"&&n.UNSAFE_componentWillReceiveProps(t,r),n.state!==e&&Ks.enqueueReplaceState(n,n.state,null)}function _l(e,n,t,r){var i=e.stateNode;i.props=t,i.state=e.memoizedState,i.refs={},cc(e);var o=n.contextType;typeof o=="object"&&o!==null?i.context=hn(o):(o=qe(n)?Ht:Ne.current,i.context=Ir(e,o)),i.state=e.memoizedState,o=n.getDerivedStateFromProps,typeof o=="function"&&(Ol(e,n,o,t),i.state=e.memoizedState),typeof n.getDerivedStateFromProps=="function"||typeof i.getSnapshotBeforeUpdate=="function"||typeof i.UNSAFE_componentWillMount!="function"&&typeof i.componentWillMount!="function"||(n=i.state,typeof i.componentWillMount=="function"&&i.componentWillMount(),typeof i.UNSAFE_componentWillMount=="function"&&i.UNSAFE_componentWillMount(),n!==i.state&&Ks.enqueueReplaceState(i,i.state,null),ys(e,t,i,r),i.state=e.memoizedState),typeof i.componentDidMount=="function"&&(e.flags|=4194308)}function Rr(e,n){try{var t="",r=n;do t+=lC(r),r=r.return;while(r);var i=t}catch(o){i=`
Error generating stack: `+o.message+`
`+o.stack}return{value:e,source:n,stack:i,digest:null}}function Ma(e,n,t){return{value:e,source:null,stack:t??null,digest:n??null}}function Ul(e,n){try{console.error(n.value)}catch(t){setTimeout(function(){throw t})}}var Nb=typeof WeakMap=="function"?WeakMap:Map;function Ig(e,n,t){t=Zn(-1,t),t.tag=3,t.payload={element:null};var r=n.value;return t.callback=function(){Ps||(Ps=!0,Ql=r),Ul(e,n)},t}function Eg(e,n,t){t=Zn(-1,t),t.tag=3;var r=e.type.getDerivedStateFromError;if(typeof r=="function"){var i=n.value;t.payload=function(){return r(i)},t.callback=function(){Ul(e,n)}}var o=e.stateNode;return o!==null&&typeof o.componentDidCatch=="function"&&(t.callback=function(){Ul(e,n),typeof r!="function"&&(yt===null?yt=new Set([this]):yt.add(this));var s=n.stack;this.componentDidCatch(n.value,{componentStack:s!==null?s:""})}),t}function hp(e,n,t){var r=e.pingCache;if(r===null){r=e.pingCache=new Nb;var i=new Set;r.set(n,i)}else i=r.get(n),i===void 0&&(i=new Set,r.set(n,i));i.has(t)||(i.add(t),e=Zb.bind(null,e,n,t),n.then(e,e))}function gp(e){do{var n;if((n=e.tag===13)&&(n=e.memoizedState,n=n!==null?n.dehydrated!==null:!0),n)return e;e=e.return}while(e!==null);return null}function yp(e,n,t,r,i){return e.mode&1?(e.flags|=65536,e.lanes=i,e):(e===n?e.flags|=65536:(e.flags|=128,t.flags|=131072,t.flags&=-52805,t.tag===1&&(t.alternate===null?t.tag=17:(n=Zn(-1,1),n.tag=2,gt(t,n,1))),t.lanes|=1),e)}var Gb=et.ReactCurrentOwner,He=!1;function Be(e,n,t,r){n.child=e===null?og(n,null,t,r):Mr(n,e.child,t,r)}function Sp(e,n,t,r,i){t=t.render;var o=n.ref;return wr(n,i),r=hc(e,n,t,r,o,i),t=gc(),e!==null&&!He?(n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~i,Yn(e,n,i)):(ce&&t&&rc(n),n.flags|=1,Be(e,n,r,i),n.child)}function vp(e,n,t,r,i){if(e===null){var o=t.type;return typeof o=="function"&&!Dc(o)&&o.defaultProps===void 0&&t.compare===null&&t.defaultProps===void 0?(n.tag=15,n.type=o,Mg(e,n,o,r,i)):(e=Wo(t.type,null,r,n,n.mode,i),e.ref=n.ref,e.return=n,n.child=e)}if(o=e.child,!(e.lanes&i)){var s=o.memoizedProps;if(t=t.compare,t=t!==null?t:Ri,t(s,r)&&e.ref===n.ref)return Yn(e,n,i)}return n.flags|=1,e=vt(o,r),e.ref=n.ref,e.return=n,n.child=e}function Mg(e,n,t,r,i){if(e!==null){var o=e.memoizedProps;if(Ri(o,r)&&e.ref===n.ref)if(He=!1,n.pendingProps=r=o,(e.lanes&i)!==0)e.flags&131072&&(He=!0);else return n.lanes=e.lanes,Yn(e,n,i)}return Fl(e,n,t,r,i)}function zg(e,n,t){var r=n.pendingProps,i=r.children,o=e!==null?e.memoizedState:null;if(r.mode==="hidden")if(!(n.mode&1))n.memoizedState={baseLanes:0,cachePool:null,transitions:null},oe(gr,Ye),Ye|=t;else{if(!(t&1073741824))return e=o!==null?o.baseLanes|t:t,n.lanes=n.childLanes=1073741824,n.memoizedState={baseLanes:e,cachePool:null,transitions:null},n.updateQueue=null,oe(gr,Ye),Ye|=e,null;n.memoizedState={baseLanes:0,cachePool:null,transitions:null},r=o!==null?o.baseLanes:t,oe(gr,Ye),Ye|=r}else o!==null?(r=o.baseLanes|t,n.memoizedState=null):r=t,oe(gr,Ye),Ye|=r;return Be(e,n,i,t),n.child}function Rg(e,n){var t=n.ref;(e===null&&t!==null||e!==null&&e.ref!==t)&&(n.flags|=512,n.flags|=2097152)}function Fl(e,n,t,r,i){var o=qe(t)?Ht:Ne.current;return o=Ir(n,o),wr(n,i),t=hc(e,n,t,r,o,i),r=gc(),e!==null&&!He?(n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~i,Yn(e,n,i)):(ce&&r&&rc(n),n.flags|=1,Be(e,n,t,i),n.child)}function Cp(e,n,t,r,i){if(qe(t)){var o=!0;ps(n)}else o=!1;if(wr(n,i),n.stateNode===null)Uo(e,n),xg(n,t,r),_l(n,t,r,i),r=!0;else if(e===null){var s=n.stateNode,a=n.memoizedProps;s.props=a;var l=s.context,u=t.contextType;typeof u=="object"&&u!==null?u=hn(u):(u=qe(t)?Ht:Ne.current,u=Ir(n,u));var c=t.getDerivedStateFromProps,d=typeof c=="function"||typeof s.getSnapshotBeforeUpdate=="function";d||typeof s.UNSAFE_componentWillReceiveProps!="function"&&typeof s.componentWillReceiveProps!="function"||(a!==r||l!==u)&&mp(n,s,r,u),st=!1;var p=n.memoizedState;s.state=p,ys(n,r,s,i),l=n.memoizedState,a!==r||p!==l||Ke.current||st?(typeof c=="function"&&(Ol(n,t,c,r),l=n.memoizedState),(a=st||fp(n,t,a,r,p,l,u))?(d||typeof s.UNSAFE_componentWillMount!="function"&&typeof s.componentWillMount!="function"||(typeof s.componentWillMount=="function"&&s.componentWillMount(),typeof s.UNSAFE_componentWillMount=="function"&&s.UNSAFE_componentWillMount()),typeof s.componentDidMount=="function"&&(n.flags|=4194308)):(typeof s.componentDidMount=="function"&&(n.flags|=4194308),n.memoizedProps=r,n.memoizedState=l),s.props=r,s.state=l,s.context=u,r=a):(typeof s.componentDidMount=="function"&&(n.flags|=4194308),r=!1)}else{s=n.stateNode,ag(e,n),a=n.memoizedProps,u=n.type===n.elementType?a:Pn(n.type,a),s.props=u,d=n.pendingProps,p=s.context,l=t.contextType,typeof l=="object"&&l!==null?l=hn(l):(l=qe(t)?Ht:Ne.current,l=Ir(n,l));var f=t.getDerivedStateFromProps;(c=typeof f=="function"||typeof s.getSnapshotBeforeUpdate=="function")||typeof s.UNSAFE_componentWillReceiveProps!="function"&&typeof s.componentWillReceiveProps!="function"||(a!==d||p!==l)&&mp(n,s,r,l),st=!1,p=n.memoizedState,s.state=p,ys(n,r,s,i);var h=n.memoizedState;a!==d||p!==h||Ke.current||st?(typeof f=="function"&&(Ol(n,t,f,r),h=n.memoizedState),(u=st||fp(n,t,u,r,p,h,l)||!1)?(c||typeof s.UNSAFE_componentWillUpdate!="function"&&typeof s.componentWillUpdate!="function"||(typeof s.componentWillUpdate=="function"&&s.componentWillUpdate(r,h,l),typeof s.UNSAFE_componentWillUpdate=="function"&&s.UNSAFE_componentWillUpdate(r,h,l)),typeof s.componentDidUpdate=="function"&&(n.flags|=4),typeof s.getSnapshotBeforeUpdate=="function"&&(n.flags|=1024)):(typeof s.componentDidUpdate!="function"||a===e.memoizedProps&&p===e.memoizedState||(n.flags|=4),typeof s.getSnapshotBeforeUpdate!="function"||a===e.memoizedProps&&p===e.memoizedState||(n.flags|=1024),n.memoizedProps=r,n.memoizedState=h),s.props=r,s.state=h,s.context=l,r=u):(typeof s.componentDidUpdate!="function"||a===e.memoizedProps&&p===e.memoizedState||(n.flags|=4),typeof s.getSnapshotBeforeUpdate!="function"||a===e.memoizedProps&&p===e.memoizedState||(n.flags|=1024),r=!1)}return jl(e,n,t,r,o,i)}function jl(e,n,t,r,i,o){Rg(e,n);var s=(n.flags&128)!==0;if(!r&&!s)return i&&op(n,t,!1),Yn(e,n,o);r=n.stateNode,Gb.current=n;var a=s&&typeof t.getDerivedStateFromError!="function"?null:r.render();return n.flags|=1,e!==null&&s?(n.child=Mr(n,e.child,null,o),n.child=Mr(n,null,a,o)):Be(e,n,a,o),n.memoizedState=r.state,i&&op(n,t,!0),n.child}function Lg(e){var n=e.stateNode;n.pendingContext?ip(e,n.pendingContext,n.pendingContext!==n.context):n.context&&ip(e,n.context,!1),dc(e,n.containerInfo)}function bp(e,n,t,r,i){return Er(),oc(i),n.flags|=256,Be(e,n,t,r),n.child}var Wl={dehydrated:null,treeContext:null,retryLane:0};function Hl(e){return{baseLanes:e,cachePool:null,transitions:null}}function Ng(e,n,t){var r=n.pendingProps,i=de.current,o=!1,s=(n.flags&128)!==0,a;if((a=s)||(a=e!==null&&e.memoizedState===null?!1:(i&2)!==0),a?(o=!0,n.flags&=-129):(e===null||e.memoizedState!==null)&&(i|=1),oe(de,i&1),e===null)return Bl(n),e=n.memoizedState,e!==null&&(e=e.dehydrated,e!==null)?(n.mode&1?e.data==="$!"?n.lanes=8:n.lanes=1073741824:n.lanes=1,null):(s=r.children,e=r.fallback,o?(r=n.mode,o=n.child,s={mode:"hidden",children:s},!(r&1)&&o!==null?(o.childLanes=0,o.pendingProps=s):o=Zs(s,r,0,null),e=Ft(e,r,t,null),o.return=n,e.return=n,o.sibling=e,n.child=o,n.child.memoizedState=Hl(t),n.memoizedState=Wl,e):vc(n,s));if(i=e.memoizedState,i!==null&&(a=i.dehydrated,a!==null))return Bb(e,n,s,r,a,i,t);if(o){o=r.fallback,s=n.mode,i=e.child,a=i.sibling;var l={mode:"hidden",children:r.children};return!(s&1)&&n.child!==i?(r=n.child,r.childLanes=0,r.pendingProps=l,n.deletions=null):(r=vt(i,l),r.subtreeFlags=i.subtreeFlags&14680064),a!==null?o=vt(a,o):(o=Ft(o,s,t,null),o.flags|=2),o.return=n,r.return=n,r.sibling=o,n.child=r,r=o,o=n.child,s=e.child.memoizedState,s=s===null?Hl(t):{baseLanes:s.baseLanes|t,cachePool:null,transitions:s.transitions},o.memoizedState=s,o.childLanes=e.childLanes&~t,n.memoizedState=Wl,r}return o=e.child,e=o.sibling,r=vt(o,{mode:"visible",children:r.children}),!(n.mode&1)&&(r.lanes=t),r.return=n,r.sibling=null,e!==null&&(t=n.deletions,t===null?(n.deletions=[e],n.flags|=16):t.push(e)),n.child=r,n.memoizedState=null,r}function vc(e,n){return n=Zs({mode:"visible",children:n},e.mode,0,null),n.return=e,e.child=n}function bo(e,n,t,r){return r!==null&&oc(r),Mr(n,e.child,null,t),e=vc(n,n.pendingProps.children),e.flags|=2,n.memoizedState=null,e}function Bb(e,n,t,r,i,o,s){if(t)return n.flags&256?(n.flags&=-257,r=Ma(Error(M(422))),bo(e,n,s,r)):n.memoizedState!==null?(n.child=e.child,n.flags|=128,null):(o=r.fallback,i=n.mode,r=Zs({mode:"visible",children:r.children},i,0,null),o=Ft(o,i,s,null),o.flags|=2,r.return=n,o.return=n,r.sibling=o,n.child=r,n.mode&1&&Mr(n,e.child,null,s),n.child.memoizedState=Hl(s),n.memoizedState=Wl,o);if(!(n.mode&1))return bo(e,n,s,null);if(i.data==="$!"){if(r=i.nextSibling&&i.nextSibling.dataset,r)var a=r.dgst;return r=a,o=Error(M(419)),r=Ma(o,r,void 0),bo(e,n,s,r)}if(a=(s&e.childLanes)!==0,He||a){if(r=De,r!==null){switch(s&-s){case 4:i=2;break;case 16:i=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:i=32;break;case 536870912:i=268435456;break;default:i=0}i=i&(r.suspendedLanes|s)?0:i,i!==0&&i!==o.retryLane&&(o.retryLane=i,Jn(e,i),Dn(r,e,i,-1))}return kc(),r=Ma(Error(M(421))),bo(e,n,s,r)}return i.data==="$?"?(n.flags|=128,n.child=e.child,n=Xb.bind(null,e),i._reactRetry=n,null):(e=o.treeContext,en=ht(i.nextSibling),tn=n,ce=!0,wn=null,e!==null&&(ln[un++]=qn,ln[un++]=$n,ln[un++]=Kt,qn=e.id,$n=e.overflow,Kt=n),n=vc(n,r.children),n.flags|=4096,n)}function Pp(e,n,t){e.lanes|=n;var r=e.alternate;r!==null&&(r.lanes|=n),Vl(e.return,n,t)}function za(e,n,t,r,i){var o=e.memoizedState;o===null?e.memoizedState={isBackwards:n,rendering:null,renderingStartTime:0,last:r,tail:t,tailMode:i}:(o.isBackwards=n,o.rendering=null,o.renderingStartTime=0,o.last=r,o.tail=t,o.tailMode=i)}function Gg(e,n,t){var r=n.pendingProps,i=r.revealOrder,o=r.tail;if(Be(e,n,r.children,t),r=de.current,r&2)r=r&1|2,n.flags|=128;else{if(e!==null&&e.flags&128)e:for(e=n.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&Pp(e,t,n);else if(e.tag===19)Pp(e,t,n);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===n)break e;for(;e.sibling===null;){if(e.return===null||e.return===n)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}r&=1}if(oe(de,r),!(n.mode&1))n.memoizedState=null;else switch(i){case"forwards":for(t=n.child,i=null;t!==null;)e=t.alternate,e!==null&&Ss(e)===null&&(i=t),t=t.sibling;t=i,t===null?(i=n.child,n.child=null):(i=t.sibling,t.sibling=null),za(n,!1,i,t,o);break;case"backwards":for(t=null,i=n.child,n.child=null;i!==null;){if(e=i.alternate,e!==null&&Ss(e)===null){n.child=i;break}e=i.sibling,i.sibling=t,t=i,i=e}za(n,!0,t,null,o);break;case"together":za(n,!1,null,null,void 0);break;default:n.memoizedState=null}return n.child}function Uo(e,n){!(n.mode&1)&&e!==null&&(e.alternate=null,n.alternate=null,n.flags|=2)}function Yn(e,n,t){if(e!==null&&(n.dependencies=e.dependencies),$t|=n.lanes,!(t&n.childLanes))return null;if(e!==null&&n.child!==e.child)throw Error(M(153));if(n.child!==null){for(e=n.child,t=vt(e,e.pendingProps),n.child=t,t.return=n;e.sibling!==null;)e=e.sibling,t=t.sibling=vt(e,e.pendingProps),t.return=n;t.sibling=null}return n.child}function Vb(e,n,t){switch(n.tag){case 3:Lg(n),Er();break;case 5:lg(n);break;case 1:qe(n.type)&&ps(n);break;case 4:dc(n,n.stateNode.containerInfo);break;case 10:var r=n.type._context,i=n.memoizedProps.value;oe(hs,r._currentValue),r._currentValue=i;break;case 13:if(r=n.memoizedState,r!==null)return r.dehydrated!==null?(oe(de,de.current&1),n.flags|=128,null):t&n.child.childLanes?Ng(e,n,t):(oe(de,de.current&1),e=Yn(e,n,t),e!==null?e.sibling:null);oe(de,de.current&1);break;case 19:if(r=(t&n.childLanes)!==0,e.flags&128){if(r)return Gg(e,n,t);n.flags|=128}if(i=n.memoizedState,i!==null&&(i.rendering=null,i.tail=null,i.lastEffect=null),oe(de,de.current),r)break;return null;case 22:case 23:return n.lanes=0,zg(e,n,t)}return Yn(e,n,t)}var Bg,Kl,Vg,Og;Bg=function(e,n){for(var t=n.child;t!==null;){if(t.tag===5||t.tag===6)e.appendChild(t.stateNode);else if(t.tag!==4&&t.child!==null){t.child.return=t,t=t.child;continue}if(t===n)break;for(;t.sibling===null;){if(t.return===null||t.return===n)return;t=t.return}t.sibling.return=t.return,t=t.sibling}};Kl=function(){};Vg=function(e,n,t,r){var i=e.memoizedProps;if(i!==r){e=n.stateNode,Vt(Vn.current);var o=null;switch(t){case"input":i=ml(e,i),r=ml(e,r),o=[];break;case"select":i=fe({},i,{value:void 0}),r=fe({},r,{value:void 0}),o=[];break;case"textarea":i=yl(e,i),r=yl(e,r),o=[];break;default:typeof i.onClick!="function"&&typeof r.onClick=="function"&&(e.onclick=cs)}vl(t,r);var s;t=null;for(u in i)if(!r.hasOwnProperty(u)&&i.hasOwnProperty(u)&&i[u]!=null)if(u==="style"){var a=i[u];for(s in a)a.hasOwnProperty(s)&&(t||(t={}),t[s]="")}else u!=="dangerouslySetInnerHTML"&&u!=="children"&&u!=="suppressContentEditableWarning"&&u!=="suppressHydrationWarning"&&u!=="autoFocus"&&(Di.hasOwnProperty(u)?o||(o=[]):(o=o||[]).push(u,null));for(u in r){var l=r[u];if(a=i!=null?i[u]:void 0,r.hasOwnProperty(u)&&l!==a&&(l!=null||a!=null))if(u==="style")if(a){for(s in a)!a.hasOwnProperty(s)||l&&l.hasOwnProperty(s)||(t||(t={}),t[s]="");for(s in l)l.hasOwnProperty(s)&&a[s]!==l[s]&&(t||(t={}),t[s]=l[s])}else t||(o||(o=[]),o.push(u,t)),t=l;else u==="dangerouslySetInnerHTML"?(l=l?l.__html:void 0,a=a?a.__html:void 0,l!=null&&a!==l&&(o=o||[]).push(u,l)):u==="children"?typeof l!="string"&&typeof l!="number"||(o=o||[]).push(u,""+l):u!=="suppressContentEditableWarning"&&u!=="suppressHydrationWarning"&&(Di.hasOwnProperty(u)?(l!=null&&u==="onScroll"&&le("scroll",e),o||a===l||(o=[])):(o=o||[]).push(u,l))}t&&(o=o||[]).push("style",t);var u=o;(n.updateQueue=u)&&(n.flags|=4)}};Og=function(e,n,t,r){t!==r&&(n.flags|=4)};function Yr(e,n){if(!ce)switch(e.tailMode){case"hidden":n=e.tail;for(var t=null;n!==null;)n.alternate!==null&&(t=n),n=n.sibling;t===null?e.tail=null:t.sibling=null;break;case"collapsed":t=e.tail;for(var r=null;t!==null;)t.alternate!==null&&(r=t),t=t.sibling;r===null?n||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null}}function Re(e){var n=e.alternate!==null&&e.alternate.child===e.child,t=0,r=0;if(n)for(var i=e.child;i!==null;)t|=i.lanes|i.childLanes,r|=i.subtreeFlags&14680064,r|=i.flags&14680064,i.return=e,i=i.sibling;else for(i=e.child;i!==null;)t|=i.lanes|i.childLanes,r|=i.subtreeFlags,r|=i.flags,i.return=e,i=i.sibling;return e.subtreeFlags|=r,e.childLanes=t,n}function Ob(e,n,t){var r=n.pendingProps;switch(ic(n),n.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return Re(n),null;case 1:return qe(n.type)&&ds(),Re(n),null;case 3:return r=n.stateNode,zr(),ue(Ke),ue(Ne),fc(),r.pendingContext&&(r.context=r.pendingContext,r.pendingContext=null),(e===null||e.child===null)&&(vo(n)?n.flags|=4:e===null||e.memoizedState.isDehydrated&&!(n.flags&256)||(n.flags|=1024,wn!==null&&(eu(wn),wn=null))),Kl(e,n),Re(n),null;case 5:pc(n);var i=Vt(Vi.current);if(t=n.type,e!==null&&n.stateNode!=null)Vg(e,n,t,r,i),e.ref!==n.ref&&(n.flags|=512,n.flags|=2097152);else{if(!r){if(n.stateNode===null)throw Error(M(166));return Re(n),null}if(e=Vt(Vn.current),vo(n)){r=n.stateNode,t=n.type;var o=n.memoizedProps;switch(r[Nn]=n,r[Gi]=o,e=(n.mode&1)!==0,t){case"dialog":le("cancel",r),le("close",r);break;case"iframe":case"object":case"embed":le("load",r);break;case"video":case"audio":for(i=0;i<li.length;i++)le(li[i],r);break;case"source":le("error",r);break;case"img":case"image":case"link":le("error",r),le("load",r);break;case"details":le("toggle",r);break;case"input":Md(r,o),le("invalid",r);break;case"select":r._wrapperState={wasMultiple:!!o.multiple},le("invalid",r);break;case"textarea":Rd(r,o),le("invalid",r)}vl(t,o),i=null;for(var s in o)if(o.hasOwnProperty(s)){var a=o[s];s==="children"?typeof a=="string"?r.textContent!==a&&(o.suppressHydrationWarning!==!0&&So(r.textContent,a,e),i=["children",a]):typeof a=="number"&&r.textContent!==""+a&&(o.suppressHydrationWarning!==!0&&So(r.textContent,a,e),i=["children",""+a]):Di.hasOwnProperty(s)&&a!=null&&s==="onScroll"&&le("scroll",r)}switch(t){case"input":uo(r),zd(r,o,!0);break;case"textarea":uo(r),Ld(r);break;case"select":case"option":break;default:typeof o.onClick=="function"&&(r.onclick=cs)}r=i,n.updateQueue=r,r!==null&&(n.flags|=4)}else{s=i.nodeType===9?i:i.ownerDocument,e==="http://www.w3.org/1999/xhtml"&&(e=fh(t)),e==="http://www.w3.org/1999/xhtml"?t==="script"?(e=s.createElement("div"),e.innerHTML="<script><\/script>",e=e.removeChild(e.firstChild)):typeof r.is=="string"?e=s.createElement(t,{is:r.is}):(e=s.createElement(t),t==="select"&&(s=e,r.multiple?s.multiple=!0:r.size&&(s.size=r.size))):e=s.createElementNS(e,t),e[Nn]=n,e[Gi]=r,Bg(e,n,!1,!1),n.stateNode=e;e:{switch(s=Cl(t,r),t){case"dialog":le("cancel",e),le("close",e),i=r;break;case"iframe":case"object":case"embed":le("load",e),i=r;break;case"video":case"audio":for(i=0;i<li.length;i++)le(li[i],e);i=r;break;case"source":le("error",e),i=r;break;case"img":case"image":case"link":le("error",e),le("load",e),i=r;break;case"details":le("toggle",e),i=r;break;case"input":Md(e,r),i=ml(e,r),le("invalid",e);break;case"option":i=r;break;case"select":e._wrapperState={wasMultiple:!!r.multiple},i=fe({},r,{value:void 0}),le("invalid",e);break;case"textarea":Rd(e,r),i=yl(e,r),le("invalid",e);break;default:i=r}vl(t,i),a=i;for(o in a)if(a.hasOwnProperty(o)){var l=a[o];o==="style"?gh(e,l):o==="dangerouslySetInnerHTML"?(l=l?l.__html:void 0,l!=null&&mh(e,l)):o==="children"?typeof l=="string"?(t!=="textarea"||l!=="")&&Ti(e,l):typeof l=="number"&&Ti(e,""+l):o!=="suppressContentEditableWarning"&&o!=="suppressHydrationWarning"&&o!=="autoFocus"&&(Di.hasOwnProperty(o)?l!=null&&o==="onScroll"&&le("scroll",e):l!=null&&ju(e,o,l,s))}switch(t){case"input":uo(e),zd(e,r,!1);break;case"textarea":uo(e),Ld(e);break;case"option":r.value!=null&&e.setAttribute("value",""+Ct(r.value));break;case"select":e.multiple=!!r.multiple,o=r.value,o!=null?Cr(e,!!r.multiple,o,!1):r.defaultValue!=null&&Cr(e,!!r.multiple,r.defaultValue,!0);break;default:typeof i.onClick=="function"&&(e.onclick=cs)}switch(t){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break e;case"img":r=!0;break e;default:r=!1}}r&&(n.flags|=4)}n.ref!==null&&(n.flags|=512,n.flags|=2097152)}return Re(n),null;case 6:if(e&&n.stateNode!=null)Og(e,n,e.memoizedProps,r);else{if(typeof r!="string"&&n.stateNode===null)throw Error(M(166));if(t=Vt(Vi.current),Vt(Vn.current),vo(n)){if(r=n.stateNode,t=n.memoizedProps,r[Nn]=n,(o=r.nodeValue!==t)&&(e=tn,e!==null))switch(e.tag){case 3:So(r.nodeValue,t,(e.mode&1)!==0);break;case 5:e.memoizedProps.suppressHydrationWarning!==!0&&So(r.nodeValue,t,(e.mode&1)!==0)}o&&(n.flags|=4)}else r=(t.nodeType===9?t:t.ownerDocument).createTextNode(r),r[Nn]=n,n.stateNode=r}return Re(n),null;case 13:if(ue(de),r=n.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(ce&&en!==null&&n.mode&1&&!(n.flags&128))rg(),Er(),n.flags|=98560,o=!1;else if(o=vo(n),r!==null&&r.dehydrated!==null){if(e===null){if(!o)throw Error(M(318));if(o=n.memoizedState,o=o!==null?o.dehydrated:null,!o)throw Error(M(317));o[Nn]=n}else Er(),!(n.flags&128)&&(n.memoizedState=null),n.flags|=4;Re(n),o=!1}else wn!==null&&(eu(wn),wn=null),o=!0;if(!o)return n.flags&65536?n:null}return n.flags&128?(n.lanes=t,n):(r=r!==null,r!==(e!==null&&e.memoizedState!==null)&&r&&(n.child.flags|=8192,n.mode&1&&(e===null||de.current&1?we===0&&(we=3):kc())),n.updateQueue!==null&&(n.flags|=4),Re(n),null);case 4:return zr(),Kl(e,n),e===null&&Li(n.stateNode.containerInfo),Re(n),null;case 10:return lc(n.type._context),Re(n),null;case 17:return qe(n.type)&&ds(),Re(n),null;case 19:if(ue(de),o=n.memoizedState,o===null)return Re(n),null;if(r=(n.flags&128)!==0,s=o.rendering,s===null)if(r)Yr(o,!1);else{if(we!==0||e!==null&&e.flags&128)for(e=n.child;e!==null;){if(s=Ss(e),s!==null){for(n.flags|=128,Yr(o,!1),r=s.updateQueue,r!==null&&(n.updateQueue=r,n.flags|=4),n.subtreeFlags=0,r=t,t=n.child;t!==null;)o=t,e=r,o.flags&=14680066,s=o.alternate,s===null?(o.childLanes=0,o.lanes=e,o.child=null,o.subtreeFlags=0,o.memoizedProps=null,o.memoizedState=null,o.updateQueue=null,o.dependencies=null,o.stateNode=null):(o.childLanes=s.childLanes,o.lanes=s.lanes,o.child=s.child,o.subtreeFlags=0,o.deletions=null,o.memoizedProps=s.memoizedProps,o.memoizedState=s.memoizedState,o.updateQueue=s.updateQueue,o.type=s.type,e=s.dependencies,o.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),t=t.sibling;return oe(de,de.current&1|2),n.child}e=e.sibling}o.tail!==null&&ye()>Lr&&(n.flags|=128,r=!0,Yr(o,!1),n.lanes=4194304)}else{if(!r)if(e=Ss(s),e!==null){if(n.flags|=128,r=!0,t=e.updateQueue,t!==null&&(n.updateQueue=t,n.flags|=4),Yr(o,!0),o.tail===null&&o.tailMode==="hidden"&&!s.alternate&&!ce)return Re(n),null}else 2*ye()-o.renderingStartTime>Lr&&t!==1073741824&&(n.flags|=128,r=!0,Yr(o,!1),n.lanes=4194304);o.isBackwards?(s.sibling=n.child,n.child=s):(t=o.last,t!==null?t.sibling=s:n.child=s,o.last=s)}return o.tail!==null?(n=o.tail,o.rendering=n,o.tail=n.sibling,o.renderingStartTime=ye(),n.sibling=null,t=de.current,oe(de,r?t&1|2:t&1),n):(Re(n),null);case 22:case 23:return wc(),r=n.memoizedState!==null,e!==null&&e.memoizedState!==null!==r&&(n.flags|=8192),r&&n.mode&1?Ye&1073741824&&(Re(n),n.subtreeFlags&6&&(n.flags|=8192)):Re(n),null;case 24:return null;case 25:return null}throw Error(M(156,n.tag))}function _b(e,n){switch(ic(n),n.tag){case 1:return qe(n.type)&&ds(),e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 3:return zr(),ue(Ke),ue(Ne),fc(),e=n.flags,e&65536&&!(e&128)?(n.flags=e&-65537|128,n):null;case 5:return pc(n),null;case 13:if(ue(de),e=n.memoizedState,e!==null&&e.dehydrated!==null){if(n.alternate===null)throw Error(M(340));Er()}return e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 19:return ue(de),null;case 4:return zr(),null;case 10:return lc(n.type._context),null;case 22:case 23:return wc(),null;case 24:return null;default:return null}}var Po=!1,Le=!1,Ub=typeof WeakSet=="function"?WeakSet:Set,V=null;function hr(e,n){var t=e.ref;if(t!==null)if(typeof t=="function")try{t(null)}catch(r){ge(e,n,r)}else t.current=null}function ql(e,n,t){try{t()}catch(r){ge(e,n,r)}}var Ap=!1;function Fb(e,n){if(El=as,e=Wh(),tc(e)){if("selectionStart"in e)var t={start:e.selectionStart,end:e.selectionEnd};else e:{t=(t=e.ownerDocument)&&t.defaultView||window;var r=t.getSelection&&t.getSelection();if(r&&r.rangeCount!==0){t=r.anchorNode;var i=r.anchorOffset,o=r.focusNode;r=r.focusOffset;try{t.nodeType,o.nodeType}catch{t=null;break e}var s=0,a=-1,l=-1,u=0,c=0,d=e,p=null;n:for(;;){for(var f;d!==t||i!==0&&d.nodeType!==3||(a=s+i),d!==o||r!==0&&d.nodeType!==3||(l=s+r),d.nodeType===3&&(s+=d.nodeValue.length),(f=d.firstChild)!==null;)p=d,d=f;for(;;){if(d===e)break n;if(p===t&&++u===i&&(a=s),p===o&&++c===r&&(l=s),(f=d.nextSibling)!==null)break;d=p,p=d.parentNode}d=f}t=a===-1||l===-1?null:{start:a,end:l}}else t=null}t=t||{start:0,end:0}}else t=null;for(Ml={focusedElem:e,selectionRange:t},as=!1,V=n;V!==null;)if(n=V,e=n.child,(n.subtreeFlags&1028)!==0&&e!==null)e.return=n,V=e;else for(;V!==null;){n=V;try{var h=n.alternate;if(n.flags&1024)switch(n.tag){case 0:case 11:case 15:break;case 1:if(h!==null){var S=h.memoizedProps,A=h.memoizedState,m=n.stateNode,g=m.getSnapshotBeforeUpdate(n.elementType===n.type?S:Pn(n.type,S),A);m.__reactInternalSnapshotBeforeUpdate=g}break;case 3:var y=n.stateNode.containerInfo;y.nodeType===1?y.textContent="":y.nodeType===9&&y.documentElement&&y.removeChild(y.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(M(163))}}catch(b){ge(n,n.return,b)}if(e=n.sibling,e!==null){e.return=n.return,V=e;break}V=n.return}return h=Ap,Ap=!1,h}function gi(e,n,t){var r=n.updateQueue;if(r=r!==null?r.lastEffect:null,r!==null){var i=r=r.next;do{if((i.tag&e)===e){var o=i.destroy;i.destroy=void 0,o!==void 0&&ql(n,t,o)}i=i.next}while(i!==r)}}function qs(e,n){if(n=n.updateQueue,n=n!==null?n.lastEffect:null,n!==null){var t=n=n.next;do{if((t.tag&e)===e){var r=t.create;t.destroy=r()}t=t.next}while(t!==n)}}function $l(e){var n=e.ref;if(n!==null){var t=e.stateNode;switch(e.tag){case 5:e=t;break;default:e=t}typeof n=="function"?n(e):n.current=e}}function _g(e){var n=e.alternate;n!==null&&(e.alternate=null,_g(n)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(n=e.stateNode,n!==null&&(delete n[Nn],delete n[Gi],delete n[Ll],delete n[wb],delete n[kb])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function Ug(e){return e.tag===5||e.tag===3||e.tag===4}function wp(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||Ug(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function Zl(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.nodeType===8?t.parentNode.insertBefore(e,n):t.insertBefore(e,n):(t.nodeType===8?(n=t.parentNode,n.insertBefore(e,t)):(n=t,n.appendChild(e)),t=t._reactRootContainer,t!=null||n.onclick!==null||(n.onclick=cs));else if(r!==4&&(e=e.child,e!==null))for(Zl(e,n,t),e=e.sibling;e!==null;)Zl(e,n,t),e=e.sibling}function Xl(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.insertBefore(e,n):t.appendChild(e);else if(r!==4&&(e=e.child,e!==null))for(Xl(e,n,t),e=e.sibling;e!==null;)Xl(e,n,t),e=e.sibling}var Te=null,An=!1;function tt(e,n,t){for(t=t.child;t!==null;)Fg(e,n,t),t=t.sibling}function Fg(e,n,t){if(Bn&&typeof Bn.onCommitFiberUnmount=="function")try{Bn.onCommitFiberUnmount(Os,t)}catch{}switch(t.tag){case 5:Le||hr(t,n);case 6:var r=Te,i=An;Te=null,tt(e,n,t),Te=r,An=i,Te!==null&&(An?(e=Te,t=t.stateNode,e.nodeType===8?e.parentNode.removeChild(t):e.removeChild(t)):Te.removeChild(t.stateNode));break;case 18:Te!==null&&(An?(e=Te,t=t.stateNode,e.nodeType===8?ka(e.parentNode,t):e.nodeType===1&&ka(e,t),Mi(e)):ka(Te,t.stateNode));break;case 4:r=Te,i=An,Te=t.stateNode.containerInfo,An=!0,tt(e,n,t),Te=r,An=i;break;case 0:case 11:case 14:case 15:if(!Le&&(r=t.updateQueue,r!==null&&(r=r.lastEffect,r!==null))){i=r=r.next;do{var o=i,s=o.destroy;o=o.tag,s!==void 0&&(o&2||o&4)&&ql(t,n,s),i=i.next}while(i!==r)}tt(e,n,t);break;case 1:if(!Le&&(hr(t,n),r=t.stateNode,typeof r.componentWillUnmount=="function"))try{r.props=t.memoizedProps,r.state=t.memoizedState,r.componentWillUnmount()}catch(a){ge(t,n,a)}tt(e,n,t);break;case 21:tt(e,n,t);break;case 22:t.mode&1?(Le=(r=Le)||t.memoizedState!==null,tt(e,n,t),Le=r):tt(e,n,t);break;default:tt(e,n,t)}}function kp(e){var n=e.updateQueue;if(n!==null){e.updateQueue=null;var t=e.stateNode;t===null&&(t=e.stateNode=new Ub),n.forEach(function(r){var i=Qb.bind(null,e,r);t.has(r)||(t.add(r),r.then(i,i))})}}function vn(e,n){var t=n.deletions;if(t!==null)for(var r=0;r<t.length;r++){var i=t[r];try{var o=e,s=n,a=s;e:for(;a!==null;){switch(a.tag){case 5:Te=a.stateNode,An=!1;break e;case 3:Te=a.stateNode.containerInfo,An=!0;break e;case 4:Te=a.stateNode.containerInfo,An=!0;break e}a=a.return}if(Te===null)throw Error(M(160));Fg(o,s,i),Te=null,An=!1;var l=i.alternate;l!==null&&(l.return=null),i.return=null}catch(u){ge(i,n,u)}}if(n.subtreeFlags&12854)for(n=n.child;n!==null;)jg(n,e),n=n.sibling}function jg(e,n){var t=e.alternate,r=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:if(vn(n,e),En(e),r&4){try{gi(3,e,e.return),qs(3,e)}catch(S){ge(e,e.return,S)}try{gi(5,e,e.return)}catch(S){ge(e,e.return,S)}}break;case 1:vn(n,e),En(e),r&512&&t!==null&&hr(t,t.return);break;case 5:if(vn(n,e),En(e),r&512&&t!==null&&hr(t,t.return),e.flags&32){var i=e.stateNode;try{Ti(i,"")}catch(S){ge(e,e.return,S)}}if(r&4&&(i=e.stateNode,i!=null)){var o=e.memoizedProps,s=t!==null?t.memoizedProps:o,a=e.type,l=e.updateQueue;if(e.updateQueue=null,l!==null)try{a==="input"&&o.type==="radio"&&o.name!=null&&dh(i,o),Cl(a,s);var u=Cl(a,o);for(s=0;s<l.length;s+=2){var c=l[s],d=l[s+1];c==="style"?gh(i,d):c==="dangerouslySetInnerHTML"?mh(i,d):c==="children"?Ti(i,d):ju(i,c,d,u)}switch(a){case"input":hl(i,o);break;case"textarea":ph(i,o);break;case"select":var p=i._wrapperState.wasMultiple;i._wrapperState.wasMultiple=!!o.multiple;var f=o.value;f!=null?Cr(i,!!o.multiple,f,!1):p!==!!o.multiple&&(o.defaultValue!=null?Cr(i,!!o.multiple,o.defaultValue,!0):Cr(i,!!o.multiple,o.multiple?[]:"",!1))}i[Gi]=o}catch(S){ge(e,e.return,S)}}break;case 6:if(vn(n,e),En(e),r&4){if(e.stateNode===null)throw Error(M(162));i=e.stateNode,o=e.memoizedProps;try{i.nodeValue=o}catch(S){ge(e,e.return,S)}}break;case 3:if(vn(n,e),En(e),r&4&&t!==null&&t.memoizedState.isDehydrated)try{Mi(n.containerInfo)}catch(S){ge(e,e.return,S)}break;case 4:vn(n,e),En(e);break;case 13:vn(n,e),En(e),i=e.child,i.flags&8192&&(o=i.memoizedState!==null,i.stateNode.isHidden=o,!o||i.alternate!==null&&i.alternate.memoizedState!==null||(Pc=ye())),r&4&&kp(e);break;case 22:if(c=t!==null&&t.memoizedState!==null,e.mode&1?(Le=(u=Le)||c,vn(n,e),Le=u):vn(n,e),En(e),r&8192){if(u=e.memoizedState!==null,(e.stateNode.isHidden=u)&&!c&&e.mode&1)for(V=e,c=e.child;c!==null;){for(d=V=c;V!==null;){switch(p=V,f=p.child,p.tag){case 0:case 11:case 14:case 15:gi(4,p,p.return);break;case 1:hr(p,p.return);var h=p.stateNode;if(typeof h.componentWillUnmount=="function"){r=p,t=p.return;try{n=r,h.props=n.memoizedProps,h.state=n.memoizedState,h.componentWillUnmount()}catch(S){ge(r,t,S)}}break;case 5:hr(p,p.return);break;case 22:if(p.memoizedState!==null){Tp(d);continue}}f!==null?(f.return=p,V=f):Tp(d)}c=c.sibling}e:for(c=null,d=e;;){if(d.tag===5){if(c===null){c=d;try{i=d.stateNode,u?(o=i.style,typeof o.setProperty=="function"?o.setProperty("display","none","important"):o.display="none"):(a=d.stateNode,l=d.memoizedProps.style,s=l!=null&&l.hasOwnProperty("display")?l.display:null,a.style.display=hh("display",s))}catch(S){ge(e,e.return,S)}}}else if(d.tag===6){if(c===null)try{d.stateNode.nodeValue=u?"":d.memoizedProps}catch(S){ge(e,e.return,S)}}else if((d.tag!==22&&d.tag!==23||d.memoizedState===null||d===e)&&d.child!==null){d.child.return=d,d=d.child;continue}if(d===e)break e;for(;d.sibling===null;){if(d.return===null||d.return===e)break e;c===d&&(c=null),d=d.return}c===d&&(c=null),d.sibling.return=d.return,d=d.sibling}}break;case 19:vn(n,e),En(e),r&4&&kp(e);break;case 21:break;default:vn(n,e),En(e)}}function En(e){var n=e.flags;if(n&2){try{e:{for(var t=e.return;t!==null;){if(Ug(t)){var r=t;break e}t=t.return}throw Error(M(160))}switch(r.tag){case 5:var i=r.stateNode;r.flags&32&&(Ti(i,""),r.flags&=-33);var o=wp(e);Xl(e,o,i);break;case 3:case 4:var s=r.stateNode.containerInfo,a=wp(e);Zl(e,a,s);break;default:throw Error(M(161))}}catch(l){ge(e,e.return,l)}e.flags&=-3}n&4096&&(e.flags&=-4097)}function jb(e,n,t){V=e,Wg(e)}function Wg(e,n,t){for(var r=(e.mode&1)!==0;V!==null;){var i=V,o=i.child;if(i.tag===22&&r){var s=i.memoizedState!==null||Po;if(!s){var a=i.alternate,l=a!==null&&a.memoizedState!==null||Le;a=Po;var u=Le;if(Po=s,(Le=l)&&!u)for(V=i;V!==null;)s=V,l=s.child,s.tag===22&&s.memoizedState!==null?xp(i):l!==null?(l.return=s,V=l):xp(i);for(;o!==null;)V=o,Wg(o),o=o.sibling;V=i,Po=a,Le=u}Dp(e)}else i.subtreeFlags&8772&&o!==null?(o.return=i,V=o):Dp(e)}}function Dp(e){for(;V!==null;){var n=V;if(n.flags&8772){var t=n.alternate;try{if(n.flags&8772)switch(n.tag){case 0:case 11:case 15:Le||qs(5,n);break;case 1:var r=n.stateNode;if(n.flags&4&&!Le)if(t===null)r.componentDidMount();else{var i=n.elementType===n.type?t.memoizedProps:Pn(n.type,t.memoizedProps);r.componentDidUpdate(i,t.memoizedState,r.__reactInternalSnapshotBeforeUpdate)}var o=n.updateQueue;o!==null&&cp(n,o,r);break;case 3:var s=n.updateQueue;if(s!==null){if(t=null,n.child!==null)switch(n.child.tag){case 5:t=n.child.stateNode;break;case 1:t=n.child.stateNode}cp(n,s,t)}break;case 5:var a=n.stateNode;if(t===null&&n.flags&4){t=a;var l=n.memoizedProps;switch(n.type){case"button":case"input":case"select":case"textarea":l.autoFocus&&t.focus();break;case"img":l.src&&(t.src=l.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(n.memoizedState===null){var u=n.alternate;if(u!==null){var c=u.memoizedState;if(c!==null){var d=c.dehydrated;d!==null&&Mi(d)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(M(163))}Le||n.flags&512&&$l(n)}catch(p){ge(n,n.return,p)}}if(n===e){V=null;break}if(t=n.sibling,t!==null){t.return=n.return,V=t;break}V=n.return}}function Tp(e){for(;V!==null;){var n=V;if(n===e){V=null;break}var t=n.sibling;if(t!==null){t.return=n.return,V=t;break}V=n.return}}function xp(e){for(;V!==null;){var n=V;try{switch(n.tag){case 0:case 11:case 15:var t=n.return;try{qs(4,n)}catch(l){ge(n,t,l)}break;case 1:var r=n.stateNode;if(typeof r.componentDidMount=="function"){var i=n.return;try{r.componentDidMount()}catch(l){ge(n,i,l)}}var o=n.return;try{$l(n)}catch(l){ge(n,o,l)}break;case 5:var s=n.return;try{$l(n)}catch(l){ge(n,s,l)}}}catch(l){ge(n,n.return,l)}if(n===e){V=null;break}var a=n.sibling;if(a!==null){a.return=n.return,V=a;break}V=n.return}}var Wb=Math.ceil,bs=et.ReactCurrentDispatcher,Cc=et.ReactCurrentOwner,fn=et.ReactCurrentBatchConfig,X=0,De=null,Ce=null,Ee=0,Ye=0,gr=kt(0),we=0,Fi=null,$t=0,$s=0,bc=0,yi=null,We=null,Pc=0,Lr=1/0,Hn=null,Ps=!1,Ql=null,yt=null,Ao=!1,ct=null,As=0,Si=0,Jl=null,Fo=-1,jo=0;function _e(){return X&6?ye():Fo!==-1?Fo:Fo=ye()}function St(e){return e.mode&1?X&2&&Ee!==0?Ee&-Ee:Tb.transition!==null?(jo===0&&(jo=xh()),jo):(e=ee,e!==0||(e=window.event,e=e===void 0?16:Nh(e.type)),e):1}function Dn(e,n,t,r){if(50<Si)throw Si=0,Jl=null,Error(M(185));Xi(e,t,r),(!(X&2)||e!==De)&&(e===De&&(!(X&2)&&($s|=t),we===4&&lt(e,Ee)),$e(e,r),t===1&&X===0&&!(n.mode&1)&&(Lr=ye()+500,Ws&&Dt()))}function $e(e,n){var t=e.callbackNode;TC(e,n);var r=ss(e,e===De?Ee:0);if(r===0)t!==null&&Bd(t),e.callbackNode=null,e.callbackPriority=0;else if(n=r&-r,e.callbackPriority!==n){if(t!=null&&Bd(t),n===1)e.tag===0?Db(Ip.bind(null,e)):eg(Ip.bind(null,e)),Pb(function(){!(X&6)&&Dt()}),t=null;else{switch(Ih(r)){case 1:t=$u;break;case 4:t=Dh;break;case 16:t=os;break;case 536870912:t=Th;break;default:t=os}t=Jg(t,Hg.bind(null,e))}e.callbackPriority=n,e.callbackNode=t}}function Hg(e,n){if(Fo=-1,jo=0,X&6)throw Error(M(327));var t=e.callbackNode;if(kr()&&e.callbackNode!==t)return null;var r=ss(e,e===De?Ee:0);if(r===0)return null;if(r&30||r&e.expiredLanes||n)n=ws(e,r);else{n=r;var i=X;X|=2;var o=qg();(De!==e||Ee!==n)&&(Hn=null,Lr=ye()+500,Ut(e,n));do try{qb();break}catch(a){Kg(e,a)}while(!0);ac(),bs.current=o,X=i,Ce!==null?n=0:(De=null,Ee=0,n=we)}if(n!==0){if(n===2&&(i=kl(e),i!==0&&(r=i,n=Yl(e,i))),n===1)throw t=Fi,Ut(e,0),lt(e,r),$e(e,ye()),t;if(n===6)lt(e,r);else{if(i=e.current.alternate,!(r&30)&&!Hb(i)&&(n=ws(e,r),n===2&&(o=kl(e),o!==0&&(r=o,n=Yl(e,o))),n===1))throw t=Fi,Ut(e,0),lt(e,r),$e(e,ye()),t;switch(e.finishedWork=i,e.finishedLanes=r,n){case 0:case 1:throw Error(M(345));case 2:Rt(e,We,Hn);break;case 3:if(lt(e,r),(r&130023424)===r&&(n=Pc+500-ye(),10<n)){if(ss(e,0)!==0)break;if(i=e.suspendedLanes,(i&r)!==r){_e(),e.pingedLanes|=e.suspendedLanes&i;break}e.timeoutHandle=Rl(Rt.bind(null,e,We,Hn),n);break}Rt(e,We,Hn);break;case 4:if(lt(e,r),(r&4194240)===r)break;for(n=e.eventTimes,i=-1;0<r;){var s=31-kn(r);o=1<<s,s=n[s],s>i&&(i=s),r&=~o}if(r=i,r=ye()-r,r=(120>r?120:480>r?480:1080>r?1080:1920>r?1920:3e3>r?3e3:4320>r?4320:1960*Wb(r/1960))-r,10<r){e.timeoutHandle=Rl(Rt.bind(null,e,We,Hn),r);break}Rt(e,We,Hn);break;case 5:Rt(e,We,Hn);break;default:throw Error(M(329))}}}return $e(e,ye()),e.callbackNode===t?Hg.bind(null,e):null}function Yl(e,n){var t=yi;return e.current.memoizedState.isDehydrated&&(Ut(e,n).flags|=256),e=ws(e,n),e!==2&&(n=We,We=t,n!==null&&eu(n)),e}function eu(e){We===null?We=e:We.push.apply(We,e)}function Hb(e){for(var n=e;;){if(n.flags&16384){var t=n.updateQueue;if(t!==null&&(t=t.stores,t!==null))for(var r=0;r<t.length;r++){var i=t[r],o=i.getSnapshot;i=i.value;try{if(!xn(o(),i))return!1}catch{return!1}}}if(t=n.child,n.subtreeFlags&16384&&t!==null)t.return=n,n=t;else{if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return!0;n=n.return}n.sibling.return=n.return,n=n.sibling}}return!0}function lt(e,n){for(n&=~bc,n&=~$s,e.suspendedLanes|=n,e.pingedLanes&=~n,e=e.expirationTimes;0<n;){var t=31-kn(n),r=1<<t;e[t]=-1,n&=~r}}function Ip(e){if(X&6)throw Error(M(327));kr();var n=ss(e,0);if(!(n&1))return $e(e,ye()),null;var t=ws(e,n);if(e.tag!==0&&t===2){var r=kl(e);r!==0&&(n=r,t=Yl(e,r))}if(t===1)throw t=Fi,Ut(e,0),lt(e,n),$e(e,ye()),t;if(t===6)throw Error(M(345));return e.finishedWork=e.current.alternate,e.finishedLanes=n,Rt(e,We,Hn),$e(e,ye()),null}function Ac(e,n){var t=X;X|=1;try{return e(n)}finally{X=t,X===0&&(Lr=ye()+500,Ws&&Dt())}}function Zt(e){ct!==null&&ct.tag===0&&!(X&6)&&kr();var n=X;X|=1;var t=fn.transition,r=ee;try{if(fn.transition=null,ee=1,e)return e()}finally{ee=r,fn.transition=t,X=n,!(X&6)&&Dt()}}function wc(){Ye=gr.current,ue(gr)}function Ut(e,n){e.finishedWork=null,e.finishedLanes=0;var t=e.timeoutHandle;if(t!==-1&&(e.timeoutHandle=-1,bb(t)),Ce!==null)for(t=Ce.return;t!==null;){var r=t;switch(ic(r),r.tag){case 1:r=r.type.childContextTypes,r!=null&&ds();break;case 3:zr(),ue(Ke),ue(Ne),fc();break;case 5:pc(r);break;case 4:zr();break;case 13:ue(de);break;case 19:ue(de);break;case 10:lc(r.type._context);break;case 22:case 23:wc()}t=t.return}if(De=e,Ce=e=vt(e.current,null),Ee=Ye=n,we=0,Fi=null,bc=$s=$t=0,We=yi=null,Bt!==null){for(n=0;n<Bt.length;n++)if(t=Bt[n],r=t.interleaved,r!==null){t.interleaved=null;var i=r.next,o=t.pending;if(o!==null){var s=o.next;o.next=i,r.next=s}t.pending=r}Bt=null}return e}function Kg(e,n){do{var t=Ce;try{if(ac(),Oo.current=Cs,vs){for(var r=pe.memoizedState;r!==null;){var i=r.queue;i!==null&&(i.pending=null),r=r.next}vs=!1}if(qt=0,ke=Ae=pe=null,hi=!1,Oi=0,Cc.current=null,t===null||t.return===null){we=1,Fi=n,Ce=null;break}e:{var o=e,s=t.return,a=t,l=n;if(n=Ee,a.flags|=32768,l!==null&&typeof l=="object"&&typeof l.then=="function"){var u=l,c=a,d=c.tag;if(!(c.mode&1)&&(d===0||d===11||d===15)){var p=c.alternate;p?(c.updateQueue=p.updateQueue,c.memoizedState=p.memoizedState,c.lanes=p.lanes):(c.updateQueue=null,c.memoizedState=null)}var f=gp(s);if(f!==null){f.flags&=-257,yp(f,s,a,o,n),f.mode&1&&hp(o,u,n),n=f,l=u;var h=n.updateQueue;if(h===null){var S=new Set;S.add(l),n.updateQueue=S}else h.add(l);break e}else{if(!(n&1)){hp(o,u,n),kc();break e}l=Error(M(426))}}else if(ce&&a.mode&1){var A=gp(s);if(A!==null){!(A.flags&65536)&&(A.flags|=256),yp(A,s,a,o,n),oc(Rr(l,a));break e}}o=l=Rr(l,a),we!==4&&(we=2),yi===null?yi=[o]:yi.push(o),o=s;do{switch(o.tag){case 3:o.flags|=65536,n&=-n,o.lanes|=n;var m=Ig(o,l,n);up(o,m);break e;case 1:a=l;var g=o.type,y=o.stateNode;if(!(o.flags&128)&&(typeof g.getDerivedStateFromError=="function"||y!==null&&typeof y.componentDidCatch=="function"&&(yt===null||!yt.has(y)))){o.flags|=65536,n&=-n,o.lanes|=n;var b=Eg(o,a,n);up(o,b);break e}}o=o.return}while(o!==null)}Zg(t)}catch(k){n=k,Ce===t&&t!==null&&(Ce=t=t.return);continue}break}while(!0)}function qg(){var e=bs.current;return bs.current=Cs,e===null?Cs:e}function kc(){(we===0||we===3||we===2)&&(we=4),De===null||!($t&268435455)&&!($s&268435455)||lt(De,Ee)}function ws(e,n){var t=X;X|=2;var r=qg();(De!==e||Ee!==n)&&(Hn=null,Ut(e,n));do try{Kb();break}catch(i){Kg(e,i)}while(!0);if(ac(),X=t,bs.current=r,Ce!==null)throw Error(M(261));return De=null,Ee=0,we}function Kb(){for(;Ce!==null;)$g(Ce)}function qb(){for(;Ce!==null&&!SC();)$g(Ce)}function $g(e){var n=Qg(e.alternate,e,Ye);e.memoizedProps=e.pendingProps,n===null?Zg(e):Ce=n,Cc.current=null}function Zg(e){var n=e;do{var t=n.alternate;if(e=n.return,n.flags&32768){if(t=_b(t,n),t!==null){t.flags&=32767,Ce=t;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{we=6,Ce=null;return}}else if(t=Ob(t,n,Ye),t!==null){Ce=t;return}if(n=n.sibling,n!==null){Ce=n;return}Ce=n=e}while(n!==null);we===0&&(we=5)}function Rt(e,n,t){var r=ee,i=fn.transition;try{fn.transition=null,ee=1,$b(e,n,t,r)}finally{fn.transition=i,ee=r}return null}function $b(e,n,t,r){do kr();while(ct!==null);if(X&6)throw Error(M(327));t=e.finishedWork;var i=e.finishedLanes;if(t===null)return null;if(e.finishedWork=null,e.finishedLanes=0,t===e.current)throw Error(M(177));e.callbackNode=null,e.callbackPriority=0;var o=t.lanes|t.childLanes;if(xC(e,o),e===De&&(Ce=De=null,Ee=0),!(t.subtreeFlags&2064)&&!(t.flags&2064)||Ao||(Ao=!0,Jg(os,function(){return kr(),null})),o=(t.flags&15990)!==0,t.subtreeFlags&15990||o){o=fn.transition,fn.transition=null;var s=ee;ee=1;var a=X;X|=4,Cc.current=null,Fb(e,t),jg(t,e),mb(Ml),as=!!El,Ml=El=null,e.current=t,jb(t),vC(),X=a,ee=s,fn.transition=o}else e.current=t;if(Ao&&(Ao=!1,ct=e,As=i),o=e.pendingLanes,o===0&&(yt=null),PC(t.stateNode),$e(e,ye()),n!==null)for(r=e.onRecoverableError,t=0;t<n.length;t++)i=n[t],r(i.value,{componentStack:i.stack,digest:i.digest});if(Ps)throw Ps=!1,e=Ql,Ql=null,e;return As&1&&e.tag!==0&&kr(),o=e.pendingLanes,o&1?e===Jl?Si++:(Si=0,Jl=e):Si=0,Dt(),null}function kr(){if(ct!==null){var e=Ih(As),n=fn.transition,t=ee;try{if(fn.transition=null,ee=16>e?16:e,ct===null)var r=!1;else{if(e=ct,ct=null,As=0,X&6)throw Error(M(331));var i=X;for(X|=4,V=e.current;V!==null;){var o=V,s=o.child;if(V.flags&16){var a=o.deletions;if(a!==null){for(var l=0;l<a.length;l++){var u=a[l];for(V=u;V!==null;){var c=V;switch(c.tag){case 0:case 11:case 15:gi(8,c,o)}var d=c.child;if(d!==null)d.return=c,V=d;else for(;V!==null;){c=V;var p=c.sibling,f=c.return;if(_g(c),c===u){V=null;break}if(p!==null){p.return=f,V=p;break}V=f}}}var h=o.alternate;if(h!==null){var S=h.child;if(S!==null){h.child=null;do{var A=S.sibling;S.sibling=null,S=A}while(S!==null)}}V=o}}if(o.subtreeFlags&2064&&s!==null)s.return=o,V=s;else e:for(;V!==null;){if(o=V,o.flags&2048)switch(o.tag){case 0:case 11:case 15:gi(9,o,o.return)}var m=o.sibling;if(m!==null){m.return=o.return,V=m;break e}V=o.return}}var g=e.current;for(V=g;V!==null;){s=V;var y=s.child;if(s.subtreeFlags&2064&&y!==null)y.return=s,V=y;else e:for(s=g;V!==null;){if(a=V,a.flags&2048)try{switch(a.tag){case 0:case 11:case 15:qs(9,a)}}catch(k){ge(a,a.return,k)}if(a===s){V=null;break e}var b=a.sibling;if(b!==null){b.return=a.return,V=b;break e}V=a.return}}if(X=i,Dt(),Bn&&typeof Bn.onPostCommitFiberRoot=="function")try{Bn.onPostCommitFiberRoot(Os,e)}catch{}r=!0}return r}finally{ee=t,fn.transition=n}}return!1}function Ep(e,n,t){n=Rr(t,n),n=Ig(e,n,1),e=gt(e,n,1),n=_e(),e!==null&&(Xi(e,1,n),$e(e,n))}function ge(e,n,t){if(e.tag===3)Ep(e,e,t);else for(;n!==null;){if(n.tag===3){Ep(n,e,t);break}else if(n.tag===1){var r=n.stateNode;if(typeof n.type.getDerivedStateFromError=="function"||typeof r.componentDidCatch=="function"&&(yt===null||!yt.has(r))){e=Rr(t,e),e=Eg(n,e,1),n=gt(n,e,1),e=_e(),n!==null&&(Xi(n,1,e),$e(n,e));break}}n=n.return}}function Zb(e,n,t){var r=e.pingCache;r!==null&&r.delete(n),n=_e(),e.pingedLanes|=e.suspendedLanes&t,De===e&&(Ee&t)===t&&(we===4||we===3&&(Ee&130023424)===Ee&&500>ye()-Pc?Ut(e,0):bc|=t),$e(e,n)}function Xg(e,n){n===0&&(e.mode&1?(n=fo,fo<<=1,!(fo&130023424)&&(fo=4194304)):n=1);var t=_e();e=Jn(e,n),e!==null&&(Xi(e,n,t),$e(e,t))}function Xb(e){var n=e.memoizedState,t=0;n!==null&&(t=n.retryLane),Xg(e,t)}function Qb(e,n){var t=0;switch(e.tag){case 13:var r=e.stateNode,i=e.memoizedState;i!==null&&(t=i.retryLane);break;case 19:r=e.stateNode;break;default:throw Error(M(314))}r!==null&&r.delete(n),Xg(e,t)}var Qg;Qg=function(e,n,t){if(e!==null)if(e.memoizedProps!==n.pendingProps||Ke.current)He=!0;else{if(!(e.lanes&t)&&!(n.flags&128))return He=!1,Vb(e,n,t);He=!!(e.flags&131072)}else He=!1,ce&&n.flags&1048576&&ng(n,ms,n.index);switch(n.lanes=0,n.tag){case 2:var r=n.type;Uo(e,n),e=n.pendingProps;var i=Ir(n,Ne.current);wr(n,t),i=hc(null,n,r,e,i,t);var o=gc();return n.flags|=1,typeof i=="object"&&i!==null&&typeof i.render=="function"&&i.$$typeof===void 0?(n.tag=1,n.memoizedState=null,n.updateQueue=null,qe(r)?(o=!0,ps(n)):o=!1,n.memoizedState=i.state!==null&&i.state!==void 0?i.state:null,cc(n),i.updater=Ks,n.stateNode=i,i._reactInternals=n,_l(n,r,e,t),n=jl(null,n,r,!0,o,t)):(n.tag=0,ce&&o&&rc(n),Be(null,n,i,t),n=n.child),n;case 16:r=n.elementType;e:{switch(Uo(e,n),e=n.pendingProps,i=r._init,r=i(r._payload),n.type=r,i=n.tag=Yb(r),e=Pn(r,e),i){case 0:n=Fl(null,n,r,e,t);break e;case 1:n=Cp(null,n,r,e,t);break e;case 11:n=Sp(null,n,r,e,t);break e;case 14:n=vp(null,n,r,Pn(r.type,e),t);break e}throw Error(M(306,r,""))}return n;case 0:return r=n.type,i=n.pendingProps,i=n.elementType===r?i:Pn(r,i),Fl(e,n,r,i,t);case 1:return r=n.type,i=n.pendingProps,i=n.elementType===r?i:Pn(r,i),Cp(e,n,r,i,t);case 3:e:{if(Lg(n),e===null)throw Error(M(387));r=n.pendingProps,o=n.memoizedState,i=o.element,ag(e,n),ys(n,r,null,t);var s=n.memoizedState;if(r=s.element,o.isDehydrated)if(o={element:r,isDehydrated:!1,cache:s.cache,pendingSuspenseBoundaries:s.pendingSuspenseBoundaries,transitions:s.transitions},n.updateQueue.baseState=o,n.memoizedState=o,n.flags&256){i=Rr(Error(M(423)),n),n=bp(e,n,r,t,i);break e}else if(r!==i){i=Rr(Error(M(424)),n),n=bp(e,n,r,t,i);break e}else for(en=ht(n.stateNode.containerInfo.firstChild),tn=n,ce=!0,wn=null,t=og(n,null,r,t),n.child=t;t;)t.flags=t.flags&-3|4096,t=t.sibling;else{if(Er(),r===i){n=Yn(e,n,t);break e}Be(e,n,r,t)}n=n.child}return n;case 5:return lg(n),e===null&&Bl(n),r=n.type,i=n.pendingProps,o=e!==null?e.memoizedProps:null,s=i.children,zl(r,i)?s=null:o!==null&&zl(r,o)&&(n.flags|=32),Rg(e,n),Be(e,n,s,t),n.child;case 6:return e===null&&Bl(n),null;case 13:return Ng(e,n,t);case 4:return dc(n,n.stateNode.containerInfo),r=n.pendingProps,e===null?n.child=Mr(n,null,r,t):Be(e,n,r,t),n.child;case 11:return r=n.type,i=n.pendingProps,i=n.elementType===r?i:Pn(r,i),Sp(e,n,r,i,t);case 7:return Be(e,n,n.pendingProps,t),n.child;case 8:return Be(e,n,n.pendingProps.children,t),n.child;case 12:return Be(e,n,n.pendingProps.children,t),n.child;case 10:e:{if(r=n.type._context,i=n.pendingProps,o=n.memoizedProps,s=i.value,oe(hs,r._currentValue),r._currentValue=s,o!==null)if(xn(o.value,s)){if(o.children===i.children&&!Ke.current){n=Yn(e,n,t);break e}}else for(o=n.child,o!==null&&(o.return=n);o!==null;){var a=o.dependencies;if(a!==null){s=o.child;for(var l=a.firstContext;l!==null;){if(l.context===r){if(o.tag===1){l=Zn(-1,t&-t),l.tag=2;var u=o.updateQueue;if(u!==null){u=u.shared;var c=u.pending;c===null?l.next=l:(l.next=c.next,c.next=l),u.pending=l}}o.lanes|=t,l=o.alternate,l!==null&&(l.lanes|=t),Vl(o.return,t,n),a.lanes|=t;break}l=l.next}}else if(o.tag===10)s=o.type===n.type?null:o.child;else if(o.tag===18){if(s=o.return,s===null)throw Error(M(341));s.lanes|=t,a=s.alternate,a!==null&&(a.lanes|=t),Vl(s,t,n),s=o.sibling}else s=o.child;if(s!==null)s.return=o;else for(s=o;s!==null;){if(s===n){s=null;break}if(o=s.sibling,o!==null){o.return=s.return,s=o;break}s=s.return}o=s}Be(e,n,i.children,t),n=n.child}return n;case 9:return i=n.type,r=n.pendingProps.children,wr(n,t),i=hn(i),r=r(i),n.flags|=1,Be(e,n,r,t),n.child;case 14:return r=n.type,i=Pn(r,n.pendingProps),i=Pn(r.type,i),vp(e,n,r,i,t);case 15:return Mg(e,n,n.type,n.pendingProps,t);case 17:return r=n.type,i=n.pendingProps,i=n.elementType===r?i:Pn(r,i),Uo(e,n),n.tag=1,qe(r)?(e=!0,ps(n)):e=!1,wr(n,t),xg(n,r,i),_l(n,r,i,t),jl(null,n,r,!0,e,t);case 19:return Gg(e,n,t);case 22:return zg(e,n,t)}throw Error(M(156,n.tag))};function Jg(e,n){return kh(e,n)}function Jb(e,n,t,r){this.tag=e,this.key=t,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=n,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function dn(e,n,t,r){return new Jb(e,n,t,r)}function Dc(e){return e=e.prototype,!(!e||!e.isReactComponent)}function Yb(e){if(typeof e=="function")return Dc(e)?1:0;if(e!=null){if(e=e.$$typeof,e===Hu)return 11;if(e===Ku)return 14}return 2}function vt(e,n){var t=e.alternate;return t===null?(t=dn(e.tag,n,e.key,e.mode),t.elementType=e.elementType,t.type=e.type,t.stateNode=e.stateNode,t.alternate=e,e.alternate=t):(t.pendingProps=n,t.type=e.type,t.flags=0,t.subtreeFlags=0,t.deletions=null),t.flags=e.flags&14680064,t.childLanes=e.childLanes,t.lanes=e.lanes,t.child=e.child,t.memoizedProps=e.memoizedProps,t.memoizedState=e.memoizedState,t.updateQueue=e.updateQueue,n=e.dependencies,t.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext},t.sibling=e.sibling,t.index=e.index,t.ref=e.ref,t}function Wo(e,n,t,r,i,o){var s=2;if(r=e,typeof e=="function")Dc(e)&&(s=1);else if(typeof e=="string")s=5;else e:switch(e){case sr:return Ft(t.children,i,o,n);case Wu:s=8,i|=8;break;case cl:return e=dn(12,t,n,i|2),e.elementType=cl,e.lanes=o,e;case dl:return e=dn(13,t,n,i),e.elementType=dl,e.lanes=o,e;case pl:return e=dn(19,t,n,i),e.elementType=pl,e.lanes=o,e;case lh:return Zs(t,i,o,n);default:if(typeof e=="object"&&e!==null)switch(e.$$typeof){case sh:s=10;break e;case ah:s=9;break e;case Hu:s=11;break e;case Ku:s=14;break e;case ot:s=16,r=null;break e}throw Error(M(130,e==null?e:typeof e,""))}return n=dn(s,t,n,i),n.elementType=e,n.type=r,n.lanes=o,n}function Ft(e,n,t,r){return e=dn(7,e,r,n),e.lanes=t,e}function Zs(e,n,t,r){return e=dn(22,e,r,n),e.elementType=lh,e.lanes=t,e.stateNode={isHidden:!1},e}function Ra(e,n,t){return e=dn(6,e,null,n),e.lanes=t,e}function La(e,n,t){return n=dn(4,e.children!==null?e.children:[],e.key,n),n.lanes=t,n.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},n}function eP(e,n,t,r,i){this.tag=n,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=ma(0),this.expirationTimes=ma(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=ma(0),this.identifierPrefix=r,this.onRecoverableError=i,this.mutableSourceEagerHydrationData=null}function Tc(e,n,t,r,i,o,s,a,l){return e=new eP(e,n,t,a,l),n===1?(n=1,o===!0&&(n|=8)):n=0,o=dn(3,null,null,n),e.current=o,o.stateNode=e,o.memoizedState={element:r,isDehydrated:t,cache:null,transitions:null,pendingSuspenseBoundaries:null},cc(o),e}function nP(e,n,t){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:or,key:r==null?null:""+r,children:e,containerInfo:n,implementation:t}}function Yg(e){if(!e)return bt;e=e._reactInternals;e:{if(Qt(e)!==e||e.tag!==1)throw Error(M(170));var n=e;do{switch(n.tag){case 3:n=n.stateNode.context;break e;case 1:if(qe(n.type)){n=n.stateNode.__reactInternalMemoizedMergedChildContext;break e}}n=n.return}while(n!==null);throw Error(M(171))}if(e.tag===1){var t=e.type;if(qe(t))return Yh(e,t,n)}return n}function ey(e,n,t,r,i,o,s,a,l){return e=Tc(t,r,!0,e,i,o,s,a,l),e.context=Yg(null),t=e.current,r=_e(),i=St(t),o=Zn(r,i),o.callback=n??null,gt(t,o,i),e.current.lanes=i,Xi(e,i,r),$e(e,r),e}function Xs(e,n,t,r){var i=n.current,o=_e(),s=St(i);return t=Yg(t),n.context===null?n.context=t:n.pendingContext=t,n=Zn(o,s),n.payload={element:e},r=r===void 0?null:r,r!==null&&(n.callback=r),e=gt(i,n,s),e!==null&&(Dn(e,i,s,o),Vo(e,i,s)),s}function ks(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function Mp(e,n){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var t=e.retryLane;e.retryLane=t!==0&&t<n?t:n}}function xc(e,n){Mp(e,n),(e=e.alternate)&&Mp(e,n)}function tP(){return null}var ny=typeof reportError=="function"?reportError:function(e){console.error(e)};function Ic(e){this._internalRoot=e}Qs.prototype.render=Ic.prototype.render=function(e){var n=this._internalRoot;if(n===null)throw Error(M(409));Xs(e,n,null,null)};Qs.prototype.unmount=Ic.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var n=e.containerInfo;Zt(function(){Xs(null,e,null,null)}),n[Qn]=null}};function Qs(e){this._internalRoot=e}Qs.prototype.unstable_scheduleHydration=function(e){if(e){var n=zh();e={blockedOn:null,target:e,priority:n};for(var t=0;t<at.length&&n!==0&&n<at[t].priority;t++);at.splice(t,0,e),t===0&&Lh(e)}};function Ec(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function Js(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==" react-mount-point-unstable "))}function zp(){}function rP(e,n,t,r,i){if(i){if(typeof r=="function"){var o=r;r=function(){var u=ks(s);o.call(u)}}var s=ey(n,r,e,0,null,!1,!1,"",zp);return e._reactRootContainer=s,e[Qn]=s.current,Li(e.nodeType===8?e.parentNode:e),Zt(),s}for(;i=e.lastChild;)e.removeChild(i);if(typeof r=="function"){var a=r;r=function(){var u=ks(l);a.call(u)}}var l=Tc(e,0,!1,null,null,!1,!1,"",zp);return e._reactRootContainer=l,e[Qn]=l.current,Li(e.nodeType===8?e.parentNode:e),Zt(function(){Xs(n,l,t,r)}),l}function Ys(e,n,t,r,i){var o=t._reactRootContainer;if(o){var s=o;if(typeof i=="function"){var a=i;i=function(){var l=ks(s);a.call(l)}}Xs(n,s,e,i)}else s=rP(t,n,e,i,r);return ks(s)}Eh=function(e){switch(e.tag){case 3:var n=e.stateNode;if(n.current.memoizedState.isDehydrated){var t=ai(n.pendingLanes);t!==0&&(Zu(n,t|1),$e(n,ye()),!(X&6)&&(Lr=ye()+500,Dt()))}break;case 13:Zt(function(){var r=Jn(e,1);if(r!==null){var i=_e();Dn(r,e,1,i)}}),xc(e,1)}};Xu=function(e){if(e.tag===13){var n=Jn(e,134217728);if(n!==null){var t=_e();Dn(n,e,134217728,t)}xc(e,134217728)}};Mh=function(e){if(e.tag===13){var n=St(e),t=Jn(e,n);if(t!==null){var r=_e();Dn(t,e,n,r)}xc(e,n)}};zh=function(){return ee};Rh=function(e,n){var t=ee;try{return ee=e,n()}finally{ee=t}};Pl=function(e,n,t){switch(n){case"input":if(hl(e,t),n=t.name,t.type==="radio"&&n!=null){for(t=e;t.parentNode;)t=t.parentNode;for(t=t.querySelectorAll("input[name="+JSON.stringify(""+n)+'][type="radio"]'),n=0;n<t.length;n++){var r=t[n];if(r!==e&&r.form===e.form){var i=js(r);if(!i)throw Error(M(90));ch(r),hl(r,i)}}}break;case"textarea":ph(e,t);break;case"select":n=t.value,n!=null&&Cr(e,!!t.multiple,n,!1)}};vh=Ac;Ch=Zt;var iP={usingClientEntryPoint:!1,Events:[Ji,cr,js,yh,Sh,Ac]},ei={findFiberByHostInstance:Gt,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},oP={bundleType:ei.bundleType,version:ei.version,rendererPackageName:ei.rendererPackageName,rendererConfig:ei.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:et.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=Ah(e),e===null?null:e.stateNode},findFiberByHostInstance:ei.findFiberByHostInstance||tP,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){var wo=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!wo.isDisabled&&wo.supportsFiber)try{Os=wo.inject(oP),Bn=wo}catch{}}sn.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=iP;sn.createPortal=function(e,n){var t=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!Ec(n))throw Error(M(200));return nP(e,n,null,t)};sn.createRoot=function(e,n){if(!Ec(e))throw Error(M(299));var t=!1,r="",i=ny;return n!=null&&(n.unstable_strictMode===!0&&(t=!0),n.identifierPrefix!==void 0&&(r=n.identifierPrefix),n.onRecoverableError!==void 0&&(i=n.onRecoverableError)),n=Tc(e,1,!1,null,null,t,!1,r,i),e[Qn]=n.current,Li(e.nodeType===8?e.parentNode:e),new Ic(n)};sn.findDOMNode=function(e){if(e==null)return null;if(e.nodeType===1)return e;var n=e._reactInternals;if(n===void 0)throw typeof e.render=="function"?Error(M(188)):(e=Object.keys(e).join(","),Error(M(268,e)));return e=Ah(n),e=e===null?null:e.stateNode,e};sn.flushSync=function(e){return Zt(e)};sn.hydrate=function(e,n,t){if(!Js(n))throw Error(M(200));return Ys(null,e,n,!0,t)};sn.hydrateRoot=function(e,n,t){if(!Ec(e))throw Error(M(405));var r=t!=null&&t.hydratedSources||null,i=!1,o="",s=ny;if(t!=null&&(t.unstable_strictMode===!0&&(i=!0),t.identifierPrefix!==void 0&&(o=t.identifierPrefix),t.onRecoverableError!==void 0&&(s=t.onRecoverableError)),n=ey(n,null,e,1,t??null,i,!1,o,s),e[Qn]=n.current,Li(e),r)for(e=0;e<r.length;e++)t=r[e],i=t._getVersion,i=i(t._source),n.mutableSourceEagerHydrationData==null?n.mutableSourceEagerHydrationData=[t,i]:n.mutableSourceEagerHydrationData.push(t,i);return new Qs(n)};sn.render=function(e,n,t){if(!Js(n))throw Error(M(200));return Ys(null,e,n,!1,t)};sn.unmountComponentAtNode=function(e){if(!Js(e))throw Error(M(40));return e._reactRootContainer?(Zt(function(){Ys(null,null,e,!1,function(){e._reactRootContainer=null,e[Qn]=null})}),!0):!1};sn.unstable_batchedUpdates=Ac;sn.unstable_renderSubtreeIntoContainer=function(e,n,t,r){if(!Js(t))throw Error(M(200));if(e==null||e._reactInternals===void 0)throw Error(M(38));return Ys(e,n,t,!1,r)};sn.version="18.3.1-next-f1338f8080-20240426";function ty(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(ty)}catch(e){console.error(e)}}ty(),th.exports=sn;var sP=th.exports,ry,Rp=sP;ry=Rp.createRoot,Rp.hydrateRoot;/**
 * @license lucide-react v1.17.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iy=(...e)=>e.filter((n,t,r)=>!!n&&n.trim()!==""&&r.indexOf(n)===t).join(" ").trim();/**
 * @license lucide-react v1.17.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const aP=e=>e.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase();/**
 * @license lucide-react v1.17.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lP=e=>e.replace(/^([A-Z])|[\s-_]+(\w)/g,(n,t,r)=>r?r.toUpperCase():t.toLowerCase());/**
 * @license lucide-react v1.17.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lp=e=>{const n=lP(e);return n.charAt(0).toUpperCase()+n.slice(1)};/**
 * @license lucide-react v1.17.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Na={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v1.17.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uP=e=>{for(const n in e)if(n.startsWith("aria-")||n==="role"||n==="title")return!0;return!1},cP=N.createContext({}),dP=()=>N.useContext(cP),pP=N.forwardRef(({color:e,size:n,strokeWidth:t,absoluteStrokeWidth:r,className:i="",children:o,iconNode:s,...a},l)=>{const{size:u=24,strokeWidth:c=2,absoluteStrokeWidth:d=!1,color:p="currentColor",className:f=""}=dP()??{},h=r??d?Number(t??c)*24/Number(n??u):t??c;return N.createElement("svg",{ref:l,...Na,width:n??u??Na.width,height:n??u??Na.height,stroke:e??p,strokeWidth:h,className:iy("lucide",f,i),...!o&&!uP(a)&&{"aria-hidden":"true"},...a},[...s.map(([S,A])=>N.createElement(S,A)),...Array.isArray(o)?o:[o]])});/**
 * @license lucide-react v1.17.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tt=(e,n)=>{const t=N.forwardRef(({className:r,...i},o)=>N.createElement(pP,{ref:o,iconNode:n,className:iy(`lucide-${aP(Lp(e))}`,`lucide-${e}`,r),...i}));return t.displayName=Lp(e),t};/**
 * @license lucide-react v1.17.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fP=[["path",{d:"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",key:"1oefj6"}],["path",{d:"M14 2v5a1 1 0 0 0 1 1h5",key:"wfsgrz"}],["path",{d:"M10 9H8",key:"b1mrlr"}],["path",{d:"M16 13H8",key:"t4e002"}],["path",{d:"M16 17H8",key:"z1uh3a"}]],mP=Tt("file-text",fP);/**
 * @license lucide-react v1.17.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hP=[["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}],["line",{x1:"3",x2:"9",y1:"12",y2:"12",key:"1dyftd"}],["line",{x1:"15",x2:"21",y1:"12",y2:"12",key:"oup4p8"}]],gP=Tt("git-commit-horizontal",hP);/**
 * @license lucide-react v1.17.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yP=[["rect",{width:"7",height:"7",x:"3",y:"3",rx:"1",key:"1g98yp"}],["rect",{width:"7",height:"7",x:"14",y:"3",rx:"1",key:"6d4xhi"}],["rect",{width:"7",height:"7",x:"14",y:"14",rx:"1",key:"nxv5o0"}],["rect",{width:"7",height:"7",x:"3",y:"14",rx:"1",key:"1bb6yr"}]],SP=Tt("layout-grid",yP);/**
 * @license lucide-react v1.17.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vP=[["path",{d:"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71",key:"1cjeqo"}],["path",{d:"M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",key:"19qd67"}]],CP=Tt("link",vP);/**
 * @license lucide-react v1.17.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bP=[["path",{d:"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2",key:"143wyd"}],["path",{d:"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6",key:"1itne7"}],["rect",{x:"6",y:"14",width:"12",height:"8",rx:"1",key:"1ue0tg"}]],PP=Tt("printer",bP);/**
 * @license lucide-react v1.17.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const AP=[["path",{d:"m21 21-4.34-4.34",key:"14j7rj"}],["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}]],Np=Tt("search",AP);/**
 * @license lucide-react v1.17.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wP=[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]],kP=Tt("shield-check",wP);/**
 * @license lucide-react v1.17.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const DP=[["path",{d:"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2",key:"975kel"}],["circle",{cx:"12",cy:"7",r:"4",key:"17ys0d"}]],TP=Tt("user",DP),Mc=N.createContext({});function zc(e){const n=N.useRef(null);return n.current===null&&(n.current=e()),n.current}const xP=typeof window<"u",oy=xP?N.useLayoutEffect:N.useEffect,ea=N.createContext(null);function Rc(e,n){e.indexOf(n)===-1&&e.push(n)}function Ds(e,n){const t=e.indexOf(n);t>-1&&e.splice(t,1)}const _n=(e,n,t)=>t>n?n:t<e?e:t;let Lc=()=>{};const Pt={},sy=e=>/^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e),ay=e=>typeof e=="object"&&e!==null,ly=e=>/^0[^.\s]+$/u.test(e);function uy(e){let n;return()=>(n===void 0&&(n=e()),n)}const mn=e=>e,eo=(...e)=>e.reduce((n,t)=>r=>t(n(r))),ji=(e,n,t)=>{const r=n-e;return r?(t-e)/r:1};class Nc{constructor(){this.subscriptions=[]}add(n){return Rc(this.subscriptions,n),()=>Ds(this.subscriptions,n)}notify(n,t,r){const i=this.subscriptions.length;if(i)if(i===1)this.subscriptions[0](n,t,r);else for(let o=0;o<i;o++){const s=this.subscriptions[o];s&&s(n,t,r)}}getSize(){return this.subscriptions.length}clear(){this.subscriptions.length=0}}const rn=e=>e*1e3,pn=e=>e/1e3,cy=(e,n)=>n?e*(1e3/n):0,dy=(e,n,t)=>(((1-3*t+3*n)*e+(3*t-6*n))*e+3*n)*e,IP=1e-7,EP=12;function MP(e,n,t,r,i){let o,s,a=0;do s=n+(t-n)/2,o=dy(s,r,i)-e,o>0?t=s:n=s;while(Math.abs(o)>IP&&++a<EP);return s}function no(e,n,t,r){if(e===n&&t===r)return mn;const i=o=>MP(o,0,1,e,t);return o=>o===0||o===1?o:dy(i(o),n,r)}const py=e=>n=>n<=.5?e(2*n)/2:(2-e(2*(1-n)))/2,fy=e=>n=>1-e(1-n),my=no(.33,1.53,.69,.99),Gc=fy(my),hy=py(Gc),gy=e=>e>=1?1:(e*=2)<1?.5*Gc(e):.5*(2-Math.pow(2,-10*(e-1))),Bc=e=>1-Math.sin(Math.acos(e)),yy=fy(Bc),Sy=py(Bc),zP=no(.42,0,1,1),RP=no(0,0,.58,1),vy=no(.42,0,.58,1),LP=e=>Array.isArray(e)&&typeof e[0]!="number",Cy=e=>Array.isArray(e)&&typeof e[0]=="number",NP={linear:mn,easeIn:zP,easeInOut:vy,easeOut:RP,circIn:Bc,circInOut:Sy,circOut:yy,backIn:Gc,backInOut:hy,backOut:my,anticipate:gy},GP=e=>typeof e=="string",Gp=e=>{if(Cy(e)){Lc(e.length===4);const[n,t,r,i]=e;return no(n,t,r,i)}else if(GP(e))return NP[e];return e},ko=["setup","read","resolveKeyframes","preUpdate","update","preRender","render","postRender"];function BP(e,n){let t=new Set,r=new Set,i=!1,o=!1;const s=new WeakSet;let a={delta:0,timestamp:0,isProcessing:!1};function l(c){s.has(c)&&(u.schedule(c),e()),c(a)}const u={schedule:(c,d=!1,p=!1)=>{const h=p&&i?t:r;return d&&s.add(c),h.add(c),c},cancel:c=>{r.delete(c),s.delete(c)},process:c=>{if(a=c,i){o=!0;return}i=!0;const d=t;t=r,r=d,t.forEach(l),t.clear(),i=!1,o&&(o=!1,u.process(c))}};return u}const VP=40;function by(e,n){let t=!1,r=!0;const i={delta:0,timestamp:0,isProcessing:!1},o=()=>t=!0,s=ko.reduce((y,b)=>(y[b]=BP(o),y),{}),{setup:a,read:l,resolveKeyframes:u,preUpdate:c,update:d,preRender:p,render:f,postRender:h}=s,S=()=>{const y=Pt.useManualTiming,b=y?i.timestamp:performance.now();t=!1,y||(i.delta=r?1e3/60:Math.max(Math.min(b-i.timestamp,VP),1)),i.timestamp=b,i.isProcessing=!0,a.process(i),l.process(i),u.process(i),c.process(i),d.process(i),p.process(i),f.process(i),h.process(i),i.isProcessing=!1,t&&n&&(r=!1,e(S))},A=()=>{t=!0,r=!0,i.isProcessing||e(S)};return{schedule:ko.reduce((y,b)=>{const k=s[b];return y[b]=(P,T=!1,D=!1)=>(t||A(),k.schedule(P,T,D)),y},{}),cancel:y=>{for(let b=0;b<ko.length;b++)s[ko[b]].cancel(y)},state:i,steps:s}}const{schedule:re,cancel:At,state:xe,steps:Ga}=by(typeof requestAnimationFrame<"u"?requestAnimationFrame:mn,!0);let Ho;function OP(){Ho=void 0}const Ve={now:()=>(Ho===void 0&&Ve.set(xe.isProcessing||Pt.useManualTiming?xe.timestamp:performance.now()),Ho),set:e=>{Ho=e,queueMicrotask(OP)}},Py=e=>n=>typeof n=="string"&&n.startsWith(e),Ay=Py("--"),_P=Py("var(--"),Vc=e=>_P(e)?UP.test(e.split("/*")[0].trim()):!1,UP=/var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;function Bp(e){return typeof e!="string"?!1:e.split("/*")[0].includes("var(--")}const _r={test:e=>typeof e=="number",parse:parseFloat,transform:e=>e},Wi={..._r,transform:e=>_n(0,1,e)},Do={..._r,default:1},vi=e=>Math.round(e*1e5)/1e5,Oc=/-?(?:\d+(?:\.\d+)?|\.\d+)/gu;function FP(e){return e==null}const jP=/^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu,_c=(e,n)=>t=>!!(typeof t=="string"&&jP.test(t)&&t.startsWith(e)||n&&!FP(t)&&Object.prototype.hasOwnProperty.call(t,n)),wy=(e,n,t)=>r=>{if(typeof r!="string")return r;const[i,o,s,a]=r.match(Oc);return{[e]:parseFloat(i),[n]:parseFloat(o),[t]:parseFloat(s),alpha:a!==void 0?parseFloat(a):1}},WP=e=>_n(0,255,e),Ba={..._r,transform:e=>Math.round(WP(e))},Ot={test:_c("rgb","red"),parse:wy("red","green","blue"),transform:({red:e,green:n,blue:t,alpha:r=1})=>"rgba("+Ba.transform(e)+", "+Ba.transform(n)+", "+Ba.transform(t)+", "+vi(Wi.transform(r))+")"};function HP(e){let n="",t="",r="",i="";return e.length>5?(n=e.substring(1,3),t=e.substring(3,5),r=e.substring(5,7),i=e.substring(7,9)):(n=e.substring(1,2),t=e.substring(2,3),r=e.substring(3,4),i=e.substring(4,5),n+=n,t+=t,r+=r,i+=i),{red:parseInt(n,16),green:parseInt(t,16),blue:parseInt(r,16),alpha:i?parseInt(i,16)/255:1}}const nu={test:_c("#"),parse:HP,transform:Ot.transform},to=e=>({test:n=>typeof n=="string"&&n.endsWith(e)&&n.split(" ").length===1,parse:parseFloat,transform:n=>`${n}${e}`}),Wn=to("deg"),On=to("%"),_=to("px"),KP=to("vh"),qP=to("vw"),Vp={...On,parse:e=>On.parse(e)/100,transform:e=>On.transform(e*100)},yr={test:_c("hsl","hue"),parse:wy("hue","saturation","lightness"),transform:({hue:e,saturation:n,lightness:t,alpha:r=1})=>"hsla("+Math.round(e)+", "+On.transform(vi(n))+", "+On.transform(vi(t))+", "+vi(Wi.transform(r))+")"},ve={test:e=>Ot.test(e)||nu.test(e)||yr.test(e),parse:e=>Ot.test(e)?Ot.parse(e):yr.test(e)?yr.parse(e):nu.parse(e),transform:e=>typeof e=="string"?e:e.hasOwnProperty("red")?Ot.transform(e):yr.transform(e),getAnimatableNone:e=>{const n=ve.parse(e);return n.alpha=0,ve.transform(n)}},$P=/(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;function ZP(e){var n,t;return isNaN(e)&&typeof e=="string"&&(((n=e.match(Oc))==null?void 0:n.length)||0)+(((t=e.match($P))==null?void 0:t.length)||0)>0}const ky="number",Dy="color",XP="var",QP="var(",Op="${}",JP=/var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;function Nr(e){const n=e.toString(),t=[],r={color:[],number:[],var:[]},i=[];let o=0;const a=n.replace(JP,l=>(ve.test(l)?(r.color.push(o),i.push(Dy),t.push(ve.parse(l))):l.startsWith(QP)?(r.var.push(o),i.push(XP),t.push(l)):(r.number.push(o),i.push(ky),t.push(parseFloat(l))),++o,Op)).split(Op);return{values:t,split:a,indexes:r,types:i}}function YP(e){return Nr(e).values}function Ty({split:e,types:n}){const t=e.length;return r=>{let i="";for(let o=0;o<t;o++)if(i+=e[o],r[o]!==void 0){const s=n[o];s===ky?i+=vi(r[o]):s===Dy?i+=ve.transform(r[o]):i+=r[o]}return i}}function eA(e){return Ty(Nr(e))}const nA=e=>typeof e=="number"?0:ve.test(e)?ve.getAnimatableNone(e):e,tA=(e,n)=>typeof e=="number"?n!=null&&n.trim().endsWith("/")?e:0:nA(e);function rA(e){const n=Nr(e);return Ty(n)(n.values.map((r,i)=>tA(r,n.split[i])))}const Tn={test:ZP,parse:YP,createTransformer:eA,getAnimatableNone:rA};function Va(e,n,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?e+(n-e)*6*t:t<1/2?n:t<2/3?e+(n-e)*(2/3-t)*6:e}function iA({hue:e,saturation:n,lightness:t,alpha:r}){e/=360,n/=100,t/=100;let i=0,o=0,s=0;if(!n)i=o=s=t;else{const a=t<.5?t*(1+n):t+n-t*n,l=2*t-a;i=Va(l,a,e+1/3),o=Va(l,a,e),s=Va(l,a,e-1/3)}return{red:Math.round(i*255),green:Math.round(o*255),blue:Math.round(s*255),alpha:r}}function Ts(e,n){return t=>t>0?n:e}const te=(e,n,t)=>e+(n-e)*t,Oa=(e,n,t)=>{const r=e*e,i=t*(n*n-r)+r;return i<0?0:Math.sqrt(i)},oA=[nu,Ot,yr],sA=e=>oA.find(n=>n.test(e));function _p(e){const n=sA(e);if(!n)return!1;let t=n.parse(e);return n===yr&&(t=iA(t)),t}const Up=(e,n)=>{const t=_p(e),r=_p(n);if(!t||!r)return Ts(e,n);const i={...t};return o=>(i.red=Oa(t.red,r.red,o),i.green=Oa(t.green,r.green,o),i.blue=Oa(t.blue,r.blue,o),i.alpha=te(t.alpha,r.alpha,o),Ot.transform(i))},tu=new Set(["none","hidden"]);function aA(e,n){return tu.has(e)?t=>t<=0?e:n:t=>t>=1?n:e}function lA(e,n){return t=>te(e,n,t)}function Uc(e){return typeof e=="number"?lA:typeof e=="string"?Vc(e)?Ts:ve.test(e)?Up:dA:Array.isArray(e)?xy:typeof e=="object"?ve.test(e)?Up:uA:Ts}function xy(e,n){const t=[...e],r=t.length,i=e.map((o,s)=>Uc(o)(o,n[s]));return o=>{for(let s=0;s<r;s++)t[s]=i[s](o);return t}}function uA(e,n){const t={...e,...n},r={};for(const i in t)e[i]!==void 0&&n[i]!==void 0&&(r[i]=Uc(e[i])(e[i],n[i]));return i=>{for(const o in r)t[o]=r[o](i);return t}}function cA(e,n){const t=[],r={color:0,var:0,number:0};for(let i=0;i<n.values.length;i++){const o=n.types[i],s=e.indexes[o][r[o]],a=e.values[s]??0;t[i]=a,r[o]++}return t}const dA=(e,n)=>{const t=Tn.createTransformer(n),r=Nr(e),i=Nr(n);return r.indexes.var.length===i.indexes.var.length&&r.indexes.color.length===i.indexes.color.length&&r.indexes.number.length>=i.indexes.number.length?tu.has(e)&&!i.values.length||tu.has(n)&&!r.values.length?aA(e,n):eo(xy(cA(r,i),i.values),t):Ts(e,n)};function Iy(e,n,t){return typeof e=="number"&&typeof n=="number"&&typeof t=="number"?te(e,n,t):Uc(e)(e,n)}const pA=e=>{const n=({timestamp:t})=>e(t);return{start:(t=!0)=>re.update(n,t),stop:()=>At(n),now:()=>xe.isProcessing?xe.timestamp:Ve.now()}},Ey=(e,n,t=10)=>{let r="";const i=Math.max(Math.round(n/t),2);for(let o=0;o<i;o++)r+=Math.round(e(o/(i-1))*1e4)/1e4+", ";return`linear(${r.substring(0,r.length-2)})`},xs=2e4;function Fc(e){let n=0;const t=50;let r=e.next(n);for(;!r.done&&n<xs;)n+=t,r=e.next(n);return n>=xs?1/0:n}function fA(e,n=100,t){const r=t({...e,keyframes:[0,n]}),i=Math.min(Fc(r),xs);return{type:"keyframes",ease:o=>r.next(i*o).value/n,duration:pn(i)}}const he={stiffness:100,damping:10,mass:1,velocity:0,duration:800,bounce:.3,visualDuration:.3,restSpeed:{granular:.01,default:2},restDelta:{granular:.005,default:.5},minDuration:.01,maxDuration:10,minDamping:.05,maxDamping:1};function ru(e,n){return e*Math.sqrt(1-n*n)}const mA=12;function hA(e,n,t){let r=t;for(let i=1;i<mA;i++)r=r-e(r)/n(r);return r}const _a=.001;function gA({duration:e=he.duration,bounce:n=he.bounce,velocity:t=he.velocity,mass:r=he.mass}){let i,o,s=1-n;s=_n(he.minDamping,he.maxDamping,s),e=_n(he.minDuration,he.maxDuration,pn(e)),s<1?(i=u=>{const c=u*s,d=c*e,p=c-t,f=ru(u,s),h=Math.exp(-d);return _a-p/f*h},o=u=>{const d=u*s*e,p=d*t+t,f=Math.pow(s,2)*Math.pow(u,2)*e,h=Math.exp(-d),S=ru(Math.pow(u,2),s);return(-i(u)+_a>0?-1:1)*((p-f)*h)/S}):(i=u=>{const c=Math.exp(-u*e),d=(u-t)*e+1;return-_a+c*d},o=u=>{const c=Math.exp(-u*e),d=(t-u)*(e*e);return c*d});const a=5/e,l=hA(i,o,a);if(e=rn(e),isNaN(l))return{stiffness:he.stiffness,damping:he.damping,duration:e};{const u=Math.pow(l,2)*r;return{stiffness:u,damping:s*2*Math.sqrt(r*u),duration:e}}}const yA=["duration","bounce"],SA=["stiffness","damping","mass"];function Fp(e,n){return n.some(t=>e[t]!==void 0)}function vA(e){let n={velocity:he.velocity,stiffness:he.stiffness,damping:he.damping,mass:he.mass,isResolvedFromDuration:!1,...e};if(!Fp(e,SA)&&Fp(e,yA))if(n.velocity=0,e.visualDuration){const t=e.visualDuration,r=2*Math.PI/(t*1.2),i=r*r,o=2*_n(.05,1,1-(e.bounce||0))*Math.sqrt(i);n={...n,mass:he.mass,stiffness:i,damping:o}}else{const t=gA({...e,velocity:0});n={...n,...t,mass:he.mass},n.isResolvedFromDuration=!0}return n}function Is(e=he.visualDuration,n=he.bounce){const t=typeof e!="object"?{visualDuration:e,keyframes:[0,1],bounce:n}:e;let{restSpeed:r,restDelta:i}=t;const o=t.keyframes[0],s=t.keyframes[t.keyframes.length-1],a={done:!1,value:o},{stiffness:l,damping:u,mass:c,duration:d,velocity:p,isResolvedFromDuration:f}=vA({...t,velocity:-pn(t.velocity||0)}),h=p||0,S=u/(2*Math.sqrt(l*c)),A=s-o,m=pn(Math.sqrt(l/c)),g=Math.abs(A)<5;r||(r=g?he.restSpeed.granular:he.restSpeed.default),i||(i=g?he.restDelta.granular:he.restDelta.default);let y,b,k,P,T,D;if(S<1)k=ru(m,S),P=(h+S*m*A)/k,y=I=>{const L=Math.exp(-S*m*I);return s-L*(P*Math.sin(k*I)+A*Math.cos(k*I))},T=S*m*P+A*k,D=S*m*A-P*k,b=I=>Math.exp(-S*m*I)*(T*Math.sin(k*I)+D*Math.cos(k*I));else if(S===1){y=L=>s-Math.exp(-m*L)*(A+(h+m*A)*L);const I=h+m*A;b=L=>Math.exp(-m*L)*(m*I*L-h)}else{const I=m*Math.sqrt(S*S-1);y=Z=>{const F=Math.exp(-S*m*Z),Q=Math.min(I*Z,300);return s-F*((h+S*m*A)*Math.sinh(Q)+I*A*Math.cosh(Q))/I};const L=(h+S*m*A)/I,B=S*m*L-A*I,H=S*m*A-L*I;b=Z=>{const F=Math.exp(-S*m*Z),Q=Math.min(I*Z,300);return F*(B*Math.sinh(Q)+H*Math.cosh(Q))}}const R={calculatedDuration:f&&d||null,velocity:I=>rn(b(I)),next:I=>{if(!f&&S<1){const B=Math.exp(-S*m*I),H=Math.sin(k*I),Z=Math.cos(k*I),F=s-B*(P*H+A*Z),Q=rn(B*(T*H+D*Z));return a.done=Math.abs(Q)<=r&&Math.abs(s-F)<=i,a.value=a.done?s:F,a}const L=y(I);if(f)a.done=I>=d;else{const B=rn(b(I));a.done=Math.abs(B)<=r&&Math.abs(s-L)<=i}return a.value=a.done?s:L,a},toString:()=>{const I=Math.min(Fc(R),xs),L=Ey(B=>R.next(I*B).value,I,30);return I+"ms "+L},toTransition:()=>{}};return R}Is.applyToOptions=e=>{const n=fA(e,100,Is);return e.ease=n.ease,e.duration=rn(n.duration),e.type="keyframes",e};const CA=5;function My(e,n,t){const r=Math.max(n-CA,0);return cy(t-e(r),n-r)}function iu({keyframes:e,velocity:n=0,power:t=.8,timeConstant:r=325,bounceDamping:i=10,bounceStiffness:o=500,modifyTarget:s,min:a,max:l,restDelta:u=.5,restSpeed:c}){const d=e[0],p={done:!1,value:d},f=D=>a!==void 0&&D<a||l!==void 0&&D>l,h=D=>a===void 0?l:l===void 0||Math.abs(a-D)<Math.abs(l-D)?a:l;let S=t*n;const A=d+S,m=s===void 0?A:s(A);m!==A&&(S=m-d);const g=D=>-S*Math.exp(-D/r),y=D=>m+g(D),b=D=>{const R=g(D),I=y(D);p.done=Math.abs(R)<=u,p.value=p.done?m:I};let k,P;const T=D=>{f(p.value)&&(k=D,P=Is({keyframes:[p.value,h(p.value)],velocity:My(y,D,p.value),damping:i,stiffness:o,restDelta:u,restSpeed:c}))};return T(0),{calculatedDuration:null,next:D=>{let R=!1;return!P&&k===void 0&&(R=!0,b(D),T(D)),k!==void 0&&D>=k?P.next(D-k):(!R&&b(D),p)}}}function bA(e,n,t){const r=[],i=t||Pt.mix||Iy,o=e.length-1;for(let s=0;s<o;s++){let a=i(e[s],e[s+1]);if(n){const l=Array.isArray(n)?n[s]||mn:n;a=eo(l,a)}r.push(a)}return r}function PA(e,n,{clamp:t=!0,ease:r,mixer:i}={}){const o=e.length;if(Lc(o===n.length),o===1)return()=>n[0];if(o===2&&n[0]===n[1])return()=>n[1];const s=e[0]===e[1];e[0]>e[o-1]&&(e=[...e].reverse(),n=[...n].reverse());const a=bA(n,r,i),l=a.length,u=c=>{if(s&&c<e[0])return n[0];let d=0;if(l>1)for(;d<e.length-2&&!(c<e[d+1]);d++);const p=ji(e[d],e[d+1],c);return a[d](p)};return t?c=>u(_n(e[0],e[o-1],c)):u}function AA(e,n){const t=e[e.length-1];for(let r=1;r<=n;r++){const i=ji(0,n,r);e.push(te(t,1,i))}}function wA(e){const n=[0];return AA(n,e.length-1),n}function kA(e,n){return e.map(t=>t*n)}function DA(e,n){return e.map(()=>n||vy).splice(0,e.length-1)}function Ci({duration:e=300,keyframes:n,times:t,ease:r="easeInOut"}){const i=LP(r)?r.map(Gp):Gp(r),o={done:!1,value:n[0]},s=kA(t&&t.length===n.length?t:wA(n),e),a=PA(s,n,{ease:Array.isArray(i)?i:DA(n,i)});return{calculatedDuration:e,next:l=>(o.value=a(l),o.done=l>=e,o)}}const TA=e=>e!==null;function na(e,{repeat:n,repeatType:t="loop"},r,i=1){const o=e.filter(TA),a=i<0||n&&t!=="loop"&&n%2===1?0:o.length-1;return!a||r===void 0?o[a]:r}const xA={decay:iu,inertia:iu,tween:Ci,keyframes:Ci,spring:Is};function zy(e){typeof e.type=="string"&&(e.type=xA[e.type])}class jc{constructor(){this.updateFinished()}get finished(){return this._finished}updateFinished(){this._finished=new Promise(n=>{this.resolve=n})}notifyFinished(){this.resolve()}then(n,t){return this.finished.then(n,t)}}const IA=e=>e/100;class Es extends jc{constructor(n){super(),this.state="idle",this.startTime=null,this.isStopped=!1,this.currentTime=0,this.holdTime=null,this.playbackSpeed=1,this.delayState={done:!1,value:void 0},this.stop=()=>{var r,i;const{motionValue:t}=this.options;t&&t.updatedAt!==Ve.now()&&this.tick(Ve.now()),this.isStopped=!0,this.state!=="idle"&&(this.teardown(),(i=(r=this.options).onStop)==null||i.call(r))},this.options=n,this.initAnimation(),this.play(),n.autoplay===!1&&this.pause()}initAnimation(){const{options:n}=this;zy(n);const{type:t=Ci,repeat:r=0,repeatDelay:i=0,repeatType:o,velocity:s=0}=n;let{keyframes:a}=n;const l=t||Ci;l!==Ci&&typeof a[0]!="number"&&(this.mixKeyframes=eo(IA,Iy(a[0],a[1])),a=[0,100]);const u=l({...n,keyframes:a});o==="mirror"&&(this.mirroredGenerator=l({...n,keyframes:[...a].reverse(),velocity:-s})),u.calculatedDuration===null&&(u.calculatedDuration=Fc(u));const{calculatedDuration:c}=u;this.calculatedDuration=c,this.resolvedDuration=c+i,this.totalDuration=this.resolvedDuration*(r+1)-i,this.generator=u}updateTime(n){const t=Math.round(n-this.startTime)*this.playbackSpeed;this.holdTime!==null?this.currentTime=this.holdTime:this.currentTime=t}tick(n,t=!1){const{generator:r,totalDuration:i,mixKeyframes:o,mirroredGenerator:s,resolvedDuration:a,calculatedDuration:l}=this;if(this.startTime===null)return r.next(0);const{delay:u=0,keyframes:c,repeat:d,repeatType:p,repeatDelay:f,type:h,onUpdate:S,finalKeyframe:A}=this.options;this.speed>0?this.startTime=Math.min(this.startTime,n):this.speed<0&&(this.startTime=Math.min(n-i/this.speed,this.startTime)),t?this.currentTime=n:this.updateTime(n);const m=this.currentTime-u*(this.playbackSpeed>=0?1:-1),g=this.playbackSpeed>=0?m<0:m>i;this.currentTime=Math.max(m,0),this.state==="finished"&&this.holdTime===null&&(this.currentTime=i);let y=this.currentTime,b=r;if(d){const D=Math.min(this.currentTime,i)/a;let R=Math.floor(D),I=D%1;!I&&D>=1&&(I=1),I===1&&R--,R=Math.min(R,d+1),!!(R%2)&&(p==="reverse"?(I=1-I,f&&(I-=f/a)):p==="mirror"&&(b=s)),y=_n(0,1,I)*a}let k;g?(this.delayState.value=c[0],k=this.delayState):k=b.next(y),o&&!g&&(k.value=o(k.value));let{done:P}=k;!g&&l!==null&&(P=this.playbackSpeed>=0?this.currentTime>=i:this.currentTime<=0);const T=this.holdTime===null&&(this.state==="finished"||this.state==="running"&&P);return T&&h!==iu&&(k.value=na(c,this.options,A,this.speed)),S&&S(k.value),T&&this.finish(),k}then(n,t){return this.finished.then(n,t)}get duration(){return pn(this.calculatedDuration)}get iterationDuration(){const{delay:n=0}=this.options||{};return this.duration+pn(n)}get time(){return pn(this.currentTime)}set time(n){n=rn(n),this.currentTime=n,this.startTime===null||this.holdTime!==null||this.playbackSpeed===0?this.holdTime=n:this.driver&&(this.startTime=this.driver.now()-n/this.playbackSpeed),this.driver?this.driver.start(!1):(this.startTime=0,this.state="paused",this.holdTime=n,this.tick(n))}getGeneratorVelocity(){const n=this.currentTime;if(n<=0)return this.options.velocity||0;if(this.generator.velocity)return this.generator.velocity(n);const t=this.generator.next(n).value;return My(r=>this.generator.next(r).value,n,t)}get speed(){return this.playbackSpeed}set speed(n){const t=this.playbackSpeed!==n;t&&this.driver&&this.updateTime(Ve.now()),this.playbackSpeed=n,t&&this.driver&&(this.time=pn(this.currentTime))}play(){var i,o;if(this.isStopped)return;const{driver:n=pA,startTime:t}=this.options;this.driver||(this.driver=n(s=>this.tick(s))),(o=(i=this.options).onPlay)==null||o.call(i);const r=this.driver.now();this.state==="finished"?(this.updateFinished(),this.startTime=r):this.holdTime!==null?this.startTime=r-this.holdTime:this.startTime||(this.startTime=t??r),this.state==="finished"&&this.speed<0&&(this.startTime+=this.calculatedDuration),this.holdTime=null,this.state="running",this.driver.start()}pause(){this.state="paused",this.updateTime(Ve.now()),this.holdTime=this.currentTime}complete(){this.state!=="running"&&this.play(),this.state="finished",this.holdTime=null}finish(){var n,t;this.notifyFinished(),this.teardown(),this.state="finished",(t=(n=this.options).onComplete)==null||t.call(n)}cancel(){var n,t;this.holdTime=null,this.startTime=0,this.tick(0),this.teardown(),(t=(n=this.options).onCancel)==null||t.call(n)}teardown(){this.state="idle",this.stopDriver(),this.startTime=this.holdTime=null}stopDriver(){this.driver&&(this.driver.stop(),this.driver=void 0)}sample(n){return this.startTime=0,this.tick(n,!0)}attachTimeline(n){var t;return this.options.allowFlatten&&(this.options.type="keyframes",this.options.ease="linear",this.initAnimation()),(t=this.driver)==null||t.stop(),n.observe(this)}}function EA(e){for(let n=1;n<e.length;n++)e[n]??(e[n]=e[n-1])}const _t=e=>e*180/Math.PI,ou=e=>{const n=_t(Math.atan2(e[1],e[0]));return su(n)},MA={x:4,y:5,translateX:4,translateY:5,scaleX:0,scaleY:3,scale:e=>(Math.abs(e[0])+Math.abs(e[3]))/2,rotate:ou,rotateZ:ou,skewX:e=>_t(Math.atan(e[1])),skewY:e=>_t(Math.atan(e[2])),skew:e=>(Math.abs(e[1])+Math.abs(e[2]))/2},su=e=>(e=e%360,e<0&&(e+=360),e),jp=ou,Wp=e=>Math.sqrt(e[0]*e[0]+e[1]*e[1]),Hp=e=>Math.sqrt(e[4]*e[4]+e[5]*e[5]),zA={x:12,y:13,z:14,translateX:12,translateY:13,translateZ:14,scaleX:Wp,scaleY:Hp,scale:e=>(Wp(e)+Hp(e))/2,rotateX:e=>su(_t(Math.atan2(e[6],e[5]))),rotateY:e=>su(_t(Math.atan2(-e[2],e[0]))),rotateZ:jp,rotate:jp,skewX:e=>_t(Math.atan(e[4])),skewY:e=>_t(Math.atan(e[1])),skew:e=>(Math.abs(e[1])+Math.abs(e[4]))/2};function au(e){return e.includes("scale")?1:0}function lu(e,n){if(!e||e==="none")return au(n);const t=e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);let r,i;if(t)r=zA,i=t;else{const a=e.match(/^matrix\(([-\d.e\s,]+)\)$/u);r=MA,i=a}if(!i)return au(n);const o=r[n],s=i[1].split(",").map(LA);return typeof o=="function"?o(s):s[o]}const RA=(e,n)=>{const{transform:t="none"}=getComputedStyle(e);return lu(t,n)};function LA(e){return parseFloat(e.trim())}const Ur=["transformPerspective","x","y","z","translateX","translateY","translateZ","scale","scaleX","scaleY","rotate","rotateX","rotateY","rotateZ","skew","skewX","skewY"],Fr=new Set([...Ur,"pathRotation"]),Kp=e=>e===_r||e===_,NA=new Set(["x","y","z"]),GA=Ur.filter(e=>!NA.has(e));function BA(e){const n=[];return GA.forEach(t=>{const r=e.getValue(t);r!==void 0&&(n.push([t,r.get()]),r.set(t.startsWith("scale")?1:0))}),n}const dt={width:({x:e},{paddingLeft:n="0",paddingRight:t="0",boxSizing:r})=>{const i=e.max-e.min;return r==="border-box"?i:i-parseFloat(n)-parseFloat(t)},height:({y:e},{paddingTop:n="0",paddingBottom:t="0",boxSizing:r})=>{const i=e.max-e.min;return r==="border-box"?i:i-parseFloat(n)-parseFloat(t)},top:(e,{top:n})=>parseFloat(n),left:(e,{left:n})=>parseFloat(n),bottom:({y:e},{top:n})=>parseFloat(n)+(e.max-e.min),right:({x:e},{left:n})=>parseFloat(n)+(e.max-e.min),x:(e,{transform:n})=>lu(n,"x"),y:(e,{transform:n})=>lu(n,"y")};dt.translateX=dt.x;dt.translateY=dt.y;const jt=new Set;let uu=!1,cu=!1,du=!1;function Ry(){if(cu){const e=Array.from(jt).filter(r=>r.needsMeasurement),n=new Set(e.map(r=>r.element)),t=new Map;n.forEach(r=>{const i=BA(r);i.length&&(t.set(r,i),r.render())}),e.forEach(r=>r.measureInitialState()),n.forEach(r=>{r.render();const i=t.get(r);i&&i.forEach(([o,s])=>{var a;(a=r.getValue(o))==null||a.set(s)})}),e.forEach(r=>r.measureEndState()),e.forEach(r=>{r.suspendedScrollY!==void 0&&window.scrollTo(0,r.suspendedScrollY)})}cu=!1,uu=!1,jt.forEach(e=>e.complete(du)),jt.clear()}function Ly(){jt.forEach(e=>{e.readKeyframes(),e.needsMeasurement&&(cu=!0)})}function VA(){du=!0,Ly(),Ry(),du=!1}class Wc{constructor(n,t,r,i,o,s=!1){this.state="pending",this.isAsync=!1,this.needsMeasurement=!1,this.unresolvedKeyframes=[...n],this.onComplete=t,this.name=r,this.motionValue=i,this.element=o,this.isAsync=s}scheduleResolve(){this.state="scheduled",this.isAsync?(jt.add(this),uu||(uu=!0,re.read(Ly),re.resolveKeyframes(Ry))):(this.readKeyframes(),this.complete())}readKeyframes(){const{unresolvedKeyframes:n,name:t,element:r,motionValue:i}=this;if(n[0]===null){const o=i==null?void 0:i.get(),s=n[n.length-1];if(o!==void 0)n[0]=o;else if(r&&t){const a=r.readValue(t,s);a!=null&&(n[0]=a)}n[0]===void 0&&(n[0]=s),i&&o===void 0&&i.set(n[0])}EA(n)}setFinalKeyframe(){}measureInitialState(){}renderEndStyles(){}measureEndState(){}complete(n=!1){this.state="complete",this.onComplete(this.unresolvedKeyframes,this.finalKeyframe,n),jt.delete(this)}cancel(){this.state==="scheduled"&&(jt.delete(this),this.state="pending")}resume(){this.state==="pending"&&this.scheduleResolve()}}const OA=e=>e.startsWith("--");function Ny(e,n,t){OA(n)?e.style.setProperty(n,t):e.style[n]=t}const _A={};function Gy(e,n){const t=uy(e);return()=>_A[n]??t()}const UA=Gy(()=>window.ScrollTimeline!==void 0,"scrollTimeline"),By=Gy(()=>{try{document.createElement("div").animate({opacity:0},{easing:"linear(0, 1)"})}catch{return!1}return!0},"linearEasing"),ui=([e,n,t,r])=>`cubic-bezier(${e}, ${n}, ${t}, ${r})`,qp={linear:"linear",ease:"ease",easeIn:"ease-in",easeOut:"ease-out",easeInOut:"ease-in-out",circIn:ui([0,.65,.55,1]),circOut:ui([.55,0,1,.45]),backIn:ui([.31,.01,.66,-.59]),backOut:ui([.33,1.53,.69,.99])};function Vy(e,n){if(e)return typeof e=="function"?By()?Ey(e,n):"ease-out":Cy(e)?ui(e):Array.isArray(e)?e.map(t=>Vy(t,n)||qp.easeOut):qp[e]}function FA(e,n,t,{delay:r=0,duration:i=300,repeat:o=0,repeatType:s="loop",ease:a="easeOut",times:l}={},u=void 0){const c={[n]:t};l&&(c.offset=l);const d=Vy(a,i);Array.isArray(d)&&(c.easing=d);const p={delay:r,duration:i,easing:Array.isArray(d)?"linear":d,fill:"both",iterations:o+1,direction:s==="reverse"?"alternate":"normal"};return u&&(p.pseudoElement=u),e.animate(c,p)}function Oy(e){return typeof e=="function"&&"applyToOptions"in e}function jA({type:e,...n}){return Oy(e)&&By()?e.applyToOptions(n):(n.duration??(n.duration=300),n.ease??(n.ease="easeOut"),n)}class _y extends jc{constructor(n){if(super(),this.finishedTime=null,this.isStopped=!1,this.manualStartTime=null,!n)return;const{element:t,name:r,keyframes:i,pseudoElement:o,allowFlatten:s=!1,finalKeyframe:a,onComplete:l}=n;this.isPseudoElement=!!o,this.allowFlatten=s,this.options=n,Lc(typeof n.type!="string");const u=jA(n);this.animation=FA(t,r,i,u,o),u.autoplay===!1&&this.animation.pause(),this.animation.onfinish=()=>{if(this.finishedTime=this.time,!o){const c=na(i,this.options,a,this.speed);this.updateMotionValue&&this.updateMotionValue(c),Ny(t,r,c),this.animation.cancel()}l==null||l(),this.notifyFinished()}}play(){this.isStopped||(this.manualStartTime=null,this.animation.play(),this.state==="finished"&&this.updateFinished())}pause(){this.animation.pause()}complete(){var n,t;(t=(n=this.animation).finish)==null||t.call(n)}cancel(){try{this.animation.cancel()}catch{}}stop(){if(this.isStopped)return;this.isStopped=!0;const{state:n}=this;n==="idle"||n==="finished"||(this.updateMotionValue?this.updateMotionValue():this.commitStyles(),this.isPseudoElement||this.cancel())}commitStyles(){var t,r,i;const n=(t=this.options)==null?void 0:t.element;!this.isPseudoElement&&(n!=null&&n.isConnected)&&((i=(r=this.animation).commitStyles)==null||i.call(r))}get duration(){var t,r;const n=((r=(t=this.animation.effect)==null?void 0:t.getComputedTiming)==null?void 0:r.call(t).duration)||0;return pn(Number(n))}get iterationDuration(){const{delay:n=0}=this.options||{};return this.duration+pn(n)}get time(){return pn(Number(this.animation.currentTime)||0)}set time(n){const t=this.finishedTime!==null;this.manualStartTime=null,this.finishedTime=null,this.animation.currentTime=rn(n),t&&this.animation.pause()}get speed(){return this.animation.playbackRate}set speed(n){n<0&&(this.finishedTime=null),this.animation.playbackRate=n}get state(){return this.finishedTime!==null?"finished":this.animation.playState}get startTime(){return this.manualStartTime??Number(this.animation.startTime)}set startTime(n){this.manualStartTime=this.animation.startTime=n}attachTimeline({timeline:n,rangeStart:t,rangeEnd:r,observe:i}){var o;return this.allowFlatten&&((o=this.animation.effect)==null||o.updateTiming({easing:"linear"})),this.animation.onfinish=null,n&&UA()?(this.animation.timeline=n,t&&(this.animation.rangeStart=t),r&&(this.animation.rangeEnd=r),mn):i(this)}}const Uy={anticipate:gy,backInOut:hy,circInOut:Sy};function WA(e){return e in Uy}function HA(e){typeof e.ease=="string"&&WA(e.ease)&&(e.ease=Uy[e.ease])}const Ua=10;class KA extends _y{constructor(n){HA(n),zy(n),super(n),n.startTime!==void 0&&n.autoplay!==!1&&(this.startTime=n.startTime),this.options=n}updateMotionValue(n){const{motionValue:t,onUpdate:r,onComplete:i,element:o,...s}=this.options;if(!t)return;if(n!==void 0){t.set(n);return}const a=new Es({...s,autoplay:!1}),l=Math.max(Ua,Ve.now()-this.startTime),u=_n(0,Ua,l-Ua),c=a.sample(l).value,{name:d}=this.options;o&&d&&Ny(o,d,c),t.setWithVelocity(a.sample(Math.max(0,l-u)).value,c,u),a.stop()}}const $p=(e,n)=>n==="zIndex"?!1:!!(typeof e=="number"||Array.isArray(e)||typeof e=="string"&&(Tn.test(e)||e==="0")&&!e.startsWith("url("));function qA(e){const n=e[0];if(e.length===1)return!0;for(let t=0;t<e.length;t++)if(e[t]!==n)return!0}function $A(e,n,t,r){const i=e[0];if(i===null)return!1;if(n==="display"||n==="visibility")return!0;const o=e[e.length-1],s=$p(i,n),a=$p(o,n);return!s||!a?!1:qA(e)||(t==="spring"||Oy(t))&&r}function pu(e){e.duration=0,e.type="keyframes"}const Fy=new Set(["opacity","clipPath","filter","transform"]),ZA=/^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;function XA(e){for(let n=0;n<e.length;n++)if(typeof e[n]=="string"&&ZA.test(e[n]))return!0;return!1}const QA=new Set(["color","backgroundColor","outlineColor","fill","stroke","borderColor","borderTopColor","borderRightColor","borderBottomColor","borderLeftColor"]),JA=uy(()=>Object.hasOwnProperty.call(Element.prototype,"animate"));function YA(e){var d;const{motionValue:n,name:t,repeatDelay:r,repeatType:i,damping:o,type:s,keyframes:a}=e;if(!(((d=n==null?void 0:n.owner)==null?void 0:d.current)instanceof HTMLElement))return!1;const{onUpdate:u,transformTemplate:c}=n.owner.getProps();return JA()&&t&&(Fy.has(t)||QA.has(t)&&XA(a))&&(t!=="transform"||!c)&&!u&&!r&&i!=="mirror"&&o!==0&&s!=="inertia"}const e0=40;class n0 extends jc{constructor({autoplay:n=!0,delay:t=0,type:r="keyframes",repeat:i=0,repeatDelay:o=0,repeatType:s="loop",keyframes:a,name:l,motionValue:u,element:c,...d}){var h;super(),this.stop=()=>{var S,A;this._animation&&(this._animation.stop(),(S=this.stopTimeline)==null||S.call(this)),(A=this.keyframeResolver)==null||A.cancel()},this.createdAt=Ve.now();const p={autoplay:n,delay:t,type:r,repeat:i,repeatDelay:o,repeatType:s,name:l,motionValue:u,element:c,...d},f=(c==null?void 0:c.KeyframeResolver)||Wc;this.keyframeResolver=new f(a,(S,A,m)=>this.onKeyframesResolved(S,A,p,!m),l,u,c),(h=this.keyframeResolver)==null||h.scheduleResolve()}onKeyframesResolved(n,t,r,i){var m,g;this.keyframeResolver=void 0;const{name:o,type:s,velocity:a,delay:l,isHandoff:u,onUpdate:c}=r;this.resolvedAt=Ve.now();let d=!0;$A(n,o,s,a)||(d=!1,(Pt.instantAnimations||!l)&&(c==null||c(na(n,r,t))),n[0]=n[n.length-1],pu(r),r.repeat=0);const f={startTime:i?this.resolvedAt?this.resolvedAt-this.createdAt>e0?this.resolvedAt:this.createdAt:this.createdAt:void 0,finalKeyframe:t,...r,keyframes:n},h=d&&!u&&YA(f),S=(g=(m=f.motionValue)==null?void 0:m.owner)==null?void 0:g.current;let A;if(h)try{A=new KA({...f,element:S})}catch{A=new Es(f)}else A=new Es(f);A.finished.then(()=>{this.notifyFinished()}).catch(mn),this.pendingTimeline&&(this.stopTimeline=A.attachTimeline(this.pendingTimeline),this.pendingTimeline=void 0),this._animation=A}get finished(){return this._animation?this.animation.finished:this._finished}then(n,t){return this.finished.finally(n).then(()=>{})}get animation(){var n;return this._animation||((n=this.keyframeResolver)==null||n.resume(),VA()),this._animation}get duration(){return this.animation.duration}get iterationDuration(){return this.animation.iterationDuration}get time(){return this.animation.time}set time(n){this.animation.time=n}get speed(){return this.animation.speed}get state(){return this.animation.state}set speed(n){this.animation.speed=n}get startTime(){return this.animation.startTime}attachTimeline(n){return this._animation?this.stopTimeline=this.animation.attachTimeline(n):this.pendingTimeline=n,()=>this.stop()}play(){this.animation.play()}pause(){this.animation.pause()}complete(){this.animation.complete()}cancel(){var n;this._animation&&this.animation.cancel(),(n=this.keyframeResolver)==null||n.cancel()}}function jy(e,n,t,r=0,i=1){const o=Array.from(e).sort((u,c)=>u.sortNodePosition(c)).indexOf(n),s=e.size,a=(s-1)*r;return typeof t=="function"?t(o,s):i===1?o*r:a-o*r}const Zp=30,t0=e=>!isNaN(parseFloat(e));class r0{constructor(n,t={}){this.canTrackVelocity=null,this.events={},this.updateAndNotify=r=>{var o;const i=Ve.now();if(this.updatedAt!==i&&this.setPrevFrameValue(),this.prev=this.current,this.setCurrent(r),this.current!==this.prev&&((o=this.events.change)==null||o.notify(this.current),this.dependents))for(const s of this.dependents)s.dirty()},this.hasAnimated=!1,this.setCurrent(n),this.owner=t.owner}setCurrent(n){this.current=n,this.updatedAt=Ve.now(),this.canTrackVelocity===null&&n!==void 0&&(this.canTrackVelocity=t0(this.current))}setPrevFrameValue(n=this.current){this.prevFrameValue=n,this.prevUpdatedAt=this.updatedAt}onChange(n){return this.on("change",n)}on(n,t){this.events[n]||(this.events[n]=new Nc);const r=this.events[n].add(t);return n==="change"?()=>{r(),re.read(()=>{this.events.change.getSize()||this.stop()})}:r}clearListeners(){for(const n in this.events)this.events[n].clear()}attach(n,t){this.passiveEffect=n,this.stopPassiveEffect=t}set(n){this.passiveEffect?this.passiveEffect(n,this.updateAndNotify):this.updateAndNotify(n)}setWithVelocity(n,t,r){this.set(t),this.prev=void 0,this.prevFrameValue=n,this.prevUpdatedAt=this.updatedAt-r}jump(n,t=!0){this.updateAndNotify(n),this.prev=n,this.prevUpdatedAt=this.prevFrameValue=void 0,t&&this.stop(),this.stopPassiveEffect&&this.stopPassiveEffect()}dirty(){var n;(n=this.events.change)==null||n.notify(this.current)}addDependent(n){this.dependents||(this.dependents=new Set),this.dependents.add(n)}removeDependent(n){this.dependents&&this.dependents.delete(n)}get(){return this.current}getPrevious(){return this.prev}getVelocity(){const n=Ve.now();if(!this.canTrackVelocity||this.prevFrameValue===void 0||n-this.updatedAt>Zp)return 0;const t=Math.min(this.updatedAt-this.prevUpdatedAt,Zp);return cy(parseFloat(this.current)-parseFloat(this.prevFrameValue),t)}start(n){return this.stop(),new Promise(t=>{this.hasAnimated=!0,this.animation=n(t),this.events.animationStart&&this.events.animationStart.notify()}).then(()=>{this.events.animationComplete&&this.events.animationComplete.notify(),this.clearAnimation()})}stop(){this.animation&&(this.animation.stop(),this.events.animationCancel&&this.events.animationCancel.notify()),this.clearAnimation()}isAnimating(){return!!this.animation}clearAnimation(){delete this.animation}destroy(){var n,t;(n=this.dependents)==null||n.clear(),(t=this.events.destroy)==null||t.notify(),this.clearListeners(),this.stop(),this.stopPassiveEffect&&this.stopPassiveEffect()}}function Gr(e,n){return new r0(e,n)}function Wy(e,n){if(e!=null&&e.inherit&&n){const{inherit:t,...r}=e;return{...n,...r}}return e}function Hc(e,n){const t=(e==null?void 0:e[n])??(e==null?void 0:e.default)??e;return t!==e?Wy(t,e):t}const i0={type:"spring",stiffness:500,damping:25,restSpeed:10},o0=e=>({type:"spring",stiffness:550,damping:e===0?2*Math.sqrt(550):30,restSpeed:10}),s0={type:"keyframes",duration:.8},a0={type:"keyframes",ease:[.25,.1,.35,1],duration:.3},l0=(e,{keyframes:n})=>n.length>2?s0:Fr.has(e)?e.startsWith("scale")?o0(n[1]):i0:a0,u0=new Set(["when","delay","delayChildren","staggerChildren","staggerDirection","repeat","repeatType","repeatDelay","from","elapsed"]);function c0(e){for(const n in e)if(!u0.has(n))return!0;return!1}const Kc=(e,n,t,r={},i,o)=>s=>{const a=Hc(r,e)||{},l=a.delay||r.delay||0;let{elapsed:u=0}=r;u=u-rn(l);const c={keyframes:Array.isArray(t)?t:[null,t],ease:"easeOut",velocity:n.getVelocity(),...a,delay:-u,onUpdate:p=>{n.set(p),a.onUpdate&&a.onUpdate(p)},onComplete:()=>{s(),a.onComplete&&a.onComplete()},name:e,motionValue:n,element:o?void 0:i};c0(a)||Object.assign(c,l0(e,c)),c.duration&&(c.duration=rn(c.duration)),c.repeatDelay&&(c.repeatDelay=rn(c.repeatDelay)),c.from!==void 0&&(c.keyframes[0]=c.from);let d=!1;if((c.type===!1||c.duration===0&&!c.repeatDelay)&&(pu(c),c.delay===0&&(d=!0)),(Pt.instantAnimations||Pt.skipAnimations||i!=null&&i.shouldSkipAnimations||a.skipAnimations)&&(d=!0,pu(c),c.delay=0),c.allowFlatten=!a.type&&!a.ease,d&&!o&&n.get()!==void 0){const p=na(c.keyframes,a);if(p!==void 0){re.update(()=>{c.onUpdate(p),c.onComplete()});return}}return a.isSync?new Es(c):new n0(c)},d0=/^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;function p0(e){const n=d0.exec(e);if(!n)return[,];const[,t,r,i]=n;return[`--${t??r}`,i]}function Hy(e,n,t=1){const[r,i]=p0(e);if(!r)return;const o=window.getComputedStyle(n).getPropertyValue(r);if(o){const s=o.trim();return sy(s)?parseFloat(s):s}return Vc(i)?Hy(i,n,t+1):i}function Xp(e){const n=[{},{}];return e==null||e.values.forEach((t,r)=>{n[0][r]=t.get(),n[1][r]=t.getVelocity()}),n}function qc(e,n,t,r){if(typeof n=="function"){const[i,o]=Xp(r);n=n(t!==void 0?t:e.custom,i,o)}if(typeof n=="string"&&(n=e.variants&&e.variants[n]),typeof n=="function"){const[i,o]=Xp(r);n=n(t!==void 0?t:e.custom,i,o)}return n}function Wt(e,n,t){const r=e.getProps();return qc(r,n,t!==void 0?t:r.custom,e)}const Ky=new Set(["width","height","top","left","right","bottom",...Ur]),fu=e=>Array.isArray(e);function f0(e,n,t){e.hasValue(n)?e.getValue(n).set(t):e.addValue(n,Gr(t))}function m0(e){return fu(e)?e[e.length-1]||0:e}function h0(e,n){const t=Wt(e,n);let{transitionEnd:r={},transition:i={},...o}=t||{};o={...o,...r};for(const s in o){const a=m0(o[s]);f0(e,s,a)}}const Ie=e=>!!(e&&e.getVelocity);function g0(e){return!!(Ie(e)&&e.add)}function mu(e,n){const t=e.getValue("willChange");if(g0(t))return t.add(n);if(!t&&Pt.WillChange){const r=new Pt.WillChange("auto");e.addValue("willChange",r),r.add(n)}}function $c(e){return e.replace(/([A-Z])/g,n=>`-${n.toLowerCase()}`)}const y0="framerAppearId",qy="data-"+$c(y0);function $y(e){return e.props[qy]}function S0({protectedKeys:e,needsAnimating:n},t){const r=e.hasOwnProperty(t)&&n[t]!==!0;return n[t]=!1,r}function Zy(e,n,{delay:t=0,transitionOverride:r,type:i}={}){let{transition:o,transitionEnd:s,...a}=n;const l=e.getDefaultTransition();o=o?Wy(o,l):l;const u=o==null?void 0:o.reduceMotion,c=o==null?void 0:o.skipAnimations;r&&(o=r);const d=[],p=i&&e.animationState&&e.animationState.getState()[i],f=o==null?void 0:o.path;f&&f.animateVisualElement(e,a,o,t,d);for(const h in a){const S=e.getValue(h,e.latestValues[h]??null),A=a[h];if(A===void 0||p&&S0(p,h))continue;const m={delay:t,...Hc(o||{},h)};c&&(m.skipAnimations=!0);const g=S.get();if(g!==void 0&&!S.isAnimating()&&!Array.isArray(A)&&A===g&&!m.velocity){re.update(()=>S.set(A));continue}let y=!1;if(window.MotionHandoffAnimation){const P=$y(e);if(P){const T=window.MotionHandoffAnimation(P,h,re);T!==null&&(m.startTime=T,y=!0)}}mu(e,h);const b=u??e.shouldReduceMotion;S.start(Kc(h,S,A,b&&Ky.has(h)?{type:!1}:m,e,y));const k=S.animation;k&&d.push(k)}if(s){const h=()=>re.update(()=>{s&&h0(e,s)});d.length?Promise.all(d).then(h):h()}return d}function hu(e,n,t={}){var l;const r=Wt(e,n,t.type==="exit"?(l=e.presenceContext)==null?void 0:l.custom:void 0);let{transition:i=e.getDefaultTransition()||{}}=r||{};t.transitionOverride&&(i=t.transitionOverride);const o=r?()=>Promise.all(Zy(e,r,t)):()=>Promise.resolve(),s=e.variantChildren&&e.variantChildren.size?(u=0)=>{const{delayChildren:c=0,staggerChildren:d,staggerDirection:p}=i;return v0(e,n,u,c,d,p,t)}:()=>Promise.resolve(),{when:a}=i;if(a){const[u,c]=a==="beforeChildren"?[o,s]:[s,o];return u().then(()=>c())}else return Promise.all([o(),s(t.delay)])}function v0(e,n,t=0,r=0,i=0,o=1,s){const a=[];for(const l of e.variantChildren)l.notify("AnimationStart",n),a.push(hu(l,n,{...s,delay:t+(typeof r=="function"?0:r)+jy(e.variantChildren,l,r,i,o)}).then(()=>l.notify("AnimationComplete",n)));return Promise.all(a)}function C0(e,n,t={}){e.notify("AnimationStart",n);let r;if(Array.isArray(n)){const i=n.map(o=>hu(e,o,t));r=Promise.all(i)}else if(typeof n=="string")r=hu(e,n,t);else{const i=typeof n=="function"?Wt(e,n,t.custom):n;r=Promise.all(Zy(e,i,t))}return r.then(()=>{e.notify("AnimationComplete",n)})}const b0={test:e=>e==="auto",parse:e=>e},Xy=e=>n=>n.test(e),Qy=[_r,_,On,Wn,qP,KP,b0],Qp=e=>Qy.find(Xy(e));function P0(e){return typeof e=="number"?e===0:e!==null?e==="none"||e==="0"||ly(e):!0}const A0=new Set(["brightness","contrast","saturate","opacity"]);function w0(e){const[n,t]=e.slice(0,-1).split("(");if(n==="drop-shadow")return e;const[r]=t.match(Oc)||[];if(!r)return e;const i=t.replace(r,"");let o=A0.has(n)?1:0;return r!==t&&(o*=100),n+"("+o+i+")"}const k0=/\b([a-z-]*)\(.*?\)/gu,gu={...Tn,getAnimatableNone:e=>{const n=e.match(k0);return n?n.map(w0).join(" "):e}},yu={...Tn,getAnimatableNone:e=>{const n=Tn.parse(e);return Tn.createTransformer(e)(n.map(r=>typeof r=="number"?0:typeof r=="object"?{...r,alpha:1}:r))}},Jp={..._r,transform:Math.round},D0={rotate:Wn,pathRotation:Wn,rotateX:Wn,rotateY:Wn,rotateZ:Wn,scale:Do,scaleX:Do,scaleY:Do,scaleZ:Do,skew:Wn,skewX:Wn,skewY:Wn,distance:_,translateX:_,translateY:_,translateZ:_,x:_,y:_,z:_,perspective:_,transformPerspective:_,opacity:Wi,originX:Vp,originY:Vp,originZ:_},Ms={borderWidth:_,borderTopWidth:_,borderRightWidth:_,borderBottomWidth:_,borderLeftWidth:_,borderRadius:_,borderTopLeftRadius:_,borderTopRightRadius:_,borderBottomRightRadius:_,borderBottomLeftRadius:_,width:_,maxWidth:_,height:_,maxHeight:_,top:_,right:_,bottom:_,left:_,inset:_,insetBlock:_,insetBlockStart:_,insetBlockEnd:_,insetInline:_,insetInlineStart:_,insetInlineEnd:_,padding:_,paddingTop:_,paddingRight:_,paddingBottom:_,paddingLeft:_,paddingBlock:_,paddingBlockStart:_,paddingBlockEnd:_,paddingInline:_,paddingInlineStart:_,paddingInlineEnd:_,margin:_,marginTop:_,marginRight:_,marginBottom:_,marginLeft:_,marginBlock:_,marginBlockStart:_,marginBlockEnd:_,marginInline:_,marginInlineStart:_,marginInlineEnd:_,fontSize:_,backgroundPositionX:_,backgroundPositionY:_,...D0,zIndex:Jp,fillOpacity:Wi,strokeOpacity:Wi,numOctaves:Jp},T0={...Ms,color:ve,backgroundColor:ve,outlineColor:ve,fill:ve,stroke:ve,borderColor:ve,borderTopColor:ve,borderRightColor:ve,borderBottomColor:ve,borderLeftColor:ve,filter:gu,WebkitFilter:gu,mask:yu,WebkitMask:yu},Jy=e=>T0[e],x0=new Set([gu,yu]);function Yy(e,n){let t=Jy(e);return x0.has(t)||(t=Tn),t.getAnimatableNone?t.getAnimatableNone(n):void 0}const I0=new Set(["auto","none","0"]);function E0(e,n,t){let r=0,i;for(;r<e.length&&!i;){const o=e[r];typeof o=="string"&&!I0.has(o)&&Nr(o).values.length&&(i=e[r]),r++}if(i&&t)for(const o of n)e[o]=Yy(t,i)}class M0 extends Wc{constructor(n,t,r,i,o){super(n,t,r,i,o,!0)}readKeyframes(){const{unresolvedKeyframes:n,element:t,name:r}=this;if(!t||!t.current)return;super.readKeyframes();for(let c=0;c<n.length;c++){let d=n[c];if(typeof d=="string"&&(d=d.trim(),Vc(d))){const p=Hy(d,t.current);p!==void 0&&(n[c]=p),c===n.length-1&&(this.finalKeyframe=d)}}if(this.resolveNoneKeyframes(),!Ky.has(r)||n.length!==2)return;const[i,o]=n,s=Qp(i),a=Qp(o),l=Bp(i),u=Bp(o);if(l!==u&&dt[r]){this.needsMeasurement=!0;return}if(s!==a)if(Kp(s)&&Kp(a))for(let c=0;c<n.length;c++){const d=n[c];typeof d=="string"&&(n[c]=parseFloat(d))}else dt[r]&&(this.needsMeasurement=!0)}resolveNoneKeyframes(){const{unresolvedKeyframes:n,name:t}=this,r=[];for(let i=0;i<n.length;i++)(n[i]===null||P0(n[i]))&&r.push(i);r.length&&E0(n,r,t)}measureInitialState(){const{element:n,unresolvedKeyframes:t,name:r}=this;if(!n||!n.current)return;r==="height"&&(this.suspendedScrollY=window.pageYOffset),this.measuredOrigin=dt[r](n.measureViewportBox(),window.getComputedStyle(n.current)),t[0]=this.measuredOrigin;const i=t[t.length-1];i!==void 0&&n.getValue(r,i).jump(i,!1)}measureEndState(){var a;const{element:n,name:t,unresolvedKeyframes:r}=this;if(!n||!n.current)return;const i=n.getValue(t);i&&i.jump(this.measuredOrigin,!1);const o=r.length-1,s=r[o];r[o]=dt[t](n.measureViewportBox(),window.getComputedStyle(n.current)),s!==null&&this.finalKeyframe===void 0&&(this.finalKeyframe=s),(a=this.removedTransforms)!=null&&a.length&&this.removedTransforms.forEach(([l,u])=>{n.getValue(l).set(u)}),this.resolveNoneKeyframes()}}function eS(e,n,t){if(e==null)return[];if(e instanceof EventTarget)return[e];if(typeof e=="string"){let r=document;const i=(t==null?void 0:t[e])??r.querySelectorAll(e);return i?Array.from(i):[]}return Array.from(e).filter(r=>r!=null)}const Su=(e,n)=>n&&typeof e=="number"?n.transform(e):e;function Ko(e){return ay(e)&&"offsetHeight"in e&&!("ownerSVGElement"in e)}const{schedule:Zc}=by(queueMicrotask,!1),bn={x:!1,y:!1};function nS(){return bn.x||bn.y}function z0(e){return e==="x"||e==="y"?bn[e]?null:(bn[e]=!0,()=>{bn[e]=!1}):bn.x||bn.y?null:(bn.x=bn.y=!0,()=>{bn.x=bn.y=!1})}function tS(e,n){const t=eS(e),r=new AbortController,i={passive:!0,...n,signal:r.signal};return[t,i,()=>r.abort()]}function R0(e){return!(e.pointerType==="touch"||nS())}function L0(e,n,t={}){const[r,i,o]=tS(e,t);return r.forEach(s=>{let a=!1,l=!1,u;const c=()=>{s.removeEventListener("pointerleave",h)},d=A=>{u&&(u(A),u=void 0),c()},p=A=>{a=!1,window.removeEventListener("pointerup",p),window.removeEventListener("pointercancel",p),l&&(l=!1,d(A))},f=()=>{a=!0,window.addEventListener("pointerup",p,i),window.addEventListener("pointercancel",p,i)},h=A=>{if(A.pointerType!=="touch"){if(a){l=!0;return}d(A)}},S=A=>{if(!R0(A))return;l=!1;const m=n(s,A);typeof m=="function"&&(u=m,s.addEventListener("pointerleave",h,i))};s.addEventListener("pointerenter",S,i),s.addEventListener("pointerdown",f,i)}),o}const rS=(e,n)=>n?e===n?!0:rS(e,n.parentElement):!1,Xc=e=>e.pointerType==="mouse"?typeof e.button!="number"||e.button<=0:e.isPrimary!==!1,N0=new Set(["BUTTON","INPUT","SELECT","TEXTAREA","A"]);function G0(e){return N0.has(e.tagName)||e.isContentEditable===!0}const B0=new Set(["INPUT","SELECT","TEXTAREA"]);function V0(e){return B0.has(e.tagName)||e.isContentEditable===!0}const qo=new WeakSet;function Yp(e){return n=>{n.key==="Enter"&&e(n)}}function Fa(e,n){e.dispatchEvent(new PointerEvent("pointer"+n,{isPrimary:!0,bubbles:!0}))}const O0=(e,n)=>{const t=e.currentTarget;if(!t)return;const r=Yp(()=>{if(qo.has(t))return;Fa(t,"down");const i=Yp(()=>{Fa(t,"up")}),o=()=>Fa(t,"cancel");t.addEventListener("keyup",i,n),t.addEventListener("blur",o,n)});t.addEventListener("keydown",r,n),t.addEventListener("blur",()=>t.removeEventListener("keydown",r),n)};function ef(e){return Xc(e)&&!nS()}const nf=new WeakSet;function _0(e,n,t={}){const[r,i,o]=tS(e,t),s=a=>{const l=a.currentTarget;if(!ef(a)||nf.has(a))return;qo.add(l),t.stopPropagation&&nf.add(a);const u=n(l,a),c=(f,h)=>{window.removeEventListener("pointerup",d),window.removeEventListener("pointercancel",p),qo.has(l)&&qo.delete(l),ef(f)&&typeof u=="function"&&u(f,{success:h})},d=f=>{c(f,l===window||l===document||t.useGlobalTarget||rS(l,f.target))},p=f=>{c(f,!1)};window.addEventListener("pointerup",d,i),window.addEventListener("pointercancel",p,i)};return r.forEach(a=>{(t.useGlobalTarget?window:a).addEventListener("pointerdown",s,i),Ko(a)&&(a.addEventListener("focus",u=>O0(u,i)),!G0(a)&&!a.hasAttribute("tabindex")&&(a.tabIndex=0))}),o}function Qc(e){return ay(e)&&"ownerSVGElement"in e}const $o=new WeakMap;let it;const iS=(e,n,t)=>(r,i)=>i&&i[0]?i[0][e+"Size"]:Qc(r)&&"getBBox"in r?r.getBBox()[n]:r[t],U0=iS("inline","width","offsetWidth"),F0=iS("block","height","offsetHeight");function j0({target:e,borderBoxSize:n}){var t;(t=$o.get(e))==null||t.forEach(r=>{r(e,{get width(){return U0(e,n)},get height(){return F0(e,n)}})})}function W0(e){e.forEach(j0)}function H0(){typeof ResizeObserver>"u"||(it=new ResizeObserver(W0))}function K0(e,n){it||H0();const t=eS(e);return t.forEach(r=>{let i=$o.get(r);i||(i=new Set,$o.set(r,i)),i.add(n),it==null||it.observe(r)}),()=>{t.forEach(r=>{const i=$o.get(r);i==null||i.delete(n),i!=null&&i.size||it==null||it.unobserve(r)})}}const Zo=new Set;let Sr;function q0(){Sr=()=>{const e={get width(){return window.innerWidth},get height(){return window.innerHeight}};Zo.forEach(n=>n(e))},window.addEventListener("resize",Sr)}function $0(e){return Zo.add(e),Sr||q0(),()=>{Zo.delete(e),!Zo.size&&typeof Sr=="function"&&(window.removeEventListener("resize",Sr),Sr=void 0)}}function tf(e,n){return typeof e=="function"?$0(e):K0(e,n)}function Z0(e){return Qc(e)&&e.tagName==="svg"}const X0=[...Qy,ve,Tn],Q0=e=>X0.find(Xy(e)),rf=()=>({translate:0,scale:1,origin:0,originPoint:0}),vr=()=>({x:rf(),y:rf()}),of=()=>({min:0,max:0}),Pe=()=>({x:of(),y:of()}),J0=new WeakMap;function ta(e){return e!==null&&typeof e=="object"&&typeof e.start=="function"}function Hi(e){return typeof e=="string"||Array.isArray(e)}const Jc=["animate","whileInView","whileFocus","whileHover","whileTap","whileDrag","exit"],Yc=["initial",...Jc];function ra(e){return ta(e.animate)||Yc.some(n=>Hi(e[n]))}function oS(e){return!!(ra(e)||e.variants)}function Y0(e,n,t){for(const r in n){const i=n[r],o=t[r];if(Ie(i))e.addValue(r,i);else if(Ie(o))e.addValue(r,Gr(i,{owner:e}));else if(o!==i)if(e.hasValue(r)){const s=e.getValue(r);s.liveStyle===!0?s.jump(i):s.hasAnimated||s.set(i)}else{const s=e.getStaticValue(r);e.addValue(r,Gr(s!==void 0?s:i,{owner:e}))}}for(const r in t)n[r]===void 0&&e.removeValue(r);return n}const vu={current:null},sS={current:!1},ew=typeof window<"u";function nw(){if(sS.current=!0,!!ew)if(window.matchMedia){const e=window.matchMedia("(prefers-reduced-motion)"),n=()=>vu.current=e.matches;e.addEventListener("change",n),n()}else vu.current=!1}const sf=["AnimationStart","AnimationComplete","Update","BeforeLayoutMeasure","LayoutMeasure","LayoutAnimationStart","LayoutAnimationComplete"];let zs={};function aS(e){zs=e}function tw(){return zs}class rw{scrapeMotionValuesFromProps(n,t,r){return{}}constructor({parent:n,props:t,presenceContext:r,reducedMotionConfig:i,skipAnimations:o,blockInitialAnimation:s,visualState:a},l={}){this.current=null,this.children=new Set,this.isVariantNode=!1,this.isControllingVariants=!1,this.shouldReduceMotion=null,this.shouldSkipAnimations=!1,this.values=new Map,this.KeyframeResolver=Wc,this.features={},this.valueSubscriptions=new Map,this.prevMotionValues={},this.hasBeenMounted=!1,this.events={},this.propEventSubscriptions={},this.notifyUpdate=()=>this.notify("Update",this.latestValues),this.render=()=>{this.current&&(this.triggerBuild(),this.renderInstance(this.current,this.renderState,this.props.style,this.projection))},this.renderScheduledAt=0,this.scheduleRender=()=>{const f=Ve.now();this.renderScheduledAt<f&&(this.renderScheduledAt=f,re.render(this.render,!1,!0))};const{latestValues:u,renderState:c}=a;this.latestValues=u,this.baseTarget={...u},this.initialValues=t.initial?{...u}:{},this.renderState=c,this.parent=n,this.props=t,this.presenceContext=r,this.depth=n?n.depth+1:0,this.reducedMotionConfig=i,this.skipAnimationsConfig=o,this.options=l,this.blockInitialAnimation=!!s,this.isControllingVariants=ra(t),this.isVariantNode=oS(t),this.isVariantNode&&(this.variantChildren=new Set),this.manuallyAnimateOnMount=!!(n&&n.current);const{willChange:d,...p}=this.scrapeMotionValuesFromProps(t,{},this);for(const f in p){const h=p[f];u[f]!==void 0&&Ie(h)&&h.set(u[f])}}mount(n){var t,r;if(this.hasBeenMounted)for(const i in this.initialValues)(t=this.values.get(i))==null||t.jump(this.initialValues[i]),this.latestValues[i]=this.initialValues[i];this.current=n,J0.set(n,this),this.projection&&!this.projection.instance&&this.projection.mount(n),this.parent&&this.isVariantNode&&!this.isControllingVariants&&(this.removeFromVariantTree=this.parent.addVariantChild(this)),this.values.forEach((i,o)=>this.bindToMotionValue(o,i)),this.reducedMotionConfig==="never"?this.shouldReduceMotion=!1:this.reducedMotionConfig==="always"?this.shouldReduceMotion=!0:(sS.current||nw(),this.shouldReduceMotion=vu.current),this.shouldSkipAnimations=this.skipAnimationsConfig??!1,(r=this.parent)==null||r.addChild(this),this.update(this.props,this.presenceContext),this.hasBeenMounted=!0}unmount(){var n;this.projection&&this.projection.unmount(),At(this.notifyUpdate),At(this.render),this.valueSubscriptions.forEach(t=>t()),this.valueSubscriptions.clear(),this.removeFromVariantTree&&this.removeFromVariantTree(),(n=this.parent)==null||n.removeChild(this);for(const t in this.events)this.events[t].clear();for(const t in this.features){const r=this.features[t];r&&(r.unmount(),r.isMounted=!1)}this.current=null}addChild(n){this.children.add(n),this.enteringChildren??(this.enteringChildren=new Set),this.enteringChildren.add(n)}removeChild(n){this.children.delete(n),this.enteringChildren&&this.enteringChildren.delete(n)}bindToMotionValue(n,t){if(this.valueSubscriptions.has(n)&&this.valueSubscriptions.get(n)(),t.accelerate&&Fy.has(n)&&this.current instanceof HTMLElement){const{factory:s,keyframes:a,times:l,ease:u,duration:c}=t.accelerate,d=new _y({element:this.current,name:n,keyframes:a,times:l,ease:u,duration:rn(c)}),p=s(d);this.valueSubscriptions.set(n,()=>{p(),d.cancel()});return}const r=Fr.has(n);r&&this.onBindTransform&&this.onBindTransform();const i=t.on("change",s=>{this.latestValues[n]=s,this.props.onUpdate&&re.preRender(this.notifyUpdate),r&&this.projection&&(this.projection.isTransformDirty=!0),this.scheduleRender()});let o;typeof window<"u"&&window.MotionCheckAppearSync&&(o=window.MotionCheckAppearSync(this,n,t)),this.valueSubscriptions.set(n,()=>{i(),o&&o()})}sortNodePosition(n){return!this.current||!this.sortInstanceNodePosition||this.type!==n.type?0:this.sortInstanceNodePosition(this.current,n.current)}updateFeatures(){let n="animation";for(n in zs){const t=zs[n];if(!t)continue;const{isEnabled:r,Feature:i}=t;if(!this.features[n]&&i&&r(this.props)&&(this.features[n]=new i(this)),this.features[n]){const o=this.features[n];o.isMounted?o.update():(o.mount(),o.isMounted=!0)}}}triggerBuild(){this.build(this.renderState,this.latestValues,this.props)}measureViewportBox(){return this.current?this.measureInstanceViewportBox(this.current,this.props):Pe()}getStaticValue(n){return this.latestValues[n]}setStaticValue(n,t){this.latestValues[n]=t}update(n,t){(n.transformTemplate||this.props.transformTemplate)&&this.scheduleRender(),this.prevProps=this.props,this.props=n,this.prevPresenceContext=this.presenceContext,this.presenceContext=t;for(let r=0;r<sf.length;r++){const i=sf[r];this.propEventSubscriptions[i]&&(this.propEventSubscriptions[i](),delete this.propEventSubscriptions[i]);const o="on"+i,s=n[o];s&&(this.propEventSubscriptions[i]=this.on(i,s))}this.prevMotionValues=Y0(this,this.scrapeMotionValuesFromProps(n,this.prevProps||{},this),this.prevMotionValues),this.handleChildMotionValue&&this.handleChildMotionValue()}getProps(){return this.props}getVariant(n){return this.props.variants?this.props.variants[n]:void 0}getDefaultTransition(){return this.props.transition}getTransformPagePoint(){return this.props.transformPagePoint}getClosestVariantNode(){return this.isVariantNode?this:this.parent?this.parent.getClosestVariantNode():void 0}addVariantChild(n){const t=this.getClosestVariantNode();if(t)return t.variantChildren&&t.variantChildren.add(n),()=>t.variantChildren.delete(n)}addValue(n,t){const r=this.values.get(n);t!==r&&(r&&this.removeValue(n),this.bindToMotionValue(n,t),this.values.set(n,t),this.latestValues[n]=t.get())}removeValue(n){this.values.delete(n);const t=this.valueSubscriptions.get(n);t&&(t(),this.valueSubscriptions.delete(n)),delete this.latestValues[n],this.removeValueFromRenderState(n,this.renderState)}hasValue(n){return this.values.has(n)}getValue(n,t){if(this.props.values&&this.props.values[n])return this.props.values[n];let r=this.values.get(n);return r===void 0&&t!==void 0&&(r=Gr(t===null?void 0:t,{owner:this}),this.addValue(n,r)),r}readValue(n,t){let r=this.latestValues[n]!==void 0||!this.current?this.latestValues[n]:this.getBaseTargetFromProps(this.props,n)??this.readValueFromInstance(this.current,n,this.options);return r!=null&&(typeof r=="string"&&(sy(r)||ly(r))?r=parseFloat(r):!Q0(r)&&Tn.test(t)&&(r=Yy(n,t)),this.setBaseTarget(n,Ie(r)?r.get():r)),Ie(r)?r.get():r}setBaseTarget(n,t){this.baseTarget[n]=t}getBaseTarget(n){var o;const{initial:t}=this.props;let r;if(typeof t=="string"||typeof t=="object"){const s=qc(this.props,t,(o=this.presenceContext)==null?void 0:o.custom);s&&(r=s[n])}if(t&&r!==void 0)return r;const i=this.getBaseTargetFromProps(this.props,n);return i!==void 0&&!Ie(i)?i:this.initialValues[n]!==void 0&&r===void 0?void 0:this.baseTarget[n]}on(n,t){return this.events[n]||(this.events[n]=new Nc),this.events[n].add(t)}notify(n,...t){this.events[n]&&this.events[n].notify(...t)}scheduleRenderMicrotask(){Zc.render(this.render)}}class lS extends rw{constructor(){super(...arguments),this.KeyframeResolver=M0}sortInstanceNodePosition(n,t){return n.compareDocumentPosition(t)&2?1:-1}getBaseTargetFromProps(n,t){const r=n.style;return r?r[t]:void 0}removeValueFromRenderState(n,{vars:t,style:r}){delete t[n],delete r[n]}handleChildMotionValue(){this.childSubscription&&(this.childSubscription(),delete this.childSubscription);const{children:n}=this.props;Ie(n)&&(this.childSubscription=n.on("change",t=>{this.current&&(this.current.textContent=`${t}`)}))}}class xt{constructor(n){this.isMounted=!1,this.node=n}update(){}}function uS({top:e,left:n,right:t,bottom:r}){return{x:{min:n,max:t},y:{min:e,max:r}}}function iw({x:e,y:n}){return{top:n.min,right:e.max,bottom:n.max,left:e.min}}function ow(e,n){if(!n)return e;const t=n({x:e.left,y:e.top}),r=n({x:e.right,y:e.bottom});return{top:t.y,left:t.x,bottom:r.y,right:r.x}}function ja(e){return e===void 0||e===1}function Cu({scale:e,scaleX:n,scaleY:t}){return!ja(e)||!ja(n)||!ja(t)}function Lt(e){return Cu(e)||cS(e)||e.z||e.rotate||e.rotateX||e.rotateY||e.skewX||e.skewY}function cS(e){return af(e.x)||af(e.y)}function af(e){return e&&e!=="0%"}function Rs(e,n,t){const r=e-t,i=n*r;return t+i}function lf(e,n,t,r,i){return i!==void 0&&(e=Rs(e,i,r)),Rs(e,t,r)+n}function bu(e,n=0,t=1,r,i){e.min=lf(e.min,n,t,r,i),e.max=lf(e.max,n,t,r,i)}function dS(e,{x:n,y:t}){bu(e.x,n.translate,n.scale,n.originPoint),bu(e.y,t.translate,t.scale,t.originPoint)}const uf=.999999999999,cf=1.0000000000001;function sw(e,n,t,r=!1){var a;const i=t.length;if(!i)return;n.x=n.y=1;let o,s;for(let l=0;l<i;l++){o=t[l],s=o.projectionDelta;const{visualElement:u}=o.options;u&&u.props.style&&u.props.style.display==="contents"||(r&&o.options.layoutScroll&&o.scroll&&o!==o.root&&(Ln(e.x,-o.scroll.offset.x),Ln(e.y,-o.scroll.offset.y)),s&&(n.x*=s.x.scale,n.y*=s.y.scale,dS(e,s)),r&&Lt(o.latestValues)&&Xo(e,o.latestValues,(a=o.layout)==null?void 0:a.layoutBox))}n.x<cf&&n.x>uf&&(n.x=1),n.y<cf&&n.y>uf&&(n.y=1)}function Ln(e,n){e.min+=n,e.max+=n}function df(e,n,t,r,i=.5){const o=te(e.min,e.max,i);bu(e,n,t,o,r)}function pf(e,n){return typeof e=="string"?parseFloat(e)/100*(n.max-n.min):e}function Xo(e,n,t){const r=t??e;df(e.x,pf(n.x,r.x),n.scaleX,n.scale,n.originX),df(e.y,pf(n.y,r.y),n.scaleY,n.scale,n.originY)}function pS(e,n){return uS(ow(e.getBoundingClientRect(),n))}function aw(e,n,t){const r=pS(e,t),{scroll:i}=n;return i&&(Ln(r.x,i.offset.x),Ln(r.y,i.offset.y)),r}const lw={x:"translateX",y:"translateY",z:"translateZ",transformPerspective:"perspective"},uw=Ur.length;function cw(e,n,t){let r="",i=!0;for(let s=0;s<uw;s++){const a=Ur[s],l=e[a];if(l===void 0)continue;let u=!0;if(typeof l=="number")u=l===(a.startsWith("scale")?1:0);else{const c=parseFloat(l);u=a.startsWith("scale")?c===1:c===0}if(!u||t){const c=Su(l,Ms[a]);if(!u){i=!1;const d=lw[a]||a;r+=`${d}(${c}) `}t&&(n[a]=c)}}const o=e.pathRotation;return o&&(i=!1,r+=`rotate(${Su(o,Ms.pathRotation)}) `),r=r.trim(),t?r=t(n,i?"":r):i&&(r="none"),r}function ed(e,n,t){const{style:r,vars:i,transformOrigin:o}=e;let s=!1,a=!1;for(const l in n){const u=n[l];if(Fr.has(l)){s=!0;continue}else if(Ay(l)){i[l]=u;continue}else{const c=Su(u,Ms[l]);l.startsWith("origin")?(a=!0,o[l]=c):r[l]=c}}if(n.transform||(s||t?r.transform=cw(n,e.transform,t):r.transform&&(r.transform="none")),a){const{originX:l="50%",originY:u="50%",originZ:c=0}=o;r.transformOrigin=`${l} ${u} ${c}`}}function fS(e,{style:n,vars:t},r,i){const o=e.style;let s;for(s in n)o[s]=n[s];i==null||i.applyProjectionStyles(o,r);for(s in t)o.setProperty(s,t[s])}function ff(e,n){return n.max===n.min?0:e/(n.max-n.min)*100}const ni={correct:(e,n)=>{if(!n.target)return e;if(typeof e=="string")if(_.test(e))e=parseFloat(e);else return e;const t=ff(e,n.target.x),r=ff(e,n.target.y);return`${t}% ${r}%`}},dw={correct:(e,{treeScale:n,projectionDelta:t})=>{const r=e,i=Tn.parse(e);if(i.length>5)return r;const o=Tn.createTransformer(e),s=typeof i[0]!="number"?1:0,a=t.x.scale*n.x,l=t.y.scale*n.y;i[0+s]/=a,i[1+s]/=l;const u=te(a,l,.5);return typeof i[2+s]=="number"&&(i[2+s]/=u),typeof i[3+s]=="number"&&(i[3+s]/=u),o(i)}},Pu={borderRadius:{...ni,applyTo:["borderTopLeftRadius","borderTopRightRadius","borderBottomLeftRadius","borderBottomRightRadius"]},borderTopLeftRadius:ni,borderTopRightRadius:ni,borderBottomLeftRadius:ni,borderBottomRightRadius:ni,boxShadow:dw};function mS(e,{layout:n,layoutId:t}){return Fr.has(e)||e.startsWith("origin")||(n||t!==void 0)&&(!!Pu[e]||e==="opacity")}function nd(e,n,t){var s;const r=e.style,i=n==null?void 0:n.style,o={};if(!r)return o;for(const a in r)(Ie(r[a])||i&&Ie(i[a])||mS(a,e)||((s=t==null?void 0:t.getValue(a))==null?void 0:s.liveStyle)!==void 0)&&(o[a]=r[a]);return o}function pw(e){return window.getComputedStyle(e)}class fw extends lS{constructor(){super(...arguments),this.type="html",this.renderInstance=fS}readValueFromInstance(n,t){var r;if(Fr.has(t))return(r=this.projection)!=null&&r.isProjecting?au(t):RA(n,t);{const i=pw(n),o=(Ay(t)?i.getPropertyValue(t):i[t])||0;return typeof o=="string"?o.trim():o}}measureInstanceViewportBox(n,{transformPagePoint:t}){return pS(n,t)}build(n,t,r){ed(n,t,r.transformTemplate)}scrapeMotionValuesFromProps(n,t,r){return nd(n,t,r)}}const mw={offset:"stroke-dashoffset",array:"stroke-dasharray"},hw={offset:"strokeDashoffset",array:"strokeDasharray"};function gw(e,n,t=1,r=0,i=!0){e.pathLength=1;const o=i?mw:hw;e[o.offset]=`${-r}`,e[o.array]=`${n} ${t}`}const yw=["offsetDistance","offsetPath","offsetRotate","offsetAnchor"];function hS(e,{attrX:n,attrY:t,attrScale:r,pathLength:i,pathSpacing:o=1,pathOffset:s=0,...a},l,u,c){if(ed(e,a,u),l){e.style.viewBox&&(e.attrs.viewBox=e.style.viewBox);return}e.attrs=e.style,e.style={};const{attrs:d,style:p}=e;d.transform&&(p.transform=d.transform,delete d.transform),(p.transform||d.transformOrigin)&&(p.transformOrigin=d.transformOrigin??"50% 50%",delete d.transformOrigin),p.transform&&(p.transformBox=(c==null?void 0:c.transformBox)??"fill-box",delete d.transformBox);for(const f of yw)d[f]!==void 0&&(p[f]=d[f],delete d[f]);n!==void 0&&(d.x=n),t!==void 0&&(d.y=t),r!==void 0&&(d.scale=r),i!==void 0&&gw(d,i,o,s,!1)}const gS=new Set(["baseFrequency","diffuseConstant","kernelMatrix","kernelUnitLength","keySplines","keyTimes","limitingConeAngle","markerHeight","markerWidth","numOctaves","targetX","targetY","surfaceScale","specularConstant","specularExponent","stdDeviation","tableValues","viewBox","gradientTransform","pathLength","startOffset","textLength","lengthAdjust"]),yS=e=>typeof e=="string"&&e.toLowerCase()==="svg";function Sw(e,n,t,r){fS(e,n,void 0,r);for(const i in n.attrs)e.setAttribute(gS.has(i)?i:$c(i),n.attrs[i])}function SS(e,n,t){const r=nd(e,n,t);for(const i in e)if(Ie(e[i])||Ie(n[i])){const o=Ur.indexOf(i)!==-1?"attr"+i.charAt(0).toUpperCase()+i.substring(1):i;r[o]=e[i]}return r}class vw extends lS{constructor(){super(...arguments),this.type="svg",this.isSVGTag=!1,this.measureInstanceViewportBox=Pe}getBaseTargetFromProps(n,t){return n[t]}readValueFromInstance(n,t){if(Fr.has(t)){const r=Jy(t);return r&&r.default||0}return t=gS.has(t)?t:$c(t),n.getAttribute(t)}scrapeMotionValuesFromProps(n,t,r){return SS(n,t,r)}build(n,t,r){hS(n,t,this.isSVGTag,r.transformTemplate,r.style)}renderInstance(n,t,r,i){Sw(n,t,r,i)}mount(n){this.isSVGTag=yS(n.tagName),super.mount(n)}}const Cw=Yc.length;function vS(e){if(!e)return;if(!e.isControllingVariants){const t=e.parent?vS(e.parent)||{}:{};return e.props.initial!==void 0&&(t.initial=e.props.initial),t}const n={};for(let t=0;t<Cw;t++){const r=Yc[t],i=e.props[r];(Hi(i)||i===!1)&&(n[r]=i)}return n}function CS(e,n){if(!Array.isArray(n))return!1;const t=n.length;if(t!==e.length)return!1;for(let r=0;r<t;r++)if(n[r]!==e[r])return!1;return!0}const bw=[...Jc].reverse(),Pw=Jc.length;function Aw(e){return n=>Promise.all(n.map(({animation:t,options:r})=>C0(e,t,r)))}function ww(e){let n=Aw(e),t=mf(),r=!0,i=!1;const o=u=>(c,d)=>{var f;const p=Wt(e,d,u==="exit"?(f=e.presenceContext)==null?void 0:f.custom:void 0);if(p){const{transition:h,transitionEnd:S,...A}=p;c={...c,...A,...S}}return c};function s(u){n=u(e)}function a(u){const{props:c}=e,d=vS(e.parent)||{},p=[],f=new Set;let h={},S=1/0;for(let m=0;m<Pw;m++){const g=bw[m],y=t[g],b=c[g]!==void 0?c[g]:d[g],k=Hi(b),P=g===u?y.isActive:null;P===!1&&(S=m);let T=b===d[g]&&b!==c[g]&&k;if(T&&(r||i)&&e.manuallyAnimateOnMount&&(T=!1),y.protectedKeys={...h},!y.isActive&&P===null||!b&&!y.prevProp||ta(b)||typeof b=="boolean")continue;if(g==="exit"&&y.isActive&&P!==!0){y.prevResolvedValues&&(h={...h,...y.prevResolvedValues});continue}const D=kw(y.prevProp,b);let R=D||g===u&&y.isActive&&!T&&k||m>S&&k,I=!1;const L=Array.isArray(b)?b:[b];let B=L.reduce(o(g),{});P===!1&&(B={});const{prevResolvedValues:H={}}=y,Z={...H,...B},F=E=>{R=!0,f.has(E)&&(I=!0,f.delete(E)),y.needsAnimating[E]=!0;const O=e.getValue(E);O&&(O.liveStyle=!1)};for(const E in Z){const O=B[E],v=H[E];if(h.hasOwnProperty(E))continue;let K=!1;fu(O)&&fu(v)?K=!CS(O,v)||D:K=O!==v,K?O!=null?F(E):f.add(E):O!==void 0&&f.has(E)?F(E):y.protectedKeys[E]=!0}y.prevProp=b,y.prevResolvedValues=B,y.isActive&&(h={...h,...B}),(r||i)&&e.blockInitialAnimation&&(R=!1);const Q=T&&D;R&&(!Q||I)&&p.push(...L.map(E=>{const O={type:g};if(typeof E=="string"&&(r||i)&&!Q&&e.manuallyAnimateOnMount&&e.parent){const{parent:v}=e,K=Wt(v,E);if(v.enteringChildren&&K){const{delayChildren:Y}=K.transition||{};O.delay=jy(v.enteringChildren,e,Y)}}return{animation:E,options:O}}))}if(f.size){const m={};if(typeof c.initial!="boolean"){const g=Wt(e,Array.isArray(c.initial)?c.initial[0]:c.initial);g&&g.transition&&(m.transition=g.transition)}f.forEach(g=>{const y=e.getBaseTarget(g),b=e.getValue(g);b&&(b.liveStyle=!0),m[g]=y??null}),p.push({animation:m})}let A=!!p.length;return r&&(c.initial===!1||c.initial===c.animate)&&!e.manuallyAnimateOnMount&&(A=!1),r=!1,i=!1,A?n(p):Promise.resolve()}function l(u,c){var p;if(t[u].isActive===c)return Promise.resolve();(p=e.variantChildren)==null||p.forEach(f=>{var h;return(h=f.animationState)==null?void 0:h.setActive(u,c)}),t[u].isActive=c;const d=a(u);for(const f in t)t[f].protectedKeys={};return d}return{animateChanges:a,setActive:l,setAnimateFunction:s,getState:()=>t,reset:()=>{t=mf(),i=!0}}}function kw(e,n){return typeof n=="string"?n!==e:Array.isArray(n)?!CS(n,e):!1}function Mt(e=!1){return{isActive:e,protectedKeys:{},needsAnimating:{},prevResolvedValues:{}}}function mf(){return{animate:Mt(!0),whileInView:Mt(),whileHover:Mt(),whileTap:Mt(),whileDrag:Mt(),whileFocus:Mt(),exit:Mt()}}function Au(e,n){e.min=n.min,e.max=n.max}function Cn(e,n){Au(e.x,n.x),Au(e.y,n.y)}function hf(e,n){e.translate=n.translate,e.scale=n.scale,e.originPoint=n.originPoint,e.origin=n.origin}const bS=1e-4,Dw=1-bS,Tw=1+bS,PS=.01,xw=0-PS,Iw=0+PS;function Oe(e){return e.max-e.min}function Ew(e,n,t){return Math.abs(e-n)<=t}function gf(e,n,t,r=.5){e.origin=r,e.originPoint=te(n.min,n.max,e.origin),e.scale=Oe(t)/Oe(n),e.translate=te(t.min,t.max,e.origin)-e.originPoint,(e.scale>=Dw&&e.scale<=Tw||isNaN(e.scale))&&(e.scale=1),(e.translate>=xw&&e.translate<=Iw||isNaN(e.translate))&&(e.translate=0)}function bi(e,n,t,r){gf(e.x,n.x,t.x,r?r.originX:void 0),gf(e.y,n.y,t.y,r?r.originY:void 0)}function yf(e,n,t,r=0){const i=r?te(t.min,t.max,r):t.min;e.min=i+n.min,e.max=e.min+Oe(n)}function Mw(e,n,t,r){yf(e.x,n.x,t.x,r==null?void 0:r.x),yf(e.y,n.y,t.y,r==null?void 0:r.y)}function Sf(e,n,t,r=0){const i=r?te(t.min,t.max,r):t.min;e.min=n.min-i,e.max=e.min+Oe(n)}function Ls(e,n,t,r){Sf(e.x,n.x,t.x,r==null?void 0:r.x),Sf(e.y,n.y,t.y,r==null?void 0:r.y)}function vf(e,n,t,r,i){return e-=n,e=Rs(e,1/t,r),i!==void 0&&(e=Rs(e,1/i,r)),e}function zw(e,n=0,t=1,r=.5,i,o=e,s=e){if(On.test(n)&&(n=parseFloat(n),n=te(s.min,s.max,n/100)-s.min),typeof n!="number")return;let a=te(o.min,o.max,r);e===o&&(a-=n),e.min=vf(e.min,n,t,a,i),e.max=vf(e.max,n,t,a,i)}function Cf(e,n,[t,r,i],o,s){zw(e,n[t],n[r],n[i],n.scale,o,s)}const Rw=["x","scaleX","originX"],Lw=["y","scaleY","originY"];function bf(e,n,t,r){Cf(e.x,n,Rw,t?t.x:void 0,r?r.x:void 0),Cf(e.y,n,Lw,t?t.y:void 0,r?r.y:void 0)}function Pf(e){return e.translate===0&&e.scale===1}function AS(e){return Pf(e.x)&&Pf(e.y)}function Af(e,n){return e.min===n.min&&e.max===n.max}function Nw(e,n){return Af(e.x,n.x)&&Af(e.y,n.y)}function wf(e,n){return Math.round(e.min)===Math.round(n.min)&&Math.round(e.max)===Math.round(n.max)}function wS(e,n){return wf(e.x,n.x)&&wf(e.y,n.y)}function kf(e){return Oe(e.x)/Oe(e.y)}function Df(e,n){return e.translate===n.translate&&e.scale===n.scale&&e.originPoint===n.originPoint}function zn(e){return[e("x"),e("y")]}function Gw(e,n,t){let r="";const i=e.x.translate/n.x,o=e.y.translate/n.y,s=(t==null?void 0:t.z)||0;if((i||o||s)&&(r=`translate3d(${i}px, ${o}px, ${s}px) `),(n.x!==1||n.y!==1)&&(r+=`scale(${1/n.x}, ${1/n.y}) `),t){const{transformPerspective:u,rotate:c,pathRotation:d,rotateX:p,rotateY:f,skewX:h,skewY:S}=t;u&&(r=`perspective(${u}px) ${r}`),c&&(r+=`rotate(${c}deg) `),d&&(r+=`rotate(${d}deg) `),p&&(r+=`rotateX(${p}deg) `),f&&(r+=`rotateY(${f}deg) `),h&&(r+=`skewX(${h}deg) `),S&&(r+=`skewY(${S}deg) `)}const a=e.x.scale*n.x,l=e.y.scale*n.y;return(a!==1||l!==1)&&(r+=`scale(${a}, ${l})`),r||"none"}const kS=["borderTopLeftRadius","borderTopRightRadius","borderBottomLeftRadius","borderBottomRightRadius"],Bw=kS.length,Tf=e=>typeof e=="string"?parseFloat(e):e,xf=e=>typeof e=="number"||_.test(e);function Vw(e,n,t,r,i,o){i?(e.opacity=te(0,t.opacity??1,Ow(r)),e.opacityExit=te(n.opacity??1,0,_w(r))):o&&(e.opacity=te(n.opacity??1,t.opacity??1,r));for(let s=0;s<Bw;s++){const a=kS[s];let l=If(n,a),u=If(t,a);if(l===void 0&&u===void 0)continue;l||(l=0),u||(u=0),l===0||u===0||xf(l)===xf(u)?(e[a]=Math.max(te(Tf(l),Tf(u),r),0),(On.test(u)||On.test(l))&&(e[a]+="%")):e[a]=u}(n.rotate||t.rotate)&&(e.rotate=te(n.rotate||0,t.rotate||0,r))}function If(e,n){return e[n]!==void 0?e[n]:e.borderRadius}const Ow=DS(0,.5,yy),_w=DS(.5,.95,mn);function DS(e,n,t){return r=>r<e?0:r>n?1:t(ji(e,n,r))}function Uw(e,n,t){const r=Ie(e)?e:Gr(e);return r.start(Kc("",r,n,t)),r.animation}function Ki(e,n,t,r={passive:!0}){return e.addEventListener(n,t,r),()=>e.removeEventListener(n,t)}const Fw=(e,n)=>e.depth-n.depth;class jw{constructor(){this.children=[],this.isDirty=!1}add(n){Rc(this.children,n),this.isDirty=!0}remove(n){Ds(this.children,n),this.isDirty=!0}forEach(n){this.isDirty&&this.children.sort(Fw),this.isDirty=!1,this.children.forEach(n)}}function Ww(e,n){const t=Ve.now(),r=({timestamp:i})=>{const o=i-t;o>=n&&(At(r),e(o-n))};return re.setup(r,!0),()=>At(r)}function Qo(e){return Ie(e)?e.get():e}class Hw{constructor(){this.members=[]}add(n){Rc(this.members,n);for(let t=this.members.length-1;t>=0;t--){const r=this.members[t];if(r===n||r===this.lead||r===this.prevLead)continue;const i=r.instance;(!i||i.isConnected===!1)&&!r.snapshot&&(Ds(this.members,r),r.unmount())}n.scheduleRender()}remove(n){if(Ds(this.members,n),n===this.prevLead&&(this.prevLead=void 0),n===this.lead){const t=this.members[this.members.length-1];t&&this.promote(t)}}relegate(n){var t;for(let r=this.members.indexOf(n)-1;r>=0;r--){const i=this.members[r];if(i.isPresent!==!1&&((t=i.instance)==null?void 0:t.isConnected)!==!1)return this.promote(i),!0}return!1}promote(n,t){var i;const r=this.lead;if(n!==r&&(this.prevLead=r,this.lead=n,n.show(),r)){r.updateSnapshot(),n.scheduleRender();const{layoutDependency:o}=r.options,{layoutDependency:s}=n.options;(o===void 0||o!==s)&&(n.resumeFrom=r,t&&(r.preserveOpacity=!0),r.snapshot&&(n.snapshot=r.snapshot,n.snapshot.latestValues=r.animationValues||r.latestValues),(i=n.root)!=null&&i.isUpdating&&(n.isLayoutDirty=!0)),n.options.crossfade===!1&&r.hide()}}exitAnimationComplete(){this.members.forEach(n=>{var t,r,i,o,s;(r=(t=n.options).onExitComplete)==null||r.call(t),(s=(i=n.resumingFrom)==null?void 0:(o=i.options).onExitComplete)==null||s.call(o)})}scheduleRender(){this.members.forEach(n=>n.instance&&n.scheduleRender(!1))}removeLeadSnapshot(){var n;(n=this.lead)!=null&&n.snapshot&&(this.lead.snapshot=void 0)}}const Jo={hasAnimatedSinceResize:!0,hasEverUpdated:!1},Wa=["","X","Y","Z"],Kw=1e3;let qw=0;function Ha(e,n,t,r){const{latestValues:i}=n;i[e]&&(t[e]=i[e],n.setStaticValue(e,0),r&&(r[e]=0))}function TS(e){if(e.hasCheckedOptimisedAppear=!0,e.root===e)return;const{visualElement:n}=e.options;if(!n)return;const t=$y(n);if(window.MotionHasOptimisedAnimation(t,"transform")){const{layout:i,layoutId:o}=e.options;window.MotionCancelOptimisedAnimation(t,"transform",re,!(i||o))}const{parent:r}=e;r&&!r.hasCheckedOptimisedAppear&&TS(r)}function xS({attachResizeListener:e,defaultParent:n,measureScroll:t,checkIsScrollRoot:r,resetTransform:i}){return class{constructor(s={},a=n==null?void 0:n()){this.id=qw++,this.animationId=0,this.animationCommitId=0,this.children=new Set,this.options={},this.isTreeAnimating=!1,this.isAnimationBlocked=!1,this.isLayoutDirty=!1,this.isProjectionDirty=!1,this.isSharedProjectionDirty=!1,this.isTransformDirty=!1,this.updateManuallyBlocked=!1,this.updateBlockedByResize=!1,this.isUpdating=!1,this.isSVG=!1,this.needsReset=!1,this.shouldResetTransform=!1,this.hasCheckedOptimisedAppear=!1,this.treeScale={x:1,y:1},this.eventHandlers=new Map,this.hasTreeAnimated=!1,this.layoutVersion=0,this.updateScheduled=!1,this.scheduleUpdate=()=>this.update(),this.projectionUpdateScheduled=!1,this.checkUpdateFailed=()=>{this.isUpdating&&(this.isUpdating=!1,this.clearAllSnapshots())},this.updateProjection=()=>{this.projectionUpdateScheduled=!1,this.nodes.forEach(Xw),this.nodes.forEach(tk),this.nodes.forEach(rk),this.nodes.forEach(Qw)},this.resolvedRelativeTargetAt=0,this.linkedParentVersion=0,this.hasProjected=!1,this.isVisible=!0,this.animationProgress=0,this.sharedNodes=new Map,this.latestValues=s,this.root=a?a.root||a:this,this.path=a?[...a.path,a]:[],this.parent=a,this.depth=a?a.depth+1:0;for(let l=0;l<this.path.length;l++)this.path[l].shouldResetTransform=!0;this.root===this&&(this.nodes=new jw)}addEventListener(s,a){return this.eventHandlers.has(s)||this.eventHandlers.set(s,new Nc),this.eventHandlers.get(s).add(a)}notifyListeners(s,...a){const l=this.eventHandlers.get(s);l&&l.notify(...a)}hasListeners(s){return this.eventHandlers.has(s)}mount(s){if(this.instance)return;this.isSVG=Qc(s)&&!Z0(s),this.instance=s;const{layoutId:a,layout:l,visualElement:u}=this.options;if(u&&!u.current&&u.mount(s),this.root.nodes.add(this),this.parent&&this.parent.children.add(this),this.root.hasTreeAnimated&&(l||a)&&(this.isLayoutDirty=!0),e){let c,d=0;const p=()=>this.root.updateBlockedByResize=!1;re.read(()=>{d=window.innerWidth}),e(s,()=>{const f=window.innerWidth;f!==d&&(d=f,this.root.updateBlockedByResize=!0,c&&c(),c=Ww(p,250),Jo.hasAnimatedSinceResize&&(Jo.hasAnimatedSinceResize=!1,this.nodes.forEach(zf)))})}a&&this.root.registerSharedNode(a,this),this.options.animate!==!1&&u&&(a||l)&&this.addEventListener("didUpdate",({delta:c,hasLayoutChanged:d,hasRelativeLayoutChanged:p,layout:f})=>{if(this.isTreeAnimationBlocked()){this.target=void 0,this.relativeTarget=void 0;return}const h=this.options.transition||u.getDefaultTransition()||lk,{onLayoutAnimationStart:S,onLayoutAnimationComplete:A}=u.getProps(),m=!this.targetLayout||!wS(this.targetLayout,f),g=!d&&p;if(this.options.layoutRoot||this.resumeFrom||g||d&&(m||!this.currentAnimation)){this.resumeFrom&&(this.resumingFrom=this.resumeFrom,this.resumingFrom.resumingFrom=void 0);const y={...Hc(h,"layout"),onPlay:S,onComplete:A};(u.shouldReduceMotion||this.options.layoutRoot)&&(y.delay=0,y.type=!1),this.startAnimation(y),this.setAnimationOrigin(c,g,y.path)}else d||zf(this),this.isLead()&&this.options.onExitComplete&&this.options.onExitComplete();this.targetLayout=f})}unmount(){this.options.layoutId&&this.willUpdate(),this.root.nodes.remove(this);const s=this.getStack();s&&s.remove(this),this.parent&&this.parent.children.delete(this),this.instance=void 0,this.eventHandlers.clear(),At(this.updateProjection)}blockUpdate(){this.updateManuallyBlocked=!0}unblockUpdate(){this.updateManuallyBlocked=!1}isUpdateBlocked(){return this.updateManuallyBlocked||this.updateBlockedByResize}isTreeAnimationBlocked(){return this.isAnimationBlocked||this.parent&&this.parent.isTreeAnimationBlocked()||!1}startUpdate(){this.isUpdateBlocked()||(this.isUpdating=!0,this.nodes&&this.nodes.forEach(ik),this.animationId++)}getTransformTemplate(){const{visualElement:s}=this.options;return s&&s.getProps().transformTemplate}willUpdate(s=!0){if(this.root.hasTreeAnimated=!0,this.root.isUpdateBlocked()){this.options.onExitComplete&&this.options.onExitComplete();return}if(window.MotionCancelOptimisedAnimation&&!this.hasCheckedOptimisedAppear&&TS(this),!this.root.isUpdating&&this.root.startUpdate(),this.isLayoutDirty)return;this.isLayoutDirty=!0;for(let c=0;c<this.path.length;c++){const d=this.path[c];d.shouldResetTransform=!0,(typeof d.latestValues.x=="string"||typeof d.latestValues.y=="string")&&(d.isLayoutDirty=!0),d.updateScroll("snapshot"),d.options.layoutRoot&&d.willUpdate(!1)}const{layoutId:a,layout:l}=this.options;if(a===void 0&&!l)return;const u=this.getTransformTemplate();this.prevTransformTemplateValue=u?u(this.latestValues,""):void 0,this.updateSnapshot(),s&&this.notifyListeners("willUpdate")}update(){if(this.updateScheduled=!1,this.isUpdateBlocked()){const l=this.updateBlockedByResize;this.unblockUpdate(),this.updateBlockedByResize=!1,this.clearAllSnapshots(),l&&this.nodes.forEach(Yw),this.nodes.forEach(Ef);return}if(this.animationId<=this.animationCommitId){this.nodes.forEach(Mf);return}this.animationCommitId=this.animationId,this.isUpdating?(this.isUpdating=!1,this.nodes.forEach(ek),this.nodes.forEach(nk),this.nodes.forEach($w),this.nodes.forEach(Zw)):this.nodes.forEach(Mf),this.clearAllSnapshots();const a=Ve.now();xe.delta=_n(0,1e3/60,a-xe.timestamp),xe.timestamp=a,xe.isProcessing=!0,Ga.update.process(xe),Ga.preRender.process(xe),Ga.render.process(xe),xe.isProcessing=!1}didUpdate(){this.updateScheduled||(this.updateScheduled=!0,Zc.read(this.scheduleUpdate))}clearAllSnapshots(){this.nodes.forEach(Jw),this.sharedNodes.forEach(ok)}scheduleUpdateProjection(){this.projectionUpdateScheduled||(this.projectionUpdateScheduled=!0,re.preRender(this.updateProjection,!1,!0))}scheduleCheckAfterUnmount(){re.postRender(()=>{this.isLayoutDirty?this.root.didUpdate():this.root.checkUpdateFailed()})}updateSnapshot(){this.snapshot||!this.instance||(this.snapshot=this.measure(),this.snapshot&&!Oe(this.snapshot.measuredBox.x)&&!Oe(this.snapshot.measuredBox.y)&&(this.snapshot=void 0))}updateLayout(){if(!this.instance||(this.updateScroll(),!(this.options.alwaysMeasureLayout&&this.isLead())&&!this.isLayoutDirty))return;if(this.resumeFrom&&!this.resumeFrom.instance)for(let l=0;l<this.path.length;l++)this.path[l].updateScroll();const s=this.layout;this.layout=this.measure(!1),this.layoutVersion++,this.layoutCorrected||(this.layoutCorrected=Pe()),this.isLayoutDirty=!1,this.projectionDelta=void 0,this.notifyListeners("measure",this.layout.layoutBox);const{visualElement:a}=this.options;a&&a.notify("LayoutMeasure",this.layout.layoutBox,s?s.layoutBox:void 0)}updateScroll(s="measure"){let a=!!(this.options.layoutScroll&&this.instance);if(this.scroll&&this.scroll.animationId===this.root.animationId&&this.scroll.phase===s&&(a=!1),a&&this.instance){const l=r(this.instance);this.scroll={animationId:this.root.animationId,phase:s,isRoot:l,offset:t(this.instance),wasRoot:this.scroll?this.scroll.isRoot:l}}}resetTransform(){if(!i)return;const s=this.isLayoutDirty||this.shouldResetTransform||this.options.alwaysMeasureLayout,a=this.projectionDelta&&!AS(this.projectionDelta),l=this.getTransformTemplate(),u=l?l(this.latestValues,""):void 0,c=u!==this.prevTransformTemplateValue;s&&this.instance&&(a||Lt(this.latestValues)||c)&&(i(this.instance,u),this.shouldResetTransform=!1,this.scheduleRender())}measure(s=!0){const a=this.measurePageBox();let l=this.removeElementScroll(a);return s&&(l=this.removeTransform(l)),uk(l),{animationId:this.root.animationId,measuredBox:a,layoutBox:l,latestValues:{},source:this.id}}measurePageBox(){var u;const{visualElement:s}=this.options;if(!s)return Pe();const a=s.measureViewportBox();if(!(((u=this.scroll)==null?void 0:u.wasRoot)||this.path.some(ck))){const{scroll:c}=this.root;c&&(Ln(a.x,c.offset.x),Ln(a.y,c.offset.y))}return a}removeElementScroll(s){var l;const a=Pe();if(Cn(a,s),(l=this.scroll)!=null&&l.wasRoot)return a;for(let u=0;u<this.path.length;u++){const c=this.path[u],{scroll:d,options:p}=c;c!==this.root&&d&&p.layoutScroll&&(d.wasRoot&&Cn(a,s),Ln(a.x,d.offset.x),Ln(a.y,d.offset.y))}return a}applyTransform(s,a=!1,l){var c,d;const u=l||Pe();Cn(u,s);for(let p=0;p<this.path.length;p++){const f=this.path[p];!a&&f.options.layoutScroll&&f.scroll&&f!==f.root&&(Ln(u.x,-f.scroll.offset.x),Ln(u.y,-f.scroll.offset.y)),Lt(f.latestValues)&&Xo(u,f.latestValues,(c=f.layout)==null?void 0:c.layoutBox)}return Lt(this.latestValues)&&Xo(u,this.latestValues,(d=this.layout)==null?void 0:d.layoutBox),u}removeTransform(s){var l;const a=Pe();Cn(a,s);for(let u=0;u<this.path.length;u++){const c=this.path[u];if(!Lt(c.latestValues))continue;let d;c.instance&&(Cu(c.latestValues)&&c.updateSnapshot(),d=Pe(),Cn(d,c.measurePageBox())),bf(a,c.latestValues,(l=c.snapshot)==null?void 0:l.layoutBox,d)}return Lt(this.latestValues)&&bf(a,this.latestValues),a}setTargetDelta(s){this.targetDelta=s,this.root.scheduleUpdateProjection(),this.isProjectionDirty=!0}setOptions(s){this.options={...this.options,...s,crossfade:s.crossfade!==void 0?s.crossfade:!0}}clearMeasurements(){this.scroll=void 0,this.layout=void 0,this.snapshot=void 0,this.prevTransformTemplateValue=void 0,this.targetDelta=void 0,this.target=void 0,this.isLayoutDirty=!1}forceRelativeParentToResolveTarget(){this.relativeParent&&this.relativeParent.resolvedRelativeTargetAt!==xe.timestamp&&this.relativeParent.resolveTargetDelta(!0)}resolveTargetDelta(s=!1){var f;const a=this.getLead();this.isProjectionDirty||(this.isProjectionDirty=a.isProjectionDirty),this.isTransformDirty||(this.isTransformDirty=a.isTransformDirty),this.isSharedProjectionDirty||(this.isSharedProjectionDirty=a.isSharedProjectionDirty);const l=!!this.resumingFrom||this!==a;if(!(s||l&&this.isSharedProjectionDirty||this.isProjectionDirty||(f=this.parent)!=null&&f.isProjectionDirty||this.attemptToResolveRelativeTarget||this.root.updateBlockedByResize))return;const{layout:c,layoutId:d}=this.options;if(!this.layout||!(c||d))return;this.resolvedRelativeTargetAt=xe.timestamp;const p=this.getClosestProjectingParent();p&&this.linkedParentVersion!==p.layoutVersion&&!p.options.layoutRoot&&this.removeRelativeTarget(),!this.targetDelta&&!this.relativeTarget&&(this.options.layoutAnchor!==!1&&p&&p.layout?this.createRelativeTarget(p,this.layout.layoutBox,p.layout.layoutBox):this.removeRelativeTarget()),!(!this.relativeTarget&&!this.targetDelta)&&(this.target||(this.target=Pe(),this.targetWithTransforms=Pe()),this.relativeTarget&&this.relativeTargetOrigin&&this.relativeParent&&this.relativeParent.target?(this.forceRelativeParentToResolveTarget(),Mw(this.target,this.relativeTarget,this.relativeParent.target,this.options.layoutAnchor||void 0)):this.targetDelta?(this.resumingFrom?this.applyTransform(this.layout.layoutBox,!1,this.target):Cn(this.target,this.layout.layoutBox),dS(this.target,this.targetDelta)):Cn(this.target,this.layout.layoutBox),this.attemptToResolveRelativeTarget&&(this.attemptToResolveRelativeTarget=!1,this.options.layoutAnchor!==!1&&p&&!!p.resumingFrom==!!this.resumingFrom&&!p.options.layoutScroll&&p.target&&this.animationProgress!==1?this.createRelativeTarget(p,this.target,p.target):this.relativeParent=this.relativeTarget=void 0))}getClosestProjectingParent(){if(!(!this.parent||Cu(this.parent.latestValues)||cS(this.parent.latestValues)))return this.parent.isProjecting()?this.parent:this.parent.getClosestProjectingParent()}isProjecting(){return!!((this.relativeTarget||this.targetDelta||this.options.layoutRoot)&&this.layout)}createRelativeTarget(s,a,l){this.relativeParent=s,this.linkedParentVersion=s.layoutVersion,this.forceRelativeParentToResolveTarget(),this.relativeTarget=Pe(),this.relativeTargetOrigin=Pe(),Ls(this.relativeTargetOrigin,a,l,this.options.layoutAnchor||void 0),Cn(this.relativeTarget,this.relativeTargetOrigin)}removeRelativeTarget(){this.relativeParent=this.relativeTarget=void 0}calcProjection(){var h;const s=this.getLead(),a=!!this.resumingFrom||this!==s;let l=!0;if((this.isProjectionDirty||(h=this.parent)!=null&&h.isProjectionDirty)&&(l=!1),a&&(this.isSharedProjectionDirty||this.isTransformDirty)&&(l=!1),this.resolvedRelativeTargetAt===xe.timestamp&&(l=!1),l)return;const{layout:u,layoutId:c}=this.options;if(this.isTreeAnimating=!!(this.parent&&this.parent.isTreeAnimating||this.currentAnimation||this.pendingAnimation),this.isTreeAnimating||(this.targetDelta=this.relativeTarget=void 0),!this.layout||!(u||c))return;Cn(this.layoutCorrected,this.layout.layoutBox);const d=this.treeScale.x,p=this.treeScale.y;sw(this.layoutCorrected,this.treeScale,this.path,a),s.layout&&!s.target&&(this.treeScale.x!==1||this.treeScale.y!==1)&&(s.target=s.layout.layoutBox,s.targetWithTransforms=Pe());const{target:f}=s;if(!f){this.prevProjectionDelta&&(this.createProjectionDeltas(),this.scheduleRender());return}!this.projectionDelta||!this.prevProjectionDelta?this.createProjectionDeltas():(hf(this.prevProjectionDelta.x,this.projectionDelta.x),hf(this.prevProjectionDelta.y,this.projectionDelta.y)),bi(this.projectionDelta,this.layoutCorrected,f,this.latestValues),(this.treeScale.x!==d||this.treeScale.y!==p||!Df(this.projectionDelta.x,this.prevProjectionDelta.x)||!Df(this.projectionDelta.y,this.prevProjectionDelta.y))&&(this.hasProjected=!0,this.scheduleRender(),this.notifyListeners("projectionUpdate",f))}hide(){this.isVisible=!1}show(){this.isVisible=!0}scheduleRender(s=!0){var a;if((a=this.options.visualElement)==null||a.scheduleRender(),s){const l=this.getStack();l&&l.scheduleRender()}this.resumingFrom&&!this.resumingFrom.instance&&(this.resumingFrom=void 0)}createProjectionDeltas(){this.prevProjectionDelta=vr(),this.projectionDelta=vr(),this.projectionDeltaWithTransform=vr()}setAnimationOrigin(s,a=!1,l){const u=this.snapshot,c=u?u.latestValues:{},d={...this.latestValues},p=vr();(!this.relativeParent||!this.relativeParent.options.layoutRoot)&&(this.relativeTarget=this.relativeTargetOrigin=void 0),this.attemptToResolveRelativeTarget=!a;const f=Pe(),h=u?u.source:void 0,S=this.layout?this.layout.source:void 0,A=h!==S,m=this.getStack(),g=!m||m.members.length<=1,y=!!(A&&!g&&this.options.crossfade===!0&&!this.path.some(ak));this.animationProgress=0;let b;const k=l==null?void 0:l.interpolateProjection(s);this.mixTargetDelta=P=>{const T=P/1e3,D=k==null?void 0:k(T);D?(p.x.translate=D.x,p.x.scale=te(s.x.scale,1,T),p.x.origin=s.x.origin,p.x.originPoint=s.x.originPoint,p.y.translate=D.y,p.y.scale=te(s.y.scale,1,T),p.y.origin=s.y.origin,p.y.originPoint=s.y.originPoint):(Rf(p.x,s.x,T),Rf(p.y,s.y,T)),this.setTargetDelta(p),this.relativeTarget&&this.relativeTargetOrigin&&this.layout&&this.relativeParent&&this.relativeParent.layout&&(Ls(f,this.layout.layoutBox,this.relativeParent.layout.layoutBox,this.options.layoutAnchor||void 0),sk(this.relativeTarget,this.relativeTargetOrigin,f,T),b&&Nw(this.relativeTarget,b)&&(this.isProjectionDirty=!1),b||(b=Pe()),Cn(b,this.relativeTarget)),A&&(this.animationValues=d,Vw(d,c,this.latestValues,T,y,g)),D&&D.rotate!==void 0&&(this.animationValues||(this.animationValues=d),this.animationValues.pathRotation=D.rotate),this.root.scheduleUpdateProjection(),this.scheduleRender(),this.animationProgress=T},this.mixTargetDelta(this.options.layoutRoot?1e3:0)}startAnimation(s){var a,l,u;this.notifyListeners("animationStart"),(a=this.currentAnimation)==null||a.stop(),(u=(l=this.resumingFrom)==null?void 0:l.currentAnimation)==null||u.stop(),this.pendingAnimation&&(At(this.pendingAnimation),this.pendingAnimation=void 0),this.pendingAnimation=re.update(()=>{Jo.hasAnimatedSinceResize=!0,this.motionValue||(this.motionValue=Gr(0)),this.motionValue.jump(0,!1),this.currentAnimation=Uw(this.motionValue,[0,1e3],{...s,velocity:0,isSync:!0,onUpdate:c=>{this.mixTargetDelta(c),s.onUpdate&&s.onUpdate(c)},onStop:()=>{},onComplete:()=>{s.onComplete&&s.onComplete(),this.completeAnimation()}}),this.resumingFrom&&(this.resumingFrom.currentAnimation=this.currentAnimation),this.pendingAnimation=void 0})}completeAnimation(){this.resumingFrom&&(this.resumingFrom.currentAnimation=void 0,this.resumingFrom.preserveOpacity=void 0);const s=this.getStack();s&&s.exitAnimationComplete(),this.resumingFrom=this.currentAnimation=this.animationValues=void 0,this.notifyListeners("animationComplete")}finishAnimation(){this.currentAnimation&&(this.mixTargetDelta&&this.mixTargetDelta(Kw),this.currentAnimation.stop()),this.completeAnimation()}applyTransformsToTarget(){const s=this.getLead();let{targetWithTransforms:a,target:l,layout:u,latestValues:c}=s;if(!(!a||!l||!u)){if(this!==s&&this.layout&&u&&IS(this.options.animationType,this.layout.layoutBox,u.layoutBox)){l=this.target||Pe();const d=Oe(this.layout.layoutBox.x);l.x.min=s.target.x.min,l.x.max=l.x.min+d;const p=Oe(this.layout.layoutBox.y);l.y.min=s.target.y.min,l.y.max=l.y.min+p}Cn(a,l),Xo(a,c),bi(this.projectionDeltaWithTransform,this.layoutCorrected,a,c)}}registerSharedNode(s,a){this.sharedNodes.has(s)||this.sharedNodes.set(s,new Hw),this.sharedNodes.get(s).add(a);const u=a.options.initialPromotionConfig;a.promote({transition:u?u.transition:void 0,preserveFollowOpacity:u&&u.shouldPreserveFollowOpacity?u.shouldPreserveFollowOpacity(a):void 0})}isLead(){const s=this.getStack();return s?s.lead===this:!0}getLead(){var a;const{layoutId:s}=this.options;return s?((a=this.getStack())==null?void 0:a.lead)||this:this}getPrevLead(){var a;const{layoutId:s}=this.options;return s?(a=this.getStack())==null?void 0:a.prevLead:void 0}getStack(){const{layoutId:s}=this.options;if(s)return this.root.sharedNodes.get(s)}promote({needsReset:s,transition:a,preserveFollowOpacity:l}={}){const u=this.getStack();u&&u.promote(this,l),s&&(this.projectionDelta=void 0,this.needsReset=!0),a&&this.setOptions({transition:a})}relegate(){const s=this.getStack();return s?s.relegate(this):!1}resetSkewAndRotation(){const{visualElement:s}=this.options;if(!s)return;let a=!1;const{latestValues:l}=s;if((l.z||l.rotate||l.rotateX||l.rotateY||l.rotateZ||l.skewX||l.skewY)&&(a=!0),!a)return;const u={};l.z&&Ha("z",s,u,this.animationValues);for(let c=0;c<Wa.length;c++)Ha(`rotate${Wa[c]}`,s,u,this.animationValues),Ha(`skew${Wa[c]}`,s,u,this.animationValues);s.render();for(const c in u)s.setStaticValue(c,u[c]),this.animationValues&&(this.animationValues[c]=u[c]);s.scheduleRender()}applyProjectionStyles(s,a){if(!this.instance||this.isSVG)return;if(!this.isVisible){s.visibility="hidden";return}const l=this.getTransformTemplate();if(this.needsReset){this.needsReset=!1,s.visibility="",s.opacity="",s.pointerEvents=Qo(a==null?void 0:a.pointerEvents)||"",s.transform=l?l(this.latestValues,""):"none";return}const u=this.getLead();if(!this.projectionDelta||!this.layout||!u.target){this.options.layoutId&&(s.opacity=this.latestValues.opacity!==void 0?this.latestValues.opacity:1,s.pointerEvents=Qo(a==null?void 0:a.pointerEvents)||""),this.hasProjected&&!Lt(this.latestValues)&&(s.transform=l?l({},""):"none",this.hasProjected=!1);return}s.visibility="";const c=u.animationValues||u.latestValues;this.applyTransformsToTarget();let d=Gw(this.projectionDeltaWithTransform,this.treeScale,c);l&&(d=l(c,d)),s.transform=d;const{x:p,y:f}=this.projectionDelta;s.transformOrigin=`${p.origin*100}% ${f.origin*100}% 0`,u.animationValues?s.opacity=u===this?c.opacity??this.latestValues.opacity??1:this.preserveOpacity?this.latestValues.opacity:c.opacityExit:s.opacity=u===this?c.opacity!==void 0?c.opacity:"":c.opacityExit!==void 0?c.opacityExit:0;for(const h in Pu){if(c[h]===void 0)continue;const{correct:S,applyTo:A,isCSSVariable:m}=Pu[h],g=d==="none"?c[h]:S(c[h],u);if(A){const y=A.length;for(let b=0;b<y;b++)s[A[b]]=g}else m?this.options.visualElement.renderState.vars[h]=g:s[h]=g}this.options.layoutId&&(s.pointerEvents=u===this?Qo(a==null?void 0:a.pointerEvents)||"":"none")}clearSnapshot(){this.resumeFrom=this.snapshot=void 0}resetTree(){this.root.nodes.forEach(s=>{var a;return(a=s.currentAnimation)==null?void 0:a.stop()}),this.root.nodes.forEach(Ef),this.root.sharedNodes.clear()}}}function $w(e){e.updateLayout()}function Zw(e){var t;const n=((t=e.resumeFrom)==null?void 0:t.snapshot)||e.snapshot;if(e.isLead()&&e.layout&&n&&e.hasListeners("didUpdate")){const{layoutBox:r,measuredBox:i}=e.layout,{animationType:o}=e.options,s=n.source!==e.layout.source;if(o==="size")zn(d=>{const p=s?n.measuredBox[d]:n.layoutBox[d],f=Oe(p);p.min=r[d].min,p.max=p.min+f});else if(o==="x"||o==="y"){const d=o==="x"?"y":"x";Au(s?n.measuredBox[d]:n.layoutBox[d],r[d])}else IS(o,n.layoutBox,r)&&zn(d=>{const p=s?n.measuredBox[d]:n.layoutBox[d],f=Oe(r[d]);p.max=p.min+f,e.relativeTarget&&!e.currentAnimation&&(e.isProjectionDirty=!0,e.relativeTarget[d].max=e.relativeTarget[d].min+f)});const a=vr();bi(a,r,n.layoutBox);const l=vr();s?bi(l,e.applyTransform(i,!0),n.measuredBox):bi(l,r,n.layoutBox);const u=!AS(a);let c=!1;if(!e.resumeFrom){const d=e.getClosestProjectingParent();if(d&&!d.resumeFrom){const{snapshot:p,layout:f}=d;if(p&&f){const h=e.options.layoutAnchor||void 0,S=Pe();Ls(S,n.layoutBox,p.layoutBox,h);const A=Pe();Ls(A,r,f.layoutBox,h),wS(S,A)||(c=!0),d.options.layoutRoot&&(e.relativeTarget=A,e.relativeTargetOrigin=S,e.relativeParent=d)}}}e.notifyListeners("didUpdate",{layout:r,snapshot:n,delta:l,layoutDelta:a,hasLayoutChanged:u,hasRelativeLayoutChanged:c})}else if(e.isLead()){const{onExitComplete:r}=e.options;r&&r()}e.options.transition=void 0}function Xw(e){e.parent&&(e.isProjecting()||(e.isProjectionDirty=e.parent.isProjectionDirty),e.isSharedProjectionDirty||(e.isSharedProjectionDirty=!!(e.isProjectionDirty||e.parent.isProjectionDirty||e.parent.isSharedProjectionDirty)),e.isTransformDirty||(e.isTransformDirty=e.parent.isTransformDirty))}function Qw(e){e.isProjectionDirty=e.isSharedProjectionDirty=e.isTransformDirty=!1}function Jw(e){e.clearSnapshot()}function Ef(e){e.clearMeasurements()}function Yw(e){e.isLayoutDirty=!0,e.updateLayout()}function Mf(e){e.isLayoutDirty=!1}function ek(e){e.isAnimationBlocked&&e.layout&&!e.isLayoutDirty&&(e.snapshot=e.layout,e.isLayoutDirty=!0)}function nk(e){const{visualElement:n}=e.options;n&&n.getProps().onBeforeLayoutMeasure&&n.notify("BeforeLayoutMeasure"),e.resetTransform()}function zf(e){e.finishAnimation(),e.targetDelta=e.relativeTarget=e.target=void 0,e.isProjectionDirty=!0}function tk(e){e.resolveTargetDelta()}function rk(e){e.calcProjection()}function ik(e){e.resetSkewAndRotation()}function ok(e){e.removeLeadSnapshot()}function Rf(e,n,t){e.translate=te(n.translate,0,t),e.scale=te(n.scale,1,t),e.origin=n.origin,e.originPoint=n.originPoint}function Lf(e,n,t,r){e.min=te(n.min,t.min,r),e.max=te(n.max,t.max,r)}function sk(e,n,t,r){Lf(e.x,n.x,t.x,r),Lf(e.y,n.y,t.y,r)}function ak(e){return e.animationValues&&e.animationValues.opacityExit!==void 0}const lk={duration:.45,ease:[.4,0,.1,1]},Nf=e=>typeof navigator<"u"&&navigator.userAgent&&navigator.userAgent.toLowerCase().includes(e),Gf=Nf("applewebkit/")&&!Nf("chrome/")?Math.round:mn;function Bf(e){e.min=Gf(e.min),e.max=Gf(e.max)}function uk(e){Bf(e.x),Bf(e.y)}function IS(e,n,t){return e==="position"||e==="preserve-aspect"&&!Ew(kf(n),kf(t),.2)}function ck(e){var n;return e!==e.root&&((n=e.scroll)==null?void 0:n.wasRoot)}const dk=xS({attachResizeListener:(e,n)=>Ki(e,"resize",n),measureScroll:()=>{var e,n;return{x:document.documentElement.scrollLeft||((e=document.body)==null?void 0:e.scrollLeft)||0,y:document.documentElement.scrollTop||((n=document.body)==null?void 0:n.scrollTop)||0}},checkIsScrollRoot:()=>!0}),Ka={current:void 0},ES=xS({measureScroll:e=>({x:e.scrollLeft,y:e.scrollTop}),defaultParent:()=>{if(!Ka.current){const e=new dk({});e.mount(window),e.setOptions({layoutScroll:!0}),Ka.current=e}return Ka.current},resetTransform:(e,n)=>{e.style.transform=n!==void 0?n:"none"},checkIsScrollRoot:e=>window.getComputedStyle(e).position==="fixed"}),td=N.createContext({transformPagePoint:e=>e,isStatic:!1,reducedMotion:"never"});function Vf(e,n){if(typeof e=="function")return e(n);e!=null&&(e.current=n)}function pk(...e){return n=>{let t=!1;const r=e.map(i=>{const o=Vf(i,n);return!t&&typeof o=="function"&&(t=!0),o});if(t)return()=>{for(let i=0;i<r.length;i++){const o=r[i];typeof o=="function"?o():Vf(e[i],null)}}}}function fk(...e){return N.useCallback(pk(...e),e)}class mk extends N.Component{getSnapshotBeforeUpdate(n){const t=this.props.childRef.current;if(Ko(t)&&n.isPresent&&!this.props.isPresent&&this.props.pop!==!1){const r=t.offsetParent,i=Ko(r)&&r.offsetWidth||0,o=Ko(r)&&r.offsetHeight||0,s=getComputedStyle(t),a=this.props.sizeRef.current;a.height=parseFloat(s.height),a.width=parseFloat(s.width),a.top=t.offsetTop,a.left=t.offsetLeft,a.right=i-a.width-a.left,a.bottom=o-a.height-a.top,a.direction=s.direction}return null}componentDidUpdate(){}render(){return this.props.children}}function hk({children:e,isPresent:n,anchorX:t,anchorY:r,root:i,pop:o}){var p;const s=N.useId(),a=N.useRef(null),l=N.useRef({width:0,height:0,top:0,left:0,right:0,bottom:0,direction:"ltr"}),{nonce:u}=N.useContext(td),c=((p=e.props)==null?void 0:p.ref)??(e==null?void 0:e.ref),d=fk(a,c);return N.useInsertionEffect(()=>{const{width:f,height:h,top:S,left:A,right:m,bottom:g,direction:y}=l.current;if(n||o===!1||!a.current||!f||!h)return;const b=y==="rtl",k=t==="left"?b?`right: ${m}`:`left: ${A}`:b?`left: ${A}`:`right: ${m}`,P=r==="bottom"?`bottom: ${g}`:`top: ${S}`;a.current.dataset.motionPopId=s;const T=document.createElement("style");u&&(T.nonce=u);const D=i??document.head;return D.appendChild(T),T.sheet&&T.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${f}px !important;
            height: ${h}px !important;
            ${k}px !important;
            ${P}px !important;
          }
        `),()=>{var R;(R=a.current)==null||R.removeAttribute("data-motion-pop-id"),D.contains(T)&&D.removeChild(T)}},[n]),w.jsx(mk,{isPresent:n,childRef:a,sizeRef:l,pop:o,children:o===!1?e:N.cloneElement(e,{ref:d})})}const gk=({children:e,initial:n,isPresent:t,onExitComplete:r,custom:i,presenceAffectsLayout:o,mode:s,anchorX:a,anchorY:l,root:u})=>{const c=zc(yk),d=N.useId();let p=!0,f=N.useMemo(()=>(p=!1,{id:d,initial:n,isPresent:t,custom:i,onExitComplete:h=>{c.set(h,!0);for(const S of c.values())if(!S)return;r&&r()},register:h=>(c.set(h,!1),()=>c.delete(h))}),[t,c,r]);return o&&p&&(f={...f}),N.useMemo(()=>{c.forEach((h,S)=>c.set(S,!1))},[t]),N.useEffect(()=>{!t&&!c.size&&r&&r()},[t]),e=w.jsx(hk,{pop:s==="popLayout",isPresent:t,anchorX:a,anchorY:l,root:u,children:e}),w.jsx(ea.Provider,{value:f,children:e})};function yk(){return new Map}function MS(e=!0){const n=N.useContext(ea);if(n===null)return[!0,null];const{isPresent:t,onExitComplete:r,register:i}=n,o=N.useId();N.useEffect(()=>{if(e)return i(o)},[e]);const s=N.useCallback(()=>e&&r&&r(o),[o,r,e]);return!t&&r?[!1,s]:[!0]}const To=e=>e.key||"";function Of(e){const n=[];return N.Children.forEach(e,t=>{N.isValidElement(t)&&n.push(t)}),n}const Sk=({children:e,custom:n,initial:t=!0,onExitComplete:r,presenceAffectsLayout:i=!0,mode:o="sync",propagate:s=!1,anchorX:a="left",anchorY:l="top",root:u})=>{const[c,d]=MS(s),p=N.useMemo(()=>Of(e),[e]),f=s&&!c?[]:p.map(To),h=N.useRef(!0),S=N.useRef(p),A=zc(()=>new Map),m=N.useRef(new Set),[g,y]=N.useState(p),[b,k]=N.useState(p);oy(()=>{h.current=!1,S.current=p;for(let D=0;D<b.length;D++){const R=To(b[D]);f.includes(R)?(A.delete(R),m.current.delete(R)):A.get(R)!==!0&&A.set(R,!1)}},[b,f.length,f.join("-")]);const P=[];if(p!==g){let D=[...p];for(let R=0;R<b.length;R++){const I=b[R],L=To(I);f.includes(L)||(D.splice(R,0,I),P.push(I))}return o==="wait"&&P.length&&(D=P),k(Of(D)),y(p),null}const{forceRender:T}=N.useContext(Mc);return w.jsx(w.Fragment,{children:b.map(D=>{const R=To(D),I=s&&!c?!1:p===b||f.includes(R),L=()=>{if(m.current.has(R))return;if(A.has(R))m.current.add(R),A.set(R,!0);else return;let B=!0;A.forEach(H=>{H||(B=!1)}),B&&(T==null||T(),k(S.current),s&&(d==null||d()),r&&r())};return w.jsx(gk,{isPresent:I,initial:!h.current||t?void 0:!1,custom:n,presenceAffectsLayout:i,mode:o,root:u,onExitComplete:I?void 0:L,anchorX:a,anchorY:l,children:D},R)})})},zS=N.createContext({strict:!1}),_f={animation:["animate","variants","whileHover","whileTap","exit","whileInView","whileFocus","whileDrag"],exit:["exit"],drag:["drag","dragControls"],focus:["whileFocus"],hover:["whileHover","onHoverStart","onHoverEnd"],tap:["whileTap","onTap","onTapStart","onTapCancel"],pan:["onPan","onPanStart","onPanSessionStart","onPanEnd"],inView:["whileInView","onViewportEnter","onViewportLeave"],layout:["layout","layoutId"]};let Uf=!1;function vk(){if(Uf)return;const e={};for(const n in _f)e[n]={isEnabled:t=>_f[n].some(r=>!!t[r])};aS(e),Uf=!0}function RS(){return vk(),tw()}function Ck(e){const n=RS();for(const t in e)n[t]={...n[t],...e[t]};aS(n)}const bk=new Set(["animate","exit","variants","initial","style","values","variants","transition","transformTemplate","custom","inherit","onBeforeLayoutMeasure","onAnimationStart","onAnimationComplete","onUpdate","onDragStart","onDrag","onDragEnd","onMeasureDragConstraints","onDirectionLock","onDragTransitionEnd","_dragX","_dragY","onHoverStart","onHoverEnd","onViewportEnter","onViewportLeave","globalTapTarget","propagate","ignoreStrict","viewport"]);function Ns(e){return e.startsWith("while")||e.startsWith("drag")&&e!=="draggable"||e.startsWith("layout")||e.startsWith("onTap")||e.startsWith("onPan")||e.startsWith("onLayout")||bk.has(e)}let LS=e=>!Ns(e);function Pk(e){typeof e=="function"&&(LS=n=>n.startsWith("on")?!Ns(n):e(n))}try{Pk(require("@emotion/is-prop-valid").default)}catch{}function Ak(e,n,t){const r={};for(const i in e)i==="values"&&typeof e.values=="object"||Ie(e[i])||(LS(i)||t===!0&&Ns(i)||!n&&!Ns(i)||e.draggable&&i.startsWith("onDrag"))&&(r[i]=e[i]);return r}const ia=N.createContext({});function wk(e,n){if(ra(e)){const{initial:t,animate:r}=e;return{initial:t===!1||Hi(t)?t:void 0,animate:Hi(r)?r:void 0}}return e.inherit!==!1?n:{}}function kk(e){const{initial:n,animate:t}=wk(e,N.useContext(ia));return N.useMemo(()=>({initial:n,animate:t}),[Ff(n),Ff(t)])}function Ff(e){return Array.isArray(e)?e.join(" "):e}const rd=()=>({style:{},transform:{},transformOrigin:{},vars:{}});function NS(e,n,t){for(const r in n)!Ie(n[r])&&!mS(r,t)&&(e[r]=n[r])}function Dk({transformTemplate:e},n){return N.useMemo(()=>{const t=rd();return ed(t,n,e),Object.assign({},t.vars,t.style)},[n])}function Tk(e,n){const t=e.style||{},r={};return NS(r,t,e),Object.assign(r,Dk(e,n)),r}function xk(e,n){const t={},r=Tk(e,n);return e.drag&&e.dragListener!==!1&&(t.draggable=!1,r.userSelect=r.WebkitUserSelect=r.WebkitTouchCallout="none",r.touchAction=e.drag===!0?"none":`pan-${e.drag==="x"?"y":"x"}`),e.tabIndex===void 0&&(e.onTap||e.onTapStart||e.whileTap)&&(t.tabIndex=0),t.style=r,t}const GS=()=>({...rd(),attrs:{}});function Ik(e,n,t,r){const i=N.useMemo(()=>{const o=GS();return hS(o,n,yS(r),e.transformTemplate,e.style),{...o.attrs,style:{...o.style}}},[n]);if(e.style){const o={};NS(o,e.style,e),i.style={...o,...i.style}}return i}const Ek=["animate","circle","defs","desc","ellipse","g","image","line","filter","marker","mask","metadata","path","pattern","polygon","polyline","rect","stop","switch","symbol","svg","text","tspan","use","view"];function id(e){return typeof e!="string"||e.includes("-")?!1:!!(Ek.indexOf(e)>-1||/[A-Z]/u.test(e))}function Mk(e,n,t,{latestValues:r},i,o=!1,s){const l=(s??id(e)?Ik:xk)(n,r,i,e),u=Ak(n,typeof e=="string",o),c=e!==N.Fragment?{...u,...l,ref:t}:{},{children:d}=n,p=N.useMemo(()=>Ie(d)?d.get():d,[d]);return N.createElement(e,{...c,children:p})}function zk({scrapeMotionValuesFromProps:e,createRenderState:n},t,r,i){return{latestValues:Rk(t,r,i,e),renderState:n()}}function Rk(e,n,t,r){const i={},o=r(e,{});for(const p in o)i[p]=Qo(o[p]);let{initial:s,animate:a}=e;const l=ra(e),u=oS(e);n&&u&&!l&&e.inherit!==!1&&(s===void 0&&(s=n.initial),a===void 0&&(a=n.animate));let c=t?t.initial===!1:!1;c=c||s===!1;const d=c?a:s;if(d&&typeof d!="boolean"&&!ta(d)){const p=Array.isArray(d)?d:[d];for(let f=0;f<p.length;f++){const h=qc(e,p[f]);if(h){const{transitionEnd:S,transition:A,...m}=h;for(const g in m){let y=m[g];if(Array.isArray(y)){const b=c?y.length-1:0;y=y[b]}y!==null&&(i[g]=y)}for(const g in S)i[g]=S[g]}}}return i}const BS=e=>(n,t)=>{const r=N.useContext(ia),i=N.useContext(ea),o=()=>zk(e,n,r,i);return t?o():zc(o)},Lk=BS({scrapeMotionValuesFromProps:nd,createRenderState:rd}),Nk=BS({scrapeMotionValuesFromProps:SS,createRenderState:GS}),Gk=Symbol.for("motionComponentSymbol");function Bk(e,n,t){const r=N.useRef(t);N.useInsertionEffect(()=>{r.current=t});const i=N.useRef(null);return N.useCallback(o=>{var a;o&&((a=e.onMount)==null||a.call(e,o)),n&&(o?n.mount(o):n.unmount());const s=r.current;if(typeof s=="function")if(o){const l=s(o);typeof l=="function"&&(i.current=l)}else i.current?(i.current(),i.current=null):s(o);else s&&(s.current=o)},[n])}const VS=N.createContext({});function ir(e){return e&&typeof e=="object"&&Object.prototype.hasOwnProperty.call(e,"current")}function Vk(e,n,t,r,i,o){var y,b;const{visualElement:s}=N.useContext(ia),a=N.useContext(zS),l=N.useContext(ea),u=N.useContext(td),c=u.reducedMotion,d=u.skipAnimations,p=N.useRef(null),f=N.useRef(!1);r=r||a.renderer,!p.current&&r&&(p.current=r(e,{visualState:n,parent:s,props:t,presenceContext:l,blockInitialAnimation:l?l.initial===!1:!1,reducedMotionConfig:c,skipAnimations:d,isSVG:o}),f.current&&p.current&&(p.current.manuallyAnimateOnMount=!0));const h=p.current,S=N.useContext(VS);h&&!h.projection&&i&&(h.type==="html"||h.type==="svg")&&Ok(p.current,t,i,S);const A=N.useRef(!1);N.useInsertionEffect(()=>{h&&A.current&&h.update(t,l)});const m=t[qy],g=N.useRef(!!m&&typeof window<"u"&&!((y=window.MotionHandoffIsComplete)!=null&&y.call(window,m))&&((b=window.MotionHasOptimisedAnimation)==null?void 0:b.call(window,m)));return oy(()=>{f.current=!0,h&&(A.current=!0,window.MotionIsMounted=!0,h.updateFeatures(),h.scheduleRenderMicrotask(),g.current&&h.animationState&&h.animationState.animateChanges())}),N.useEffect(()=>{h&&(!g.current&&h.animationState&&h.animationState.animateChanges(),g.current&&(queueMicrotask(()=>{var k;(k=window.MotionHandoffMarkAsComplete)==null||k.call(window,m)}),g.current=!1),h.enteringChildren=void 0)}),h}function Ok(e,n,t,r){const{layoutId:i,layout:o,drag:s,dragConstraints:a,layoutScroll:l,layoutRoot:u,layoutAnchor:c,layoutCrossfade:d}=n;e.projection=new t(e.latestValues,n["data-framer-portal-id"]?void 0:OS(e.parent)),e.projection.setOptions({layoutId:i,layout:o,alwaysMeasureLayout:!!s||a&&ir(a),visualElement:e,animationType:typeof o=="string"?o:"both",initialPromotionConfig:r,crossfade:d,layoutScroll:l,layoutRoot:u,layoutAnchor:c})}function OS(e){if(e)return e.options.allowProjection!==!1?e.projection:OS(e.parent)}function qa(e,{forwardMotionProps:n=!1,type:t}={},r,i){r&&Ck(r);const o=t?t==="svg":id(e),s=o?Nk:Lk;function a(u,c){let d;const p={...N.useContext(td),...u,layoutId:_k(u)},{isStatic:f}=p,h=kk(u),S=s(u,f);if(!f&&typeof window<"u"){Uk();const A=Fk(p);d=A.MeasureLayout,h.visualElement=Vk(e,S,p,i,A.ProjectionNode,o)}return w.jsxs(ia.Provider,{value:h,children:[d&&h.visualElement?w.jsx(d,{visualElement:h.visualElement,...p}):null,Mk(e,u,Bk(S,h.visualElement,c),S,f,n,o)]})}a.displayName=`motion.${typeof e=="string"?e:`create(${e.displayName??e.name??""})`}`;const l=N.forwardRef(a);return l[Gk]=e,l}function _k({layoutId:e}){const n=N.useContext(Mc).id;return n&&e!==void 0?n+"-"+e:e}function Uk(e,n){N.useContext(zS).strict}function Fk(e){const n=RS(),{drag:t,layout:r}=n;if(!t&&!r)return{};const i={...t,...r};return{MeasureLayout:t!=null&&t.isEnabled(e)||r!=null&&r.isEnabled(e)?i.MeasureLayout:void 0,ProjectionNode:i.ProjectionNode}}function jk(e,n){if(typeof Proxy>"u")return qa;const t=new Map,r=(o,s)=>qa(o,s,e,n),i=(o,s)=>r(o,s);return new Proxy(i,{get:(o,s)=>s==="create"?r:(t.has(s)||t.set(s,qa(s,void 0,e,n)),t.get(s))})}const Wk=(e,n)=>n.isSVG??id(e)?new vw(n):new fw(n,{allowProjection:e!==N.Fragment});class Hk extends xt{constructor(n){super(n),n.animationState||(n.animationState=ww(n))}updateAnimationControlsSubscription(){const{animate:n}=this.node.getProps();ta(n)&&(this.unmountControls=n.subscribe(this.node))}mount(){this.updateAnimationControlsSubscription()}update(){const{animate:n}=this.node.getProps(),{animate:t}=this.node.prevProps||{};n!==t&&this.updateAnimationControlsSubscription()}unmount(){var n;this.node.animationState.reset(),(n=this.unmountControls)==null||n.call(this)}}let Kk=0;class qk extends xt{constructor(){super(...arguments),this.id=Kk++,this.isExitComplete=!1}update(){var o;if(!this.node.presenceContext)return;const{isPresent:n,onExitComplete:t}=this.node.presenceContext,{isPresent:r}=this.node.prevPresenceContext||{};if(!this.node.animationState||n===r)return;if(n&&r===!1){if(this.isExitComplete){const{initial:s,custom:a}=this.node.getProps();if(typeof s=="string"||typeof s=="object"&&s!==null&&!Array.isArray(s)){const l=Wt(this.node,s,a);if(l){const{transition:u,transitionEnd:c,...d}=l;for(const p in d)(o=this.node.getValue(p))==null||o.jump(d[p])}}this.node.animationState.reset(),this.node.animationState.animateChanges()}else this.node.animationState.setActive("exit",!1);this.isExitComplete=!1;return}const i=this.node.animationState.setActive("exit",!n);t&&!n&&i.then(()=>{this.isExitComplete=!0,t(this.id)})}mount(){const{register:n,onExitComplete:t}=this.node.presenceContext||{};t&&t(this.id),n&&(this.unmount=n(this.id))}unmount(){}}const $k={animation:{Feature:Hk},exit:{Feature:qk}};function ro(e){return{point:{x:e.pageX,y:e.pageY}}}const Zk=e=>n=>Xc(n)&&e(n,ro(n));function Pi(e,n,t,r){return Ki(e,n,Zk(t),r)}const _S=({current:e})=>e?e.ownerDocument.defaultView:null,jf=(e,n)=>Math.abs(e-n);function Xk(e,n){const t=jf(e.x,n.x),r=jf(e.y,n.y);return Math.sqrt(t**2+r**2)}const Wf=new Set(["auto","scroll"]);class US{constructor(n,t,{transformPagePoint:r,contextWindow:i=window,dragSnapToOrigin:o=!1,distanceThreshold:s=3,element:a}={}){if(this.startEvent=null,this.lastMoveEvent=null,this.lastMoveEventInfo=null,this.lastRawMoveEventInfo=null,this.handlers={},this.contextWindow=window,this.scrollPositions=new Map,this.removeScrollListeners=null,this.onElementScroll=f=>{this.handleScroll(f.target)},this.onWindowScroll=()=>{this.handleScroll(window)},this.updatePoint=()=>{if(!(this.lastMoveEvent&&this.lastMoveEventInfo))return;this.lastRawMoveEventInfo&&(this.lastMoveEventInfo=xo(this.lastRawMoveEventInfo,this.transformPagePoint));const f=$a(this.lastMoveEventInfo,this.history),h=this.startEvent!==null,S=Xk(f.offset,{x:0,y:0})>=this.distanceThreshold;if(!h&&!S)return;const{point:A}=f,{timestamp:m}=xe;this.history.push({...A,timestamp:m});const{onStart:g,onMove:y}=this.handlers;h||(g&&g(this.lastMoveEvent,f),this.startEvent=this.lastMoveEvent),y&&y(this.lastMoveEvent,f)},this.handlePointerMove=(f,h)=>{this.lastMoveEvent=f,this.lastRawMoveEventInfo=h,this.lastMoveEventInfo=xo(h,this.transformPagePoint),re.update(this.updatePoint,!0)},this.handlePointerUp=(f,h)=>{this.end();const{onEnd:S,onSessionEnd:A,resumeAnimation:m}=this.handlers;if((this.dragSnapToOrigin||!this.startEvent)&&m&&m(),!(this.lastMoveEvent&&this.lastMoveEventInfo))return;const g=$a(f.type==="pointercancel"?this.lastMoveEventInfo:xo(h,this.transformPagePoint),this.history);this.startEvent&&S&&S(f,g),A&&A(f,g)},!Xc(n))return;this.dragSnapToOrigin=o,this.handlers=t,this.transformPagePoint=r,this.distanceThreshold=s,this.contextWindow=i||window;const l=ro(n),u=xo(l,this.transformPagePoint),{point:c}=u,{timestamp:d}=xe;this.history=[{...c,timestamp:d}];const{onSessionStart:p}=t;p&&p(n,$a(u,this.history)),this.removeListeners=eo(Pi(this.contextWindow,"pointermove",this.handlePointerMove),Pi(this.contextWindow,"pointerup",this.handlePointerUp),Pi(this.contextWindow,"pointercancel",this.handlePointerUp)),a&&this.startScrollTracking(a)}startScrollTracking(n){let t=n.parentElement;for(;t;){const r=getComputedStyle(t);(Wf.has(r.overflowX)||Wf.has(r.overflowY))&&this.scrollPositions.set(t,{x:t.scrollLeft,y:t.scrollTop}),t=t.parentElement}this.scrollPositions.set(window,{x:window.scrollX,y:window.scrollY}),window.addEventListener("scroll",this.onElementScroll,{capture:!0}),window.addEventListener("scroll",this.onWindowScroll),this.removeScrollListeners=()=>{window.removeEventListener("scroll",this.onElementScroll,{capture:!0}),window.removeEventListener("scroll",this.onWindowScroll)}}handleScroll(n){const t=this.scrollPositions.get(n);if(!t)return;const r=n===window,i=r?{x:window.scrollX,y:window.scrollY}:{x:n.scrollLeft,y:n.scrollTop},o={x:i.x-t.x,y:i.y-t.y};o.x===0&&o.y===0||(r?this.lastMoveEventInfo&&(this.lastMoveEventInfo.point.x+=o.x,this.lastMoveEventInfo.point.y+=o.y):this.history.length>0&&(this.history[0].x-=o.x,this.history[0].y-=o.y),this.scrollPositions.set(n,i),re.update(this.updatePoint,!0))}updateHandlers(n){this.handlers=n}end(){this.removeListeners&&this.removeListeners(),this.removeScrollListeners&&this.removeScrollListeners(),this.scrollPositions.clear(),At(this.updatePoint)}}function xo(e,n){return n?{point:n(e.point)}:e}function Hf(e,n){return{x:e.x-n.x,y:e.y-n.y}}function $a({point:e},n){return{point:e,delta:Hf(e,FS(n)),offset:Hf(e,Qk(n)),velocity:Jk(n,.1)}}function Qk(e){return e[0]}function FS(e){return e[e.length-1]}function Jk(e,n){if(e.length<2)return{x:0,y:0};let t=e.length-1,r=null;const i=FS(e);for(;t>=0&&(r=e[t],!(i.timestamp-r.timestamp>rn(n)));)t--;if(!r)return{x:0,y:0};r===e[0]&&e.length>2&&i.timestamp-r.timestamp>rn(n)*2&&(r=e[1]);const o=pn(i.timestamp-r.timestamp);if(o===0)return{x:0,y:0};const s={x:(i.x-r.x)/o,y:(i.y-r.y)/o};return s.x===1/0&&(s.x=0),s.y===1/0&&(s.y=0),s}function Yk(e,{min:n,max:t},r){return n!==void 0&&e<n?e=r?te(n,e,r.min):Math.max(e,n):t!==void 0&&e>t&&(e=r?te(t,e,r.max):Math.min(e,t)),e}function Kf(e,n,t){return{min:n!==void 0?e.min+n:void 0,max:t!==void 0?e.max+t-(e.max-e.min):void 0}}function eD(e,{top:n,left:t,bottom:r,right:i}){return{x:Kf(e.x,t,i),y:Kf(e.y,n,r)}}function qf(e,n){let t=n.min-e.min,r=n.max-e.max;return n.max-n.min<e.max-e.min&&([t,r]=[r,t]),{min:t,max:r}}function nD(e,n){return{x:qf(e.x,n.x),y:qf(e.y,n.y)}}function tD(e,n){let t=.5;const r=Oe(e),i=Oe(n);return i>r?t=ji(n.min,n.max-r,e.min):r>i&&(t=ji(e.min,e.max-i,n.min)),_n(0,1,t)}function rD(e,n){const t={};return n.min!==void 0&&(t.min=n.min-e.min),n.max!==void 0&&(t.max=n.max-e.min),t}const wu=.35;function iD(e=wu){return e===!1?e=0:e===!0&&(e=wu),{x:$f(e,"left","right"),y:$f(e,"top","bottom")}}function $f(e,n,t){return{min:Zf(e,n),max:Zf(e,t)}}function Zf(e,n){return typeof e=="number"?e:e[n]||0}const oD=new WeakMap;class sD{constructor(n){this.openDragLock=null,this.isDragging=!1,this.currentDirection=null,this.originPoint={x:0,y:0},this.constraints=!1,this.hasMutatedConstraints=!1,this.elastic=Pe(),this.latestPointerEvent=null,this.latestPanInfo=null,this.visualElement=n}start(n,{snapToCursor:t=!1,distanceThreshold:r}={}){const{presenceContext:i}=this.visualElement;if(i&&i.isPresent===!1)return;const o=d=>{t&&this.snapToCursor(ro(d).point),this.stopAnimation()},s=(d,p)=>{const{drag:f,dragPropagation:h,onDragStart:S}=this.getProps();if(f&&!h&&(this.openDragLock&&this.openDragLock(),this.openDragLock=z0(f),!this.openDragLock))return;this.latestPointerEvent=d,this.latestPanInfo=p,this.isDragging=!0,this.currentDirection=null,this.resolveConstraints(),this.visualElement.projection&&(this.visualElement.projection.isAnimationBlocked=!0,this.visualElement.projection.target=void 0),zn(m=>{let g=this.getAxisMotionValue(m).get()||0;if(On.test(g)){const{projection:y}=this.visualElement;if(y&&y.layout){const b=y.layout.layoutBox[m];b&&(g=Oe(b)*(parseFloat(g)/100))}}this.originPoint[m]=g}),S&&re.update(()=>S(d,p),!1,!0),mu(this.visualElement,"transform");const{animationState:A}=this.visualElement;A&&A.setActive("whileDrag",!0)},a=(d,p)=>{this.latestPointerEvent=d,this.latestPanInfo=p;const{dragPropagation:f,dragDirectionLock:h,onDirectionLock:S,onDrag:A}=this.getProps();if(!f&&!this.openDragLock)return;const{offset:m}=p;if(h&&this.currentDirection===null){this.currentDirection=lD(m),this.currentDirection!==null&&S&&S(this.currentDirection);return}this.updateAxis("x",p.point,m),this.updateAxis("y",p.point,m),this.visualElement.render(),A&&re.update(()=>A(d,p),!1,!0)},l=(d,p)=>{this.latestPointerEvent=d,this.latestPanInfo=p,this.stop(d,p),this.latestPointerEvent=null,this.latestPanInfo=null},u=()=>{const{dragSnapToOrigin:d}=this.getProps();(d||this.constraints)&&this.startAnimation({x:0,y:0})},{dragSnapToOrigin:c}=this.getProps();this.panSession=new US(n,{onSessionStart:o,onStart:s,onMove:a,onSessionEnd:l,resumeAnimation:u},{transformPagePoint:this.visualElement.getTransformPagePoint(),dragSnapToOrigin:c,distanceThreshold:r,contextWindow:_S(this.visualElement),element:this.visualElement.current})}stop(n,t){const r=n||this.latestPointerEvent,i=t||this.latestPanInfo,o=this.isDragging;if(this.cancel(),!o||!i||!r)return;const{velocity:s}=i;this.startAnimation(s);const{onDragEnd:a}=this.getProps();a&&re.postRender(()=>a(r,i))}cancel(){this.isDragging=!1;const{projection:n,animationState:t}=this.visualElement;n&&(n.isAnimationBlocked=!1),this.endPanSession();const{dragPropagation:r}=this.getProps();!r&&this.openDragLock&&(this.openDragLock(),this.openDragLock=null),t&&t.setActive("whileDrag",!1)}endPanSession(){this.panSession&&this.panSession.end(),this.panSession=void 0}updateAxis(n,t,r){const{drag:i}=this.getProps();if(!r||!Io(n,i,this.currentDirection))return;const o=this.getAxisMotionValue(n);let s=this.originPoint[n]+r[n];this.constraints&&this.constraints[n]&&(s=Yk(s,this.constraints[n],this.elastic[n])),o.set(s)}resolveConstraints(){var o;const{dragConstraints:n,dragElastic:t}=this.getProps(),r=this.visualElement.projection&&!this.visualElement.projection.layout?this.visualElement.projection.measure(!1):(o=this.visualElement.projection)==null?void 0:o.layout,i=this.constraints;n&&ir(n)?this.constraints||(this.constraints=this.resolveRefConstraints()):n&&r?this.constraints=eD(r.layoutBox,n):this.constraints=!1,this.elastic=iD(t),i!==this.constraints&&!ir(n)&&r&&this.constraints&&!this.hasMutatedConstraints&&zn(s=>{this.constraints!==!1&&this.getAxisMotionValue(s)&&(this.constraints[s]=rD(r.layoutBox[s],this.constraints[s]))})}resolveRefConstraints(){const{dragConstraints:n,onMeasureDragConstraints:t}=this.getProps();if(!n||!ir(n))return!1;const r=n.current,{projection:i}=this.visualElement;if(!i||!i.layout)return!1;i.root&&(i.root.scroll=void 0,i.root.updateScroll());const o=aw(r,i.root,this.visualElement.getTransformPagePoint());let s=nD(i.layout.layoutBox,o);if(t){const a=t(iw(s));this.hasMutatedConstraints=!!a,a&&(s=uS(a))}return s}startAnimation(n){const{drag:t,dragMomentum:r,dragElastic:i,dragTransition:o,dragSnapToOrigin:s,onDragTransitionEnd:a}=this.getProps(),l=this.constraints||{},u=zn(c=>{if(!Io(c,t,this.currentDirection))return;let d=l&&l[c]||{};(s===!0||s===c)&&(d={min:0,max:0});const p=i?200:1e6,f=i?40:1e7,h={type:"inertia",velocity:r?n[c]:0,bounceStiffness:p,bounceDamping:f,timeConstant:750,restDelta:1,restSpeed:10,...o,...d};return this.startAxisValueAnimation(c,h)});return Promise.all(u).then(a)}startAxisValueAnimation(n,t){const r=this.getAxisMotionValue(n);return mu(this.visualElement,n),r.start(Kc(n,r,0,t,this.visualElement,!1))}stopAnimation(){zn(n=>this.getAxisMotionValue(n).stop())}getAxisMotionValue(n){const t=`_drag${n.toUpperCase()}`,i=this.visualElement.getProps()[t];return i||this.visualElement.getValue(n,this.visualElement.latestValues[n]??0)}snapToCursor(n){zn(t=>{const{drag:r}=this.getProps();if(!Io(t,r,this.currentDirection))return;const{projection:i}=this.visualElement,o=this.getAxisMotionValue(t);if(i&&i.layout){const{min:s,max:a}=i.layout.layoutBox[t],l=o.get()||0;o.set(n[t]-te(s,a,.5)+l)}})}scalePositionWithinConstraints(){if(!this.visualElement.current)return;const{drag:n,dragConstraints:t}=this.getProps(),{projection:r}=this.visualElement;if(!ir(t)||!r||!this.constraints)return;this.stopAnimation();const i={x:0,y:0};zn(s=>{const a=this.getAxisMotionValue(s);if(a&&this.constraints!==!1){const l=a.get();i[s]=tD({min:l,max:l},this.constraints[s])}});const{transformTemplate:o}=this.visualElement.getProps();this.visualElement.current.style.transform=o?o({},""):"none",r.root&&r.root.updateScroll(),r.updateLayout(),this.constraints=!1,this.resolveConstraints(),zn(s=>{if(!Io(s,n,null))return;const a=this.getAxisMotionValue(s),{min:l,max:u}=this.constraints[s];a.set(te(l,u,i[s]))}),this.visualElement.render()}addListeners(){if(!this.visualElement.current)return;oD.set(this.visualElement,this);const n=this.visualElement.current,t=Pi(n,"pointerdown",u=>{const{drag:c,dragListener:d=!0}=this.getProps(),p=u.target,f=p!==n&&V0(p);c&&d&&!f&&this.start(u)});let r;const i=()=>{const{dragConstraints:u}=this.getProps();ir(u)&&u.current&&(this.constraints=this.resolveRefConstraints(),r||(r=aD(n,u.current,()=>this.scalePositionWithinConstraints())))},{projection:o}=this.visualElement,s=o.addEventListener("measure",i);o&&!o.layout&&(o.root&&o.root.updateScroll(),o.updateLayout()),re.read(i);const a=Ki(window,"resize",()=>this.scalePositionWithinConstraints()),l=o.addEventListener("didUpdate",({delta:u,hasLayoutChanged:c})=>{this.isDragging&&c&&(zn(d=>{const p=this.getAxisMotionValue(d);p&&(this.originPoint[d]+=u[d].translate,p.set(p.get()+u[d].translate))}),this.visualElement.render())});return()=>{a(),t(),s(),l&&l(),r&&r()}}getProps(){const n=this.visualElement.getProps(),{drag:t=!1,dragDirectionLock:r=!1,dragPropagation:i=!1,dragConstraints:o=!1,dragElastic:s=wu,dragMomentum:a=!0}=n;return{...n,drag:t,dragDirectionLock:r,dragPropagation:i,dragConstraints:o,dragElastic:s,dragMomentum:a}}}function Xf(e){let n=!0;return()=>{if(n){n=!1;return}e()}}function aD(e,n,t){const r=tf(e,Xf(t)),i=tf(n,Xf(t));return()=>{r(),i()}}function Io(e,n,t){return(n===!0||n===e)&&(t===null||t===e)}function lD(e,n=10){let t=null;return Math.abs(e.y)>n?t="y":Math.abs(e.x)>n&&(t="x"),t}class uD extends xt{constructor(n){super(n),this.removeGroupControls=mn,this.removeListeners=mn,this.controls=new sD(n)}mount(){const{dragControls:n}=this.node.getProps();n&&(this.removeGroupControls=n.subscribe(this.controls)),this.removeListeners=this.controls.addListeners()||mn}update(){const{dragControls:n}=this.node.getProps(),{dragControls:t}=this.node.prevProps||{};n!==t&&(this.removeGroupControls(),n&&(this.removeGroupControls=n.subscribe(this.controls)))}unmount(){this.removeGroupControls(),this.removeListeners(),this.controls.isDragging||this.controls.endPanSession()}}const Za=e=>(n,t)=>{e&&re.update(()=>e(n,t),!1,!0)};class cD extends xt{constructor(){super(...arguments),this.removePointerDownListener=mn}onPointerDown(n){this.session=new US(n,this.createPanHandlers(),{transformPagePoint:this.node.getTransformPagePoint(),contextWindow:_S(this.node)})}createPanHandlers(){const{onPanSessionStart:n,onPanStart:t,onPan:r,onPanEnd:i}=this.node.getProps();return{onSessionStart:Za(n),onStart:Za(t),onMove:Za(r),onEnd:(o,s)=>{delete this.session,i&&re.postRender(()=>i(o,s))}}}mount(){this.removePointerDownListener=Pi(this.node.current,"pointerdown",n=>this.onPointerDown(n))}update(){this.session&&this.session.updateHandlers(this.createPanHandlers())}unmount(){this.removePointerDownListener(),this.session&&this.session.end()}}let Xa=!1;class dD extends N.Component{componentDidMount(){const{visualElement:n,layoutGroup:t,switchLayoutGroup:r,layoutId:i}=this.props,{projection:o}=n;o&&(t.group&&t.group.add(o),r&&r.register&&i&&r.register(o),Xa&&o.root.didUpdate(),o.addEventListener("animationComplete",()=>{this.safeToRemove()}),o.setOptions({...o.options,layoutDependency:this.props.layoutDependency,onExitComplete:()=>this.safeToRemove()})),Jo.hasEverUpdated=!0}getSnapshotBeforeUpdate(n){const{layoutDependency:t,visualElement:r,drag:i,isPresent:o}=this.props,{projection:s}=r;return s&&(s.isPresent=o,n.layoutDependency!==t&&s.setOptions({...s.options,layoutDependency:t}),Xa=!0,i||n.layoutDependency!==t||t===void 0||n.isPresent!==o?s.willUpdate():this.safeToRemove(),n.isPresent!==o&&(o?s.promote():s.relegate()||re.postRender(()=>{const a=s.getStack();(!a||!a.members.length)&&this.safeToRemove()}))),null}componentDidUpdate(){const{visualElement:n,layoutAnchor:t}=this.props,{projection:r}=n;r&&(r.options.layoutAnchor=t,r.root.didUpdate(),Zc.postRender(()=>{!r.currentAnimation&&r.isLead()&&this.safeToRemove()}))}componentWillUnmount(){const{visualElement:n,layoutGroup:t,switchLayoutGroup:r}=this.props,{projection:i}=n;Xa=!0,i&&(i.scheduleCheckAfterUnmount(),t&&t.group&&t.group.remove(i),r&&r.deregister&&r.deregister(i))}safeToRemove(){const{safeToRemove:n}=this.props;n&&n()}render(){return null}}function jS(e){const[n,t]=MS(),r=N.useContext(Mc);return w.jsx(dD,{...e,layoutGroup:r,switchLayoutGroup:N.useContext(VS),isPresent:n,safeToRemove:t})}const pD={pan:{Feature:cD},drag:{Feature:uD,ProjectionNode:ES,MeasureLayout:jS}};function Qf(e,n,t){const{props:r}=e;e.animationState&&r.whileHover&&e.animationState.setActive("whileHover",t==="Start");const i="onHover"+t,o=r[i];o&&re.postRender(()=>o(n,ro(n)))}class fD extends xt{mount(){const{current:n}=this.node;n&&(this.unmount=L0(n,(t,r)=>(Qf(this.node,r,"Start"),i=>Qf(this.node,i,"End"))))}unmount(){}}class mD extends xt{constructor(){super(...arguments),this.isActive=!1}onFocus(){let n=!1;try{n=this.node.current.matches(":focus-visible")}catch{n=!0}!n||!this.node.animationState||(this.node.animationState.setActive("whileFocus",!0),this.isActive=!0)}onBlur(){!this.isActive||!this.node.animationState||(this.node.animationState.setActive("whileFocus",!1),this.isActive=!1)}mount(){this.unmount=eo(Ki(this.node.current,"focus",()=>this.onFocus()),Ki(this.node.current,"blur",()=>this.onBlur()))}unmount(){}}function Jf(e,n,t){const{props:r}=e;if(e.current instanceof HTMLButtonElement&&e.current.disabled)return;e.animationState&&r.whileTap&&e.animationState.setActive("whileTap",t==="Start");const i="onTap"+(t==="End"?"":t),o=r[i];o&&re.postRender(()=>o(n,ro(n)))}class hD extends xt{mount(){const{current:n}=this.node;if(!n)return;const{globalTapTarget:t,propagate:r}=this.node.props;this.unmount=_0(n,(i,o)=>(Jf(this.node,o,"Start"),(s,{success:a})=>Jf(this.node,s,a?"End":"Cancel")),{useGlobalTarget:t,stopPropagation:(r==null?void 0:r.tap)===!1})}unmount(){}}const ku=new WeakMap,Qa=new WeakMap,gD=e=>{const n=ku.get(e.target);n&&n(e)},yD=e=>{e.forEach(gD)};function SD({root:e,...n}){const t=e||document;Qa.has(t)||Qa.set(t,{});const r=Qa.get(t),i=JSON.stringify(n);return r[i]||(r[i]=new IntersectionObserver(yD,{root:e,...n})),r[i]}function vD(e,n,t){const r=SD(n);return ku.set(e,t),r.observe(e),()=>{ku.delete(e),r.unobserve(e)}}const CD={some:0,all:1};class bD extends xt{constructor(){super(...arguments),this.hasEnteredView=!1,this.isInView=!1}startObserver(){var l;(l=this.stopObserver)==null||l.call(this);const{viewport:n={}}=this.node.getProps(),{root:t,margin:r,amount:i="some",once:o}=n,s={root:t?t.current:void 0,rootMargin:r,threshold:typeof i=="number"?i:CD[i]},a=u=>{const{isIntersecting:c}=u;if(this.isInView===c||(this.isInView=c,o&&!c&&this.hasEnteredView))return;c&&(this.hasEnteredView=!0),this.node.animationState&&this.node.animationState.setActive("whileInView",c);const{onViewportEnter:d,onViewportLeave:p}=this.node.getProps(),f=c?d:p;f&&f(u)};this.stopObserver=vD(this.node.current,s,a)}mount(){this.startObserver()}update(){if(typeof IntersectionObserver>"u")return;const{props:n,prevProps:t}=this.node;["amount","margin","root"].some(PD(n,t))&&this.startObserver()}unmount(){var n;(n=this.stopObserver)==null||n.call(this),this.hasEnteredView=!1,this.isInView=!1}}function PD({viewport:e={}},{viewport:n={}}={}){return t=>e[t]!==n[t]}const AD={inView:{Feature:bD},tap:{Feature:hD},focus:{Feature:mD},hover:{Feature:fD}},wD={layout:{ProjectionNode:ES,MeasureLayout:jS}},kD={...$k,...AD,...pD,...wD},qi=jk(kD,Wk);function DD({children:e,currentView:n,onNavigate:t,onExportToggle:r,data:i,onOpenDoc:o}){const[s,a]=N.useState(!1),[l,u]=N.useState("");N.useEffect(()=>{const f=h=>{(h.ctrlKey||h.metaKey)&&h.key==="k"&&(h.preventDefault(),a(!0))};return window.addEventListener("keydown",f),()=>window.removeEventListener("keydown",f)},[]);const c=i?[...i.capabilities,...i.tasks]:[],d=l.trim()===""?[]:c.filter(f=>{const h=l.toLowerCase().replace(/-/g," "),S=f.id.toLowerCase().replace(/-/g," "),A=f.title.toLowerCase().replace(/-/g," "),m=f.content?f.content.toLowerCase().replace(/-/g," "):"";return S.includes(h)||A.includes(h)||m.includes(h)}).slice(0,10),p=[{id:"matrix",label:"SDLC Matrix",icon:SP},{id:"docs",label:"Documentation",icon:mP},{id:"traceability",label:"Traceability",icon:gP}];return w.jsxs("div",{className:"flex h-screen overflow-hidden",children:[w.jsxs("aside",{className:"w-64 bg-slate-950 border-r border-slate-800 flex flex-col",children:[w.jsx("div",{className:"h-16 flex items-center px-6 border-b border-slate-800",children:w.jsx("img",{src:"/secure-sdlc/symphonize-logo.png",alt:"Symphonize",className:"h-8"})}),w.jsx("nav",{className:"flex-1 px-4 py-6 space-y-2",children:p.map(f=>{const h=f.icon,S=n===f.id;return w.jsxs("button",{onClick:()=>t(f.id),className:`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${S?"bg-blue-500/10 text-blue-400 border border-blue-500/20":"text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"}`,children:[w.jsx(h,{className:"w-5 h-5 mr-3"}),w.jsx("span",{className:"font-medium",children:f.label})]},f.id)})})]}),w.jsxs("main",{className:"flex-1 flex flex-col h-full overflow-hidden relative",children:[w.jsxs("header",{className:"h-16 flex items-center justify-between px-8 bg-slate-900/50 backdrop-blur-md border-b border-slate-800 z-10",children:[w.jsx("h2",{className:"text-xl font-semibold text-slate-100 capitalize",children:n==="docs"?"Documentation Center":`${n} View`}),w.jsxs("div",{className:"flex items-center space-x-4",children:[w.jsxs("button",{onClick:()=>{a(!0),u("")},className:"flex items-center px-4 py-2 bg-slate-800 border border-slate-700 rounded-md text-sm text-slate-400 hover:text-slate-200 transition-colors w-64",children:[w.jsx(Np,{className:"w-4 h-4 mr-2"}),w.jsx("span",{children:"Search capabilities..."}),w.jsx("span",{className:"ml-auto text-xs bg-slate-700 px-1.5 py-0.5 rounded",children:"Ctrl+K"})]}),w.jsxs("button",{onClick:r,className:"flex items-center px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-md text-sm text-slate-200 transition-colors",children:[w.jsx(PP,{className:"w-4 h-4 mr-2"}),"Quick Guide"]})]})]}),w.jsx("div",{className:"flex-1 overflow-auto bg-slate-900",children:e})]}),w.jsx(Sk,{children:s&&w.jsx(qi.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},className:"fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center pt-[20vh]",onClick:()=>a(!1),children:w.jsxs(qi.div,{initial:{scale:.95,opacity:0},animate:{scale:1,opacity:1},exit:{scale:.95,opacity:0},className:"w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[60vh]",onClick:f=>f.stopPropagation(),children:[w.jsxs("div",{className:"flex items-center px-4 py-3 border-b border-slate-700",children:[w.jsx(Np,{className:"w-5 h-5 text-slate-400 mr-3"}),w.jsx("input",{type:"text",autoFocus:!0,placeholder:"Search capabilities, tasks, or keywords...",className:"flex-1 bg-transparent border-none outline-none text-slate-100 placeholder:text-slate-500",value:l,onChange:f=>u(f.target.value)})]}),w.jsx("div",{className:"overflow-y-auto",children:l.trim()===""?w.jsx("div",{className:"p-4 text-center text-sm text-slate-500",children:"Type to search across all C-Series and T-Series documents."}):d.length>0?w.jsx("div",{className:"py-2",children:d.map(f=>w.jsxs("button",{onClick:()=>{o(f.id),a(!1)},className:"w-full text-left px-4 py-3 hover:bg-slate-800 flex items-center transition-colors",children:[w.jsx("span",{className:"font-mono text-sm font-bold text-blue-400 w-16",children:f.id}),w.jsx("span",{className:"text-slate-300 ml-4 truncate",children:f.title})]},f.id))}):w.jsxs("div",{className:"p-4 text-center text-sm text-slate-500",children:['No results found for "',l,'".']})})]})})})]})}function TD({data:e,onOpenDoc:n}){return w.jsxs("div",{className:"p-8",children:[w.jsxs("div",{className:"mb-8",children:[w.jsx("h1",{className:"text-3xl font-bold text-white mb-2",children:"Secure SDLC Matrix"}),w.jsx("p",{className:"text-slate-400",children:"High-level capability overview across the software development lifecycle."})]}),w.jsx("div",{className:"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6",children:e.phases.map((t,r)=>w.jsxs("div",{className:"flex flex-col h-full",children:[w.jsxs("div",{className:"mb-4 pb-2 border-b border-slate-700",children:[w.jsx("h3",{className:"text-lg font-semibold text-slate-200",children:t.title}),w.jsx("p",{className:"text-xs text-slate-500",children:t.description})]}),w.jsxs("div",{className:"flex-1 space-y-3",children:[e.capabilities.filter(i=>i.phaseId===t.id).map((i,o)=>w.jsxs(qi.div,{initial:{opacity:0,y:10},animate:{opacity:1,y:0},transition:{delay:r*.1+o*.05},onClick:()=>n(i.id),className:"p-4 bg-slate-800 border border-slate-700 rounded-lg cursor-pointer hover:border-blue-500/50 hover:bg-slate-750 transition-all group",children:[w.jsxs("div",{className:"flex items-center justify-between mb-2",children:[w.jsx("span",{className:"text-xs font-mono font-bold text-blue-400 bg-blue-400/10 px-2 py-1 rounded",children:i.id}),w.jsxs("span",{className:"text-xs text-slate-500",children:[i.linkedTasks.length," Tasks"]})]}),w.jsx("h4",{className:"text-sm font-medium text-slate-200 group-hover:text-blue-300 transition-colors",children:i.title})]},i.id)),e.capabilities.filter(i=>i.phaseId===t.id).length===0&&w.jsx("div",{className:"p-4 border border-dashed border-slate-700 rounded-lg text-center opacity-50",children:w.jsx("span",{className:"text-xs text-slate-500",children:"No capabilities defined"})})]})]},t.id))})]})}function xD(e,n){const t={};return(e[e.length-1]===""?[...e,""]:e).join((t.padRight?" ":"")+","+(t.padLeft===!1?"":" ")).trim()}const ID=/^[$_\p{ID_Start}][$_\u{200C}\u{200D}\p{ID_Continue}]*$/u,ED=/^[$_\p{ID_Start}][-$_\u{200C}\u{200D}\p{ID_Continue}]*$/u,MD={};function Yf(e,n){return(MD.jsx?ED:ID).test(e)}const zD=/[ \t\n\f\r]/g;function RD(e){return typeof e=="object"?e.type==="text"?em(e.value):!1:em(e)}function em(e){return e.replace(zD,"")===""}class io{constructor(n,t,r){this.normal=t,this.property=n,r&&(this.space=r)}}io.prototype.normal={};io.prototype.property={};io.prototype.space=void 0;function WS(e,n){const t={},r={};for(const i of e)Object.assign(t,i.property),Object.assign(r,i.normal);return new io(t,r,n)}function Du(e){return e.toLowerCase()}class Xe{constructor(n,t){this.attribute=t,this.property=n}}Xe.prototype.attribute="";Xe.prototype.booleanish=!1;Xe.prototype.boolean=!1;Xe.prototype.commaOrSpaceSeparated=!1;Xe.prototype.commaSeparated=!1;Xe.prototype.defined=!1;Xe.prototype.mustUseProperty=!1;Xe.prototype.number=!1;Xe.prototype.overloadedBoolean=!1;Xe.prototype.property="";Xe.prototype.spaceSeparated=!1;Xe.prototype.space=void 0;let LD=0;const W=Jt(),Se=Jt(),Tu=Jt(),z=Jt(),ie=Jt(),Dr=Jt(),Je=Jt();function Jt(){return 2**++LD}const xu=Object.freeze(Object.defineProperty({__proto__:null,boolean:W,booleanish:Se,commaOrSpaceSeparated:Je,commaSeparated:Dr,number:z,overloadedBoolean:Tu,spaceSeparated:ie},Symbol.toStringTag,{value:"Module"})),Ja=Object.keys(xu);class od extends Xe{constructor(n,t,r,i){let o=-1;if(super(n,t),nm(this,"space",i),typeof r=="number")for(;++o<Ja.length;){const s=Ja[o];nm(this,Ja[o],(r&xu[s])===xu[s])}}}od.prototype.defined=!0;function nm(e,n,t){t&&(e[n]=t)}function jr(e){const n={},t={};for(const[r,i]of Object.entries(e.properties)){const o=new od(r,e.transform(e.attributes||{},r),i,e.space);e.mustUseProperty&&e.mustUseProperty.includes(r)&&(o.mustUseProperty=!0),n[r]=o,t[Du(r)]=r,t[Du(o.attribute)]=r}return new io(n,t,e.space)}const HS=jr({properties:{ariaActiveDescendant:null,ariaAtomic:Se,ariaAutoComplete:null,ariaBusy:Se,ariaChecked:Se,ariaColCount:z,ariaColIndex:z,ariaColSpan:z,ariaControls:ie,ariaCurrent:null,ariaDescribedBy:ie,ariaDetails:null,ariaDisabled:Se,ariaDropEffect:ie,ariaErrorMessage:null,ariaExpanded:Se,ariaFlowTo:ie,ariaGrabbed:Se,ariaHasPopup:null,ariaHidden:Se,ariaInvalid:null,ariaKeyShortcuts:null,ariaLabel:null,ariaLabelledBy:ie,ariaLevel:z,ariaLive:null,ariaModal:Se,ariaMultiLine:Se,ariaMultiSelectable:Se,ariaOrientation:null,ariaOwns:ie,ariaPlaceholder:null,ariaPosInSet:z,ariaPressed:Se,ariaReadOnly:Se,ariaRelevant:null,ariaRequired:Se,ariaRoleDescription:ie,ariaRowCount:z,ariaRowIndex:z,ariaRowSpan:z,ariaSelected:Se,ariaSetSize:z,ariaSort:null,ariaValueMax:z,ariaValueMin:z,ariaValueNow:z,ariaValueText:null,role:null},transform(e,n){return n==="role"?n:"aria-"+n.slice(4).toLowerCase()}});function KS(e,n){return n in e?e[n]:n}function qS(e,n){return KS(e,n.toLowerCase())}const ND=jr({attributes:{acceptcharset:"accept-charset",classname:"class",htmlfor:"for",httpequiv:"http-equiv"},mustUseProperty:["checked","multiple","muted","selected"],properties:{abbr:null,accept:Dr,acceptCharset:ie,accessKey:ie,action:null,allow:null,allowFullScreen:W,allowPaymentRequest:W,allowUserMedia:W,alt:null,as:null,async:W,autoCapitalize:null,autoComplete:ie,autoFocus:W,autoPlay:W,blocking:ie,capture:null,charSet:null,checked:W,cite:null,className:ie,cols:z,colSpan:null,content:null,contentEditable:Se,controls:W,controlsList:ie,coords:z|Dr,crossOrigin:null,data:null,dateTime:null,decoding:null,default:W,defer:W,dir:null,dirName:null,disabled:W,download:Tu,draggable:Se,encType:null,enterKeyHint:null,fetchPriority:null,form:null,formAction:null,formEncType:null,formMethod:null,formNoValidate:W,formTarget:null,headers:ie,height:z,hidden:Tu,high:z,href:null,hrefLang:null,htmlFor:ie,httpEquiv:ie,id:null,imageSizes:null,imageSrcSet:null,inert:W,inputMode:null,integrity:null,is:null,isMap:W,itemId:null,itemProp:ie,itemRef:ie,itemScope:W,itemType:ie,kind:null,label:null,lang:null,language:null,list:null,loading:null,loop:W,low:z,manifest:null,max:null,maxLength:z,media:null,method:null,min:null,minLength:z,multiple:W,muted:W,name:null,nonce:null,noModule:W,noValidate:W,onAbort:null,onAfterPrint:null,onAuxClick:null,onBeforeMatch:null,onBeforePrint:null,onBeforeToggle:null,onBeforeUnload:null,onBlur:null,onCancel:null,onCanPlay:null,onCanPlayThrough:null,onChange:null,onClick:null,onClose:null,onContextLost:null,onContextMenu:null,onContextRestored:null,onCopy:null,onCueChange:null,onCut:null,onDblClick:null,onDrag:null,onDragEnd:null,onDragEnter:null,onDragExit:null,onDragLeave:null,onDragOver:null,onDragStart:null,onDrop:null,onDurationChange:null,onEmptied:null,onEnded:null,onError:null,onFocus:null,onFormData:null,onHashChange:null,onInput:null,onInvalid:null,onKeyDown:null,onKeyPress:null,onKeyUp:null,onLanguageChange:null,onLoad:null,onLoadedData:null,onLoadedMetadata:null,onLoadEnd:null,onLoadStart:null,onMessage:null,onMessageError:null,onMouseDown:null,onMouseEnter:null,onMouseLeave:null,onMouseMove:null,onMouseOut:null,onMouseOver:null,onMouseUp:null,onOffline:null,onOnline:null,onPageHide:null,onPageShow:null,onPaste:null,onPause:null,onPlay:null,onPlaying:null,onPopState:null,onProgress:null,onRateChange:null,onRejectionHandled:null,onReset:null,onResize:null,onScroll:null,onScrollEnd:null,onSecurityPolicyViolation:null,onSeeked:null,onSeeking:null,onSelect:null,onSlotChange:null,onStalled:null,onStorage:null,onSubmit:null,onSuspend:null,onTimeUpdate:null,onToggle:null,onUnhandledRejection:null,onUnload:null,onVolumeChange:null,onWaiting:null,onWheel:null,open:W,optimum:z,pattern:null,ping:ie,placeholder:null,playsInline:W,popover:null,popoverTarget:null,popoverTargetAction:null,poster:null,preload:null,readOnly:W,referrerPolicy:null,rel:ie,required:W,reversed:W,rows:z,rowSpan:z,sandbox:ie,scope:null,scoped:W,seamless:W,selected:W,shadowRootClonable:W,shadowRootDelegatesFocus:W,shadowRootMode:null,shape:null,size:z,sizes:null,slot:null,span:z,spellCheck:Se,src:null,srcDoc:null,srcLang:null,srcSet:null,start:z,step:null,style:null,tabIndex:z,target:null,title:null,translate:null,type:null,typeMustMatch:W,useMap:null,value:Se,width:z,wrap:null,writingSuggestions:null,align:null,aLink:null,archive:ie,axis:null,background:null,bgColor:null,border:z,borderColor:null,bottomMargin:z,cellPadding:null,cellSpacing:null,char:null,charOff:null,classId:null,clear:null,code:null,codeBase:null,codeType:null,color:null,compact:W,declare:W,event:null,face:null,frame:null,frameBorder:null,hSpace:z,leftMargin:z,link:null,longDesc:null,lowSrc:null,marginHeight:z,marginWidth:z,noResize:W,noHref:W,noShade:W,noWrap:W,object:null,profile:null,prompt:null,rev:null,rightMargin:z,rules:null,scheme:null,scrolling:Se,standby:null,summary:null,text:null,topMargin:z,valueType:null,version:null,vAlign:null,vLink:null,vSpace:z,allowTransparency:null,autoCorrect:null,autoSave:null,disablePictureInPicture:W,disableRemotePlayback:W,prefix:null,property:null,results:z,security:null,unselectable:null},space:"html",transform:qS}),GD=jr({attributes:{accentHeight:"accent-height",alignmentBaseline:"alignment-baseline",arabicForm:"arabic-form",baselineShift:"baseline-shift",capHeight:"cap-height",className:"class",clipPath:"clip-path",clipRule:"clip-rule",colorInterpolation:"color-interpolation",colorInterpolationFilters:"color-interpolation-filters",colorProfile:"color-profile",colorRendering:"color-rendering",crossOrigin:"crossorigin",dataType:"datatype",dominantBaseline:"dominant-baseline",enableBackground:"enable-background",fillOpacity:"fill-opacity",fillRule:"fill-rule",floodColor:"flood-color",floodOpacity:"flood-opacity",fontFamily:"font-family",fontSize:"font-size",fontSizeAdjust:"font-size-adjust",fontStretch:"font-stretch",fontStyle:"font-style",fontVariant:"font-variant",fontWeight:"font-weight",glyphName:"glyph-name",glyphOrientationHorizontal:"glyph-orientation-horizontal",glyphOrientationVertical:"glyph-orientation-vertical",hrefLang:"hreflang",horizAdvX:"horiz-adv-x",horizOriginX:"horiz-origin-x",horizOriginY:"horiz-origin-y",imageRendering:"image-rendering",letterSpacing:"letter-spacing",lightingColor:"lighting-color",markerEnd:"marker-end",markerMid:"marker-mid",markerStart:"marker-start",navDown:"nav-down",navDownLeft:"nav-down-left",navDownRight:"nav-down-right",navLeft:"nav-left",navNext:"nav-next",navPrev:"nav-prev",navRight:"nav-right",navUp:"nav-up",navUpLeft:"nav-up-left",navUpRight:"nav-up-right",onAbort:"onabort",onActivate:"onactivate",onAfterPrint:"onafterprint",onBeforePrint:"onbeforeprint",onBegin:"onbegin",onCancel:"oncancel",onCanPlay:"oncanplay",onCanPlayThrough:"oncanplaythrough",onChange:"onchange",onClick:"onclick",onClose:"onclose",onCopy:"oncopy",onCueChange:"oncuechange",onCut:"oncut",onDblClick:"ondblclick",onDrag:"ondrag",onDragEnd:"ondragend",onDragEnter:"ondragenter",onDragExit:"ondragexit",onDragLeave:"ondragleave",onDragOver:"ondragover",onDragStart:"ondragstart",onDrop:"ondrop",onDurationChange:"ondurationchange",onEmptied:"onemptied",onEnd:"onend",onEnded:"onended",onError:"onerror",onFocus:"onfocus",onFocusIn:"onfocusin",onFocusOut:"onfocusout",onHashChange:"onhashchange",onInput:"oninput",onInvalid:"oninvalid",onKeyDown:"onkeydown",onKeyPress:"onkeypress",onKeyUp:"onkeyup",onLoad:"onload",onLoadedData:"onloadeddata",onLoadedMetadata:"onloadedmetadata",onLoadStart:"onloadstart",onMessage:"onmessage",onMouseDown:"onmousedown",onMouseEnter:"onmouseenter",onMouseLeave:"onmouseleave",onMouseMove:"onmousemove",onMouseOut:"onmouseout",onMouseOver:"onmouseover",onMouseUp:"onmouseup",onMouseWheel:"onmousewheel",onOffline:"onoffline",onOnline:"ononline",onPageHide:"onpagehide",onPageShow:"onpageshow",onPaste:"onpaste",onPause:"onpause",onPlay:"onplay",onPlaying:"onplaying",onPopState:"onpopstate",onProgress:"onprogress",onRateChange:"onratechange",onRepeat:"onrepeat",onReset:"onreset",onResize:"onresize",onScroll:"onscroll",onSeeked:"onseeked",onSeeking:"onseeking",onSelect:"onselect",onShow:"onshow",onStalled:"onstalled",onStorage:"onstorage",onSubmit:"onsubmit",onSuspend:"onsuspend",onTimeUpdate:"ontimeupdate",onToggle:"ontoggle",onUnload:"onunload",onVolumeChange:"onvolumechange",onWaiting:"onwaiting",onZoom:"onzoom",overlinePosition:"overline-position",overlineThickness:"overline-thickness",paintOrder:"paint-order",panose1:"panose-1",pointerEvents:"pointer-events",referrerPolicy:"referrerpolicy",renderingIntent:"rendering-intent",shapeRendering:"shape-rendering",stopColor:"stop-color",stopOpacity:"stop-opacity",strikethroughPosition:"strikethrough-position",strikethroughThickness:"strikethrough-thickness",strokeDashArray:"stroke-dasharray",strokeDashOffset:"stroke-dashoffset",strokeLineCap:"stroke-linecap",strokeLineJoin:"stroke-linejoin",strokeMiterLimit:"stroke-miterlimit",strokeOpacity:"stroke-opacity",strokeWidth:"stroke-width",tabIndex:"tabindex",textAnchor:"text-anchor",textDecoration:"text-decoration",textRendering:"text-rendering",transformOrigin:"transform-origin",typeOf:"typeof",underlinePosition:"underline-position",underlineThickness:"underline-thickness",unicodeBidi:"unicode-bidi",unicodeRange:"unicode-range",unitsPerEm:"units-per-em",vAlphabetic:"v-alphabetic",vHanging:"v-hanging",vIdeographic:"v-ideographic",vMathematical:"v-mathematical",vectorEffect:"vector-effect",vertAdvY:"vert-adv-y",vertOriginX:"vert-origin-x",vertOriginY:"vert-origin-y",wordSpacing:"word-spacing",writingMode:"writing-mode",xHeight:"x-height",playbackOrder:"playbackorder",timelineBegin:"timelinebegin"},properties:{about:Je,accentHeight:z,accumulate:null,additive:null,alignmentBaseline:null,alphabetic:z,amplitude:z,arabicForm:null,ascent:z,attributeName:null,attributeType:null,azimuth:z,bandwidth:null,baselineShift:null,baseFrequency:null,baseProfile:null,bbox:null,begin:null,bias:z,by:null,calcMode:null,capHeight:z,className:ie,clip:null,clipPath:null,clipPathUnits:null,clipRule:null,color:null,colorInterpolation:null,colorInterpolationFilters:null,colorProfile:null,colorRendering:null,content:null,contentScriptType:null,contentStyleType:null,crossOrigin:null,cursor:null,cx:null,cy:null,d:null,dataType:null,defaultAction:null,descent:z,diffuseConstant:z,direction:null,display:null,dur:null,divisor:z,dominantBaseline:null,download:W,dx:null,dy:null,edgeMode:null,editable:null,elevation:z,enableBackground:null,end:null,event:null,exponent:z,externalResourcesRequired:null,fill:null,fillOpacity:z,fillRule:null,filter:null,filterRes:null,filterUnits:null,floodColor:null,floodOpacity:null,focusable:null,focusHighlight:null,fontFamily:null,fontSize:null,fontSizeAdjust:null,fontStretch:null,fontStyle:null,fontVariant:null,fontWeight:null,format:null,fr:null,from:null,fx:null,fy:null,g1:Dr,g2:Dr,glyphName:Dr,glyphOrientationHorizontal:null,glyphOrientationVertical:null,glyphRef:null,gradientTransform:null,gradientUnits:null,handler:null,hanging:z,hatchContentUnits:null,hatchUnits:null,height:null,href:null,hrefLang:null,horizAdvX:z,horizOriginX:z,horizOriginY:z,id:null,ideographic:z,imageRendering:null,initialVisibility:null,in:null,in2:null,intercept:z,k:z,k1:z,k2:z,k3:z,k4:z,kernelMatrix:Je,kernelUnitLength:null,keyPoints:null,keySplines:null,keyTimes:null,kerning:null,lang:null,lengthAdjust:null,letterSpacing:null,lightingColor:null,limitingConeAngle:z,local:null,markerEnd:null,markerMid:null,markerStart:null,markerHeight:null,markerUnits:null,markerWidth:null,mask:null,maskContentUnits:null,maskUnits:null,mathematical:null,max:null,media:null,mediaCharacterEncoding:null,mediaContentEncodings:null,mediaSize:z,mediaTime:null,method:null,min:null,mode:null,name:null,navDown:null,navDownLeft:null,navDownRight:null,navLeft:null,navNext:null,navPrev:null,navRight:null,navUp:null,navUpLeft:null,navUpRight:null,numOctaves:null,observer:null,offset:null,onAbort:null,onActivate:null,onAfterPrint:null,onBeforePrint:null,onBegin:null,onCancel:null,onCanPlay:null,onCanPlayThrough:null,onChange:null,onClick:null,onClose:null,onCopy:null,onCueChange:null,onCut:null,onDblClick:null,onDrag:null,onDragEnd:null,onDragEnter:null,onDragExit:null,onDragLeave:null,onDragOver:null,onDragStart:null,onDrop:null,onDurationChange:null,onEmptied:null,onEnd:null,onEnded:null,onError:null,onFocus:null,onFocusIn:null,onFocusOut:null,onHashChange:null,onInput:null,onInvalid:null,onKeyDown:null,onKeyPress:null,onKeyUp:null,onLoad:null,onLoadedData:null,onLoadedMetadata:null,onLoadStart:null,onMessage:null,onMouseDown:null,onMouseEnter:null,onMouseLeave:null,onMouseMove:null,onMouseOut:null,onMouseOver:null,onMouseUp:null,onMouseWheel:null,onOffline:null,onOnline:null,onPageHide:null,onPageShow:null,onPaste:null,onPause:null,onPlay:null,onPlaying:null,onPopState:null,onProgress:null,onRateChange:null,onRepeat:null,onReset:null,onResize:null,onScroll:null,onSeeked:null,onSeeking:null,onSelect:null,onShow:null,onStalled:null,onStorage:null,onSubmit:null,onSuspend:null,onTimeUpdate:null,onToggle:null,onUnload:null,onVolumeChange:null,onWaiting:null,onZoom:null,opacity:null,operator:null,order:null,orient:null,orientation:null,origin:null,overflow:null,overlay:null,overlinePosition:z,overlineThickness:z,paintOrder:null,panose1:null,path:null,pathLength:z,patternContentUnits:null,patternTransform:null,patternUnits:null,phase:null,ping:ie,pitch:null,playbackOrder:null,pointerEvents:null,points:null,pointsAtX:z,pointsAtY:z,pointsAtZ:z,preserveAlpha:null,preserveAspectRatio:null,primitiveUnits:null,propagate:null,property:Je,r:null,radius:null,referrerPolicy:null,refX:null,refY:null,rel:Je,rev:Je,renderingIntent:null,repeatCount:null,repeatDur:null,requiredExtensions:Je,requiredFeatures:Je,requiredFonts:Je,requiredFormats:Je,resource:null,restart:null,result:null,rotate:null,rx:null,ry:null,scale:null,seed:null,shapeRendering:null,side:null,slope:null,snapshotTime:null,specularConstant:z,specularExponent:z,spreadMethod:null,spacing:null,startOffset:null,stdDeviation:null,stemh:null,stemv:null,stitchTiles:null,stopColor:null,stopOpacity:null,strikethroughPosition:z,strikethroughThickness:z,string:null,stroke:null,strokeDashArray:Je,strokeDashOffset:null,strokeLineCap:null,strokeLineJoin:null,strokeMiterLimit:z,strokeOpacity:z,strokeWidth:null,style:null,surfaceScale:z,syncBehavior:null,syncBehaviorDefault:null,syncMaster:null,syncTolerance:null,syncToleranceDefault:null,systemLanguage:Je,tabIndex:z,tableValues:null,target:null,targetX:z,targetY:z,textAnchor:null,textDecoration:null,textRendering:null,textLength:null,timelineBegin:null,title:null,transformBehavior:null,type:null,typeOf:Je,to:null,transform:null,transformOrigin:null,u1:null,u2:null,underlinePosition:z,underlineThickness:z,unicode:null,unicodeBidi:null,unicodeRange:null,unitsPerEm:z,values:null,vAlphabetic:z,vMathematical:z,vectorEffect:null,vHanging:z,vIdeographic:z,version:null,vertAdvY:z,vertOriginX:z,vertOriginY:z,viewBox:null,viewTarget:null,visibility:null,width:null,widths:null,wordSpacing:null,writingMode:null,x:null,x1:null,x2:null,xChannelSelector:null,xHeight:z,y:null,y1:null,y2:null,yChannelSelector:null,z:null,zoomAndPan:null},space:"svg",transform:KS}),$S=jr({properties:{xLinkActuate:null,xLinkArcRole:null,xLinkHref:null,xLinkRole:null,xLinkShow:null,xLinkTitle:null,xLinkType:null},space:"xlink",transform(e,n){return"xlink:"+n.slice(5).toLowerCase()}}),ZS=jr({attributes:{xmlnsxlink:"xmlns:xlink"},properties:{xmlnsXLink:null,xmlns:null},space:"xmlns",transform:qS}),XS=jr({properties:{xmlBase:null,xmlLang:null,xmlSpace:null},space:"xml",transform(e,n){return"xml:"+n.slice(3).toLowerCase()}}),BD={classId:"classID",dataType:"datatype",itemId:"itemID",strokeDashArray:"strokeDasharray",strokeDashOffset:"strokeDashoffset",strokeLineCap:"strokeLinecap",strokeLineJoin:"strokeLinejoin",strokeMiterLimit:"strokeMiterlimit",typeOf:"typeof",xLinkActuate:"xlinkActuate",xLinkArcRole:"xlinkArcrole",xLinkHref:"xlinkHref",xLinkRole:"xlinkRole",xLinkShow:"xlinkShow",xLinkTitle:"xlinkTitle",xLinkType:"xlinkType",xmlnsXLink:"xmlnsXlink"},VD=/[A-Z]/g,tm=/-[a-z]/g,OD=/^data[-\w.:]+$/i;function _D(e,n){const t=Du(n);let r=n,i=Xe;if(t in e.normal)return e.property[e.normal[t]];if(t.length>4&&t.slice(0,4)==="data"&&OD.test(n)){if(n.charAt(4)==="-"){const o=n.slice(5).replace(tm,FD);r="data"+o.charAt(0).toUpperCase()+o.slice(1)}else{const o=n.slice(4);if(!tm.test(o)){let s=o.replace(VD,UD);s.charAt(0)!=="-"&&(s="-"+s),n="data"+s}}i=od}return new i(r,n)}function UD(e){return"-"+e.toLowerCase()}function FD(e){return e.charAt(1).toUpperCase()}const jD=WS([HS,ND,$S,ZS,XS],"html"),sd=WS([HS,GD,$S,ZS,XS],"svg");function WD(e){return e.join(" ").trim()}var ad={},rm=/\/\*[^*]*\*+([^/*][^*]*\*+)*\//g,HD=/\n/g,KD=/^\s*/,qD=/^(\*?[-#/*\\\w]+(\[[0-9a-z_-]+\])?)\s*/,$D=/^:\s*/,ZD=/^((?:'(?:\\'|.)*?'|"(?:\\"|.)*?"|\([^)]*?\)|[^};])+)/,XD=/^[;\s]*/,QD=/^\s+|\s+$/g,JD=`
`,im="/",om="*",Nt="",YD="comment",eT="declaration";function nT(e,n){if(typeof e!="string")throw new TypeError("First argument must be a string");if(!e)return[];n=n||{};var t=1,r=1;function i(h){var S=h.match(HD);S&&(t+=S.length);var A=h.lastIndexOf(JD);r=~A?h.length-A:r+h.length}function o(){var h={line:t,column:r};return function(S){return S.position=new s(h),u(),S}}function s(h){this.start=h,this.end={line:t,column:r},this.source=n.source}s.prototype.content=e;function a(h){var S=new Error(n.source+":"+t+":"+r+": "+h);if(S.reason=h,S.filename=n.source,S.line=t,S.column=r,S.source=e,!n.silent)throw S}function l(h){var S=h.exec(e);if(S){var A=S[0];return i(A),e=e.slice(A.length),S}}function u(){l(KD)}function c(h){var S;for(h=h||[];S=d();)S!==!1&&h.push(S);return h}function d(){var h=o();if(!(im!=e.charAt(0)||om!=e.charAt(1))){for(var S=2;Nt!=e.charAt(S)&&(om!=e.charAt(S)||im!=e.charAt(S+1));)++S;if(S+=2,Nt===e.charAt(S-1))return a("End of comment missing");var A=e.slice(2,S-2);return r+=2,i(A),e=e.slice(S),r+=2,h({type:YD,comment:A})}}function p(){var h=o(),S=l(qD);if(S){if(d(),!l($D))return a("property missing ':'");var A=l(ZD),m=h({type:eT,property:sm(S[0].replace(rm,Nt)),value:A?sm(A[0].replace(rm,Nt)):Nt});return l(XD),m}}function f(){var h=[];c(h);for(var S;S=p();)S!==!1&&(h.push(S),c(h));return h}return u(),f()}function sm(e){return e?e.replace(QD,Nt):Nt}var tT=nT,rT=ns&&ns.__importDefault||function(e){return e&&e.__esModule?e:{default:e}};Object.defineProperty(ad,"__esModule",{value:!0});ad.default=oT;const iT=rT(tT);function oT(e,n){let t=null;if(!e||typeof e!="string")return t;const r=(0,iT.default)(e),i=typeof n=="function";return r.forEach(o=>{if(o.type!=="declaration")return;const{property:s,value:a}=o;i?n(s,a,o):a&&(t=t||{},t[s]=a)}),t}var oa={};Object.defineProperty(oa,"__esModule",{value:!0});oa.camelCase=void 0;var sT=/^--[a-zA-Z0-9_-]+$/,aT=/-([a-z])/g,lT=/^[^-]+$/,uT=/^-(webkit|moz|ms|o|khtml)-/,cT=/^-(ms)-/,dT=function(e){return!e||lT.test(e)||sT.test(e)},pT=function(e,n){return n.toUpperCase()},am=function(e,n){return"".concat(n,"-")},fT=function(e,n){return n===void 0&&(n={}),dT(e)?e:(e=e.toLowerCase(),n.reactCompat?e=e.replace(cT,am):e=e.replace(uT,am),e.replace(aT,pT))};oa.camelCase=fT;var mT=ns&&ns.__importDefault||function(e){return e&&e.__esModule?e:{default:e}},hT=mT(ad),gT=oa;function Iu(e,n){var t={};return!e||typeof e!="string"||(0,hT.default)(e,function(r,i){r&&i&&(t[(0,gT.camelCase)(r,n)]=i)}),t}Iu.default=Iu;var yT=Iu;const ST=Wm(yT),QS=JS("end"),ld=JS("start");function JS(e){return n;function n(t){const r=t&&t.position&&t.position[e]||{};if(typeof r.line=="number"&&r.line>0&&typeof r.column=="number"&&r.column>0)return{line:r.line,column:r.column,offset:typeof r.offset=="number"&&r.offset>-1?r.offset:void 0}}}function vT(e){const n=ld(e),t=QS(e);if(n&&t)return{start:n,end:t}}function Ai(e){return!e||typeof e!="object"?"":"position"in e||"type"in e?lm(e.position):"start"in e||"end"in e?lm(e):"line"in e||"column"in e?Eu(e):""}function Eu(e){return um(e&&e.line)+":"+um(e&&e.column)}function lm(e){return Eu(e&&e.start)+"-"+Eu(e&&e.end)}function um(e){return e&&typeof e=="number"?e:1}class Ge extends Error{constructor(n,t,r){super(),typeof t=="string"&&(r=t,t=void 0);let i="",o={},s=!1;if(t&&("line"in t&&"column"in t?o={place:t}:"start"in t&&"end"in t?o={place:t}:"type"in t?o={ancestors:[t],place:t.position}:o={...t}),typeof n=="string"?i=n:!o.cause&&n&&(s=!0,i=n.message,o.cause=n),!o.ruleId&&!o.source&&typeof r=="string"){const l=r.indexOf(":");l===-1?o.ruleId=r:(o.source=r.slice(0,l),o.ruleId=r.slice(l+1))}if(!o.place&&o.ancestors&&o.ancestors){const l=o.ancestors[o.ancestors.length-1];l&&(o.place=l.position)}const a=o.place&&"start"in o.place?o.place.start:o.place;this.ancestors=o.ancestors||void 0,this.cause=o.cause||void 0,this.column=a?a.column:void 0,this.fatal=void 0,this.file="",this.message=i,this.line=a?a.line:void 0,this.name=Ai(o.place)||"1:1",this.place=o.place||void 0,this.reason=this.message,this.ruleId=o.ruleId||void 0,this.source=o.source||void 0,this.stack=s&&o.cause&&typeof o.cause.stack=="string"?o.cause.stack:"",this.actual=void 0,this.expected=void 0,this.note=void 0,this.url=void 0}}Ge.prototype.file="";Ge.prototype.name="";Ge.prototype.reason="";Ge.prototype.message="";Ge.prototype.stack="";Ge.prototype.column=void 0;Ge.prototype.line=void 0;Ge.prototype.ancestors=void 0;Ge.prototype.cause=void 0;Ge.prototype.fatal=void 0;Ge.prototype.place=void 0;Ge.prototype.ruleId=void 0;Ge.prototype.source=void 0;const ud={}.hasOwnProperty,CT=new Map,bT=/[A-Z]/g,PT=new Set(["table","tbody","thead","tfoot","tr"]),AT=new Set(["td","th"]),YS="https://github.com/syntax-tree/hast-util-to-jsx-runtime";function wT(e,n){if(!n||n.Fragment===void 0)throw new TypeError("Expected `Fragment` in options");const t=n.filePath||void 0;let r;if(n.development){if(typeof n.jsxDEV!="function")throw new TypeError("Expected `jsxDEV` in options when `development: true`");r=zT(t,n.jsxDEV)}else{if(typeof n.jsx!="function")throw new TypeError("Expected `jsx` in production options");if(typeof n.jsxs!="function")throw new TypeError("Expected `jsxs` in production options");r=MT(t,n.jsx,n.jsxs)}const i={Fragment:n.Fragment,ancestors:[],components:n.components||{},create:r,elementAttributeNameCase:n.elementAttributeNameCase||"react",evaluater:n.createEvaluater?n.createEvaluater():void 0,filePath:t,ignoreInvalidStyle:n.ignoreInvalidStyle||!1,passKeys:n.passKeys!==!1,passNode:n.passNode||!1,schema:n.space==="svg"?sd:jD,stylePropertyNameCase:n.stylePropertyNameCase||"dom",tableCellAlignToStyle:n.tableCellAlignToStyle!==!1},o=ev(i,e,void 0);return o&&typeof o!="string"?o:i.create(e,i.Fragment,{children:o||void 0},void 0)}function ev(e,n,t){if(n.type==="element")return kT(e,n,t);if(n.type==="mdxFlowExpression"||n.type==="mdxTextExpression")return DT(e,n);if(n.type==="mdxJsxFlowElement"||n.type==="mdxJsxTextElement")return xT(e,n,t);if(n.type==="mdxjsEsm")return TT(e,n);if(n.type==="root")return IT(e,n,t);if(n.type==="text")return ET(e,n)}function kT(e,n,t){const r=e.schema;let i=r;n.tagName.toLowerCase()==="svg"&&r.space==="html"&&(i=sd,e.schema=i),e.ancestors.push(n);const o=tv(e,n.tagName,!1),s=RT(e,n);let a=dd(e,n);return PT.has(n.tagName)&&(a=a.filter(function(l){return typeof l=="string"?!RD(l):!0})),nv(e,s,o,n),cd(s,a),e.ancestors.pop(),e.schema=r,e.create(n,o,s,t)}function DT(e,n){if(n.data&&n.data.estree&&e.evaluater){const r=n.data.estree.body[0];return r.type,e.evaluater.evaluateExpression(r.expression)}$i(e,n.position)}function TT(e,n){if(n.data&&n.data.estree&&e.evaluater)return e.evaluater.evaluateProgram(n.data.estree);$i(e,n.position)}function xT(e,n,t){const r=e.schema;let i=r;n.name==="svg"&&r.space==="html"&&(i=sd,e.schema=i),e.ancestors.push(n);const o=n.name===null?e.Fragment:tv(e,n.name,!0),s=LT(e,n),a=dd(e,n);return nv(e,s,o,n),cd(s,a),e.ancestors.pop(),e.schema=r,e.create(n,o,s,t)}function IT(e,n,t){const r={};return cd(r,dd(e,n)),e.create(n,e.Fragment,r,t)}function ET(e,n){return n.value}function nv(e,n,t,r){typeof t!="string"&&t!==e.Fragment&&e.passNode&&(n.node=r)}function cd(e,n){if(n.length>0){const t=n.length>1?n:n[0];t&&(e.children=t)}}function MT(e,n,t){return r;function r(i,o,s,a){const u=Array.isArray(s.children)?t:n;return a?u(o,s,a):u(o,s)}}function zT(e,n){return t;function t(r,i,o,s){const a=Array.isArray(o.children),l=ld(r);return n(i,o,s,a,{columnNumber:l?l.column-1:void 0,fileName:e,lineNumber:l?l.line:void 0},void 0)}}function RT(e,n){const t={};let r,i;for(i in n.properties)if(i!=="children"&&ud.call(n.properties,i)){const o=NT(e,i,n.properties[i]);if(o){const[s,a]=o;e.tableCellAlignToStyle&&s==="align"&&typeof a=="string"&&AT.has(n.tagName)?r=a:t[s]=a}}if(r){const o=t.style||(t.style={});o[e.stylePropertyNameCase==="css"?"text-align":"textAlign"]=r}return t}function LT(e,n){const t={};for(const r of n.attributes)if(r.type==="mdxJsxExpressionAttribute")if(r.data&&r.data.estree&&e.evaluater){const o=r.data.estree.body[0];o.type;const s=o.expression;s.type;const a=s.properties[0];a.type,Object.assign(t,e.evaluater.evaluateExpression(a.argument))}else $i(e,n.position);else{const i=r.name;let o;if(r.value&&typeof r.value=="object")if(r.value.data&&r.value.data.estree&&e.evaluater){const a=r.value.data.estree.body[0];a.type,o=e.evaluater.evaluateExpression(a.expression)}else $i(e,n.position);else o=r.value===null?!0:r.value;t[i]=o}return t}function dd(e,n){const t=[];let r=-1;const i=e.passKeys?new Map:CT;for(;++r<n.children.length;){const o=n.children[r];let s;if(e.passKeys){const l=o.type==="element"?o.tagName:o.type==="mdxJsxFlowElement"||o.type==="mdxJsxTextElement"?o.name:void 0;if(l){const u=i.get(l)||0;s=l+"-"+u,i.set(l,u+1)}}const a=ev(e,o,s);a!==void 0&&t.push(a)}return t}function NT(e,n,t){const r=_D(e.schema,n);if(!(t==null||typeof t=="number"&&Number.isNaN(t))){if(Array.isArray(t)&&(t=r.commaSeparated?xD(t):WD(t)),r.property==="style"){let i=typeof t=="object"?t:GT(e,String(t));return e.stylePropertyNameCase==="css"&&(i=BT(i)),["style",i]}return[e.elementAttributeNameCase==="react"&&r.space?BD[r.property]||r.property:r.attribute,t]}}function GT(e,n){try{return ST(n,{reactCompat:!0})}catch(t){if(e.ignoreInvalidStyle)return{};const r=t,i=new Ge("Cannot parse `style` attribute",{ancestors:e.ancestors,cause:r,ruleId:"style",source:"hast-util-to-jsx-runtime"});throw i.file=e.filePath||void 0,i.url=YS+"#cannot-parse-style-attribute",i}}function tv(e,n,t){let r;if(!t)r={type:"Literal",value:n};else if(n.includes(".")){const i=n.split(".");let o=-1,s;for(;++o<i.length;){const a=Yf(i[o])?{type:"Identifier",name:i[o]}:{type:"Literal",value:i[o]};s=s?{type:"MemberExpression",object:s,property:a,computed:!!(o&&a.type==="Literal"),optional:!1}:a}r=s}else r=Yf(n)&&!/^[a-z]/.test(n)?{type:"Identifier",name:n}:{type:"Literal",value:n};if(r.type==="Literal"){const i=r.value;return ud.call(e.components,i)?e.components[i]:i}if(e.evaluater)return e.evaluater.evaluateExpression(r);$i(e)}function $i(e,n){const t=new Ge("Cannot handle MDX estrees without `createEvaluater`",{ancestors:e.ancestors,place:n,ruleId:"mdx-estree",source:"hast-util-to-jsx-runtime"});throw t.file=e.filePath||void 0,t.url=YS+"#cannot-handle-mdx-estrees-without-createevaluater",t}function BT(e){const n={};let t;for(t in e)ud.call(e,t)&&(n[VT(t)]=e[t]);return n}function VT(e){let n=e.replace(bT,OT);return n.slice(0,3)==="ms-"&&(n="-"+n),n}function OT(e){return"-"+e.toLowerCase()}const Ya={action:["form"],cite:["blockquote","del","ins","q"],data:["object"],formAction:["button","input"],href:["a","area","base","link"],icon:["menuitem"],itemId:null,manifest:["html"],ping:["a","area"],poster:["video"],src:["audio","embed","iframe","img","input","script","source","track","video"]},_T={};function UT(e,n){const t=_T,r=typeof t.includeImageAlt=="boolean"?t.includeImageAlt:!0,i=typeof t.includeHtml=="boolean"?t.includeHtml:!0;return rv(e,r,i)}function rv(e,n,t){if(FT(e)){if("value"in e)return e.type==="html"&&!t?"":e.value;if(n&&"alt"in e&&e.alt)return e.alt;if("children"in e)return cm(e.children,n,t)}return Array.isArray(e)?cm(e,n,t):""}function cm(e,n,t){const r=[];let i=-1;for(;++i<e.length;)r[i]=rv(e[i],n,t);return r.join("")}function FT(e){return!!(e&&typeof e=="object")}const dm=document.createElement("i");function pd(e){const n="&"+e+";";dm.innerHTML=n;const t=dm.textContent;return t.charCodeAt(t.length-1)===59&&e!=="semi"||t===n?!1:t}function Un(e,n,t,r){const i=e.length;let o=0,s;if(n<0?n=-n>i?0:i+n:n=n>i?i:n,t=t>0?t:0,r.length<1e4)s=Array.from(r),s.unshift(n,t),e.splice(...s);else for(t&&e.splice(n,t);o<r.length;)s=r.slice(o,o+1e4),s.unshift(n,0),e.splice(...s),o+=1e4,n+=1e4}function cn(e,n){return e.length>0?(Un(e,e.length,0,n),e):n}const pm={}.hasOwnProperty;function jT(e){const n={};let t=-1;for(;++t<e.length;)WT(n,e[t]);return n}function WT(e,n){let t;for(t in n){const i=(pm.call(e,t)?e[t]:void 0)||(e[t]={}),o=n[t];let s;if(o)for(s in o){pm.call(i,s)||(i[s]=[]);const a=o[s];HT(i[s],Array.isArray(a)?a:a?[a]:[])}}}function HT(e,n){let t=-1;const r=[];for(;++t<n.length;)(n[t].add==="after"?e:r).push(n[t]);Un(e,0,0,r)}function iv(e,n){const t=Number.parseInt(e,n);return t<9||t===11||t>13&&t<32||t>126&&t<160||t>55295&&t<57344||t>64975&&t<65008||(t&65535)===65535||(t&65535)===65534||t>1114111?"�":String.fromCodePoint(t)}function Tr(e){return e.replace(/[\t\n\r ]+/g," ").replace(/^ | $/g,"").toLowerCase().toUpperCase()}const Gn=It(/[A-Za-z]/),nn=It(/[\dA-Za-z]/),KT=It(/[#-'*+\--9=?A-Z^-~]/);function Mu(e){return e!==null&&(e<32||e===127)}const zu=It(/\d/),qT=It(/[\dA-Fa-f]/),$T=It(/[!-/:-@[-`{-~]/);function U(e){return e!==null&&e<-2}function Ze(e){return e!==null&&(e<0||e===32)}function J(e){return e===-2||e===-1||e===32}const ZT=It(new RegExp("\\p{P}|\\p{S}","u")),XT=It(/\s/);function It(e){return n;function n(t){return t!==null&&t>-1&&e.test(String.fromCharCode(t))}}function Wr(e){const n=[];let t=-1,r=0,i=0;for(;++t<e.length;){const o=e.charCodeAt(t);let s="";if(o===37&&nn(e.charCodeAt(t+1))&&nn(e.charCodeAt(t+2)))i=2;else if(o<128)/[!#$&-;=?-Z_a-z~]/.test(String.fromCharCode(o))||(s=String.fromCharCode(o));else if(o>55295&&o<57344){const a=e.charCodeAt(t+1);o<56320&&a>56319&&a<57344?(s=String.fromCharCode(o,a),i=1):s="�"}else s=String.fromCharCode(o);s&&(n.push(e.slice(r,t),encodeURIComponent(s)),r=t+i+1,s=""),i&&(t+=i,i=0)}return n.join("")+e.slice(r)}function se(e,n,t,r){const i=r?r-1:Number.POSITIVE_INFINITY;let o=0;return s;function s(l){return J(l)?(e.enter(t),a(l)):n(l)}function a(l){return J(l)&&o++<i?(e.consume(l),a):(e.exit(t),n(l))}}const QT={tokenize:JT};function JT(e){const n=e.attempt(this.parser.constructs.contentInitial,r,i);let t;return n;function r(a){if(a===null){e.consume(a);return}return e.enter("lineEnding"),e.consume(a),e.exit("lineEnding"),se(e,n,"linePrefix")}function i(a){return e.enter("paragraph"),o(a)}function o(a){const l=e.enter("chunkText",{contentType:"text",previous:t});return t&&(t.next=l),t=l,s(a)}function s(a){if(a===null){e.exit("chunkText"),e.exit("paragraph"),e.consume(a);return}return U(a)?(e.consume(a),e.exit("chunkText"),o):(e.consume(a),s)}}const YT={tokenize:ex},fm={tokenize:nx};function ex(e){const n=this,t=[];let r=0,i,o,s;return a;function a(y){if(r<t.length){const b=t[r];return n.containerState=b[1],e.attempt(b[0].continuation,l,u)(y)}return u(y)}function l(y){if(r++,n.containerState._closeFlow){n.containerState._closeFlow=void 0,i&&g();const b=n.events.length;let k=b,P;for(;k--;)if(n.events[k][0]==="exit"&&n.events[k][1].type==="chunkFlow"){P=n.events[k][1].end;break}m(r);let T=b;for(;T<n.events.length;)n.events[T][1].end={...P},T++;return Un(n.events,k+1,0,n.events.slice(b)),n.events.length=T,u(y)}return a(y)}function u(y){if(r===t.length){if(!i)return p(y);if(i.currentConstruct&&i.currentConstruct.concrete)return h(y);n.interrupt=!!(i.currentConstruct&&!i._gfmTableDynamicInterruptHack)}return n.containerState={},e.check(fm,c,d)(y)}function c(y){return i&&g(),m(r),p(y)}function d(y){return n.parser.lazy[n.now().line]=r!==t.length,s=n.now().offset,h(y)}function p(y){return n.containerState={},e.attempt(fm,f,h)(y)}function f(y){return r++,t.push([n.currentConstruct,n.containerState]),p(y)}function h(y){if(y===null){i&&g(),m(0),e.consume(y);return}return i=i||n.parser.flow(n.now()),e.enter("chunkFlow",{_tokenizer:i,contentType:"flow",previous:o}),S(y)}function S(y){if(y===null){A(e.exit("chunkFlow"),!0),m(0),e.consume(y);return}return U(y)?(e.consume(y),A(e.exit("chunkFlow")),r=0,n.interrupt=void 0,a):(e.consume(y),S)}function A(y,b){const k=n.sliceStream(y);if(b&&k.push(null),y.previous=o,o&&(o.next=y),o=y,i.defineSkip(y.start),i.write(k),n.parser.lazy[y.start.line]){let P=i.events.length;for(;P--;)if(i.events[P][1].start.offset<s&&(!i.events[P][1].end||i.events[P][1].end.offset>s))return;const T=n.events.length;let D=T,R,I;for(;D--;)if(n.events[D][0]==="exit"&&n.events[D][1].type==="chunkFlow"){if(R){I=n.events[D][1].end;break}R=!0}for(m(r),P=T;P<n.events.length;)n.events[P][1].end={...I},P++;Un(n.events,D+1,0,n.events.slice(T)),n.events.length=P}}function m(y){let b=t.length;for(;b-- >y;){const k=t[b];n.containerState=k[1],k[0].exit.call(n,e)}t.length=y}function g(){i.write([null]),o=void 0,i=void 0,n.containerState._closeFlow=void 0}}function nx(e,n,t){return se(e,e.attempt(this.parser.constructs.document,n,t),"linePrefix",this.parser.constructs.disable.null.includes("codeIndented")?void 0:4)}function mm(e){if(e===null||Ze(e)||XT(e))return 1;if(ZT(e))return 2}function fd(e,n,t){const r=[];let i=-1;for(;++i<e.length;){const o=e[i].resolveAll;o&&!r.includes(o)&&(n=o(n,t),r.push(o))}return n}const Ru={name:"attention",resolveAll:tx,tokenize:rx};function tx(e,n){let t=-1,r,i,o,s,a,l,u,c;for(;++t<e.length;)if(e[t][0]==="enter"&&e[t][1].type==="attentionSequence"&&e[t][1]._close){for(r=t;r--;)if(e[r][0]==="exit"&&e[r][1].type==="attentionSequence"&&e[r][1]._open&&n.sliceSerialize(e[r][1]).charCodeAt(0)===n.sliceSerialize(e[t][1]).charCodeAt(0)){if((e[r][1]._close||e[t][1]._open)&&(e[t][1].end.offset-e[t][1].start.offset)%3&&!((e[r][1].end.offset-e[r][1].start.offset+e[t][1].end.offset-e[t][1].start.offset)%3))continue;l=e[r][1].end.offset-e[r][1].start.offset>1&&e[t][1].end.offset-e[t][1].start.offset>1?2:1;const d={...e[r][1].end},p={...e[t][1].start};hm(d,-l),hm(p,l),s={type:l>1?"strongSequence":"emphasisSequence",start:d,end:{...e[r][1].end}},a={type:l>1?"strongSequence":"emphasisSequence",start:{...e[t][1].start},end:p},o={type:l>1?"strongText":"emphasisText",start:{...e[r][1].end},end:{...e[t][1].start}},i={type:l>1?"strong":"emphasis",start:{...s.start},end:{...a.end}},e[r][1].end={...s.start},e[t][1].start={...a.end},u=[],e[r][1].end.offset-e[r][1].start.offset&&(u=cn(u,[["enter",e[r][1],n],["exit",e[r][1],n]])),u=cn(u,[["enter",i,n],["enter",s,n],["exit",s,n],["enter",o,n]]),u=cn(u,fd(n.parser.constructs.insideSpan.null,e.slice(r+1,t),n)),u=cn(u,[["exit",o,n],["enter",a,n],["exit",a,n],["exit",i,n]]),e[t][1].end.offset-e[t][1].start.offset?(c=2,u=cn(u,[["enter",e[t][1],n],["exit",e[t][1],n]])):c=0,Un(e,r-1,t-r+3,u),t=r+u.length-c-2;break}}for(t=-1;++t<e.length;)e[t][1].type==="attentionSequence"&&(e[t][1].type="data");return e}function rx(e,n){const t=this.parser.constructs.attentionMarkers.null,r=this.previous,i=mm(r);let o;return s;function s(l){return o=l,e.enter("attentionSequence"),a(l)}function a(l){if(l===o)return e.consume(l),a;const u=e.exit("attentionSequence"),c=mm(l),d=!c||c===2&&i||t.includes(l),p=!i||i===2&&c||t.includes(r);return u._open=!!(o===42?d:d&&(i||!p)),u._close=!!(o===42?p:p&&(c||!d)),n(l)}}function hm(e,n){e.column+=n,e.offset+=n,e._bufferIndex+=n}const ix={name:"autolink",tokenize:ox};function ox(e,n,t){let r=0;return i;function i(f){return e.enter("autolink"),e.enter("autolinkMarker"),e.consume(f),e.exit("autolinkMarker"),e.enter("autolinkProtocol"),o}function o(f){return Gn(f)?(e.consume(f),s):f===64?t(f):u(f)}function s(f){return f===43||f===45||f===46||nn(f)?(r=1,a(f)):u(f)}function a(f){return f===58?(e.consume(f),r=0,l):(f===43||f===45||f===46||nn(f))&&r++<32?(e.consume(f),a):(r=0,u(f))}function l(f){return f===62?(e.exit("autolinkProtocol"),e.enter("autolinkMarker"),e.consume(f),e.exit("autolinkMarker"),e.exit("autolink"),n):f===null||f===32||f===60||Mu(f)?t(f):(e.consume(f),l)}function u(f){return f===64?(e.consume(f),c):KT(f)?(e.consume(f),u):t(f)}function c(f){return nn(f)?d(f):t(f)}function d(f){return f===46?(e.consume(f),r=0,c):f===62?(e.exit("autolinkProtocol").type="autolinkEmail",e.enter("autolinkMarker"),e.consume(f),e.exit("autolinkMarker"),e.exit("autolink"),n):p(f)}function p(f){if((f===45||nn(f))&&r++<63){const h=f===45?p:d;return e.consume(f),h}return t(f)}}const sa={partial:!0,tokenize:sx};function sx(e,n,t){return r;function r(o){return J(o)?se(e,i,"linePrefix")(o):i(o)}function i(o){return o===null||U(o)?n(o):t(o)}}const ov={continuation:{tokenize:lx},exit:ux,name:"blockQuote",tokenize:ax};function ax(e,n,t){const r=this;return i;function i(s){if(s===62){const a=r.containerState;return a.open||(e.enter("blockQuote",{_container:!0}),a.open=!0),e.enter("blockQuotePrefix"),e.enter("blockQuoteMarker"),e.consume(s),e.exit("blockQuoteMarker"),o}return t(s)}function o(s){return J(s)?(e.enter("blockQuotePrefixWhitespace"),e.consume(s),e.exit("blockQuotePrefixWhitespace"),e.exit("blockQuotePrefix"),n):(e.exit("blockQuotePrefix"),n(s))}}function lx(e,n,t){const r=this;return i;function i(s){return J(s)?se(e,o,"linePrefix",r.parser.constructs.disable.null.includes("codeIndented")?void 0:4)(s):o(s)}function o(s){return e.attempt(ov,n,t)(s)}}function ux(e){e.exit("blockQuote")}const sv={name:"characterEscape",tokenize:cx};function cx(e,n,t){return r;function r(o){return e.enter("characterEscape"),e.enter("escapeMarker"),e.consume(o),e.exit("escapeMarker"),i}function i(o){return $T(o)?(e.enter("characterEscapeValue"),e.consume(o),e.exit("characterEscapeValue"),e.exit("characterEscape"),n):t(o)}}const av={name:"characterReference",tokenize:dx};function dx(e,n,t){const r=this;let i=0,o,s;return a;function a(d){return e.enter("characterReference"),e.enter("characterReferenceMarker"),e.consume(d),e.exit("characterReferenceMarker"),l}function l(d){return d===35?(e.enter("characterReferenceMarkerNumeric"),e.consume(d),e.exit("characterReferenceMarkerNumeric"),u):(e.enter("characterReferenceValue"),o=31,s=nn,c(d))}function u(d){return d===88||d===120?(e.enter("characterReferenceMarkerHexadecimal"),e.consume(d),e.exit("characterReferenceMarkerHexadecimal"),e.enter("characterReferenceValue"),o=6,s=qT,c):(e.enter("characterReferenceValue"),o=7,s=zu,c(d))}function c(d){if(d===59&&i){const p=e.exit("characterReferenceValue");return s===nn&&!pd(r.sliceSerialize(p))?t(d):(e.enter("characterReferenceMarker"),e.consume(d),e.exit("characterReferenceMarker"),e.exit("characterReference"),n)}return s(d)&&i++<o?(e.consume(d),c):t(d)}}const gm={partial:!0,tokenize:fx},ym={concrete:!0,name:"codeFenced",tokenize:px};function px(e,n,t){const r=this,i={partial:!0,tokenize:k};let o=0,s=0,a;return l;function l(P){return u(P)}function u(P){const T=r.events[r.events.length-1];return o=T&&T[1].type==="linePrefix"?T[2].sliceSerialize(T[1],!0).length:0,a=P,e.enter("codeFenced"),e.enter("codeFencedFence"),e.enter("codeFencedFenceSequence"),c(P)}function c(P){return P===a?(s++,e.consume(P),c):s<3?t(P):(e.exit("codeFencedFenceSequence"),J(P)?se(e,d,"whitespace")(P):d(P))}function d(P){return P===null||U(P)?(e.exit("codeFencedFence"),r.interrupt?n(P):e.check(gm,S,b)(P)):(e.enter("codeFencedFenceInfo"),e.enter("chunkString",{contentType:"string"}),p(P))}function p(P){return P===null||U(P)?(e.exit("chunkString"),e.exit("codeFencedFenceInfo"),d(P)):J(P)?(e.exit("chunkString"),e.exit("codeFencedFenceInfo"),se(e,f,"whitespace")(P)):P===96&&P===a?t(P):(e.consume(P),p)}function f(P){return P===null||U(P)?d(P):(e.enter("codeFencedFenceMeta"),e.enter("chunkString",{contentType:"string"}),h(P))}function h(P){return P===null||U(P)?(e.exit("chunkString"),e.exit("codeFencedFenceMeta"),d(P)):P===96&&P===a?t(P):(e.consume(P),h)}function S(P){return e.attempt(i,b,A)(P)}function A(P){return e.enter("lineEnding"),e.consume(P),e.exit("lineEnding"),m}function m(P){return o>0&&J(P)?se(e,g,"linePrefix",o+1)(P):g(P)}function g(P){return P===null||U(P)?e.check(gm,S,b)(P):(e.enter("codeFlowValue"),y(P))}function y(P){return P===null||U(P)?(e.exit("codeFlowValue"),g(P)):(e.consume(P),y)}function b(P){return e.exit("codeFenced"),n(P)}function k(P,T,D){let R=0;return I;function I(F){return P.enter("lineEnding"),P.consume(F),P.exit("lineEnding"),L}function L(F){return P.enter("codeFencedFence"),J(F)?se(P,B,"linePrefix",r.parser.constructs.disable.null.includes("codeIndented")?void 0:4)(F):B(F)}function B(F){return F===a?(P.enter("codeFencedFenceSequence"),H(F)):D(F)}function H(F){return F===a?(R++,P.consume(F),H):R>=s?(P.exit("codeFencedFenceSequence"),J(F)?se(P,Z,"whitespace")(F):Z(F)):D(F)}function Z(F){return F===null||U(F)?(P.exit("codeFencedFence"),T(F)):D(F)}}}function fx(e,n,t){const r=this;return i;function i(s){return s===null?t(s):(e.enter("lineEnding"),e.consume(s),e.exit("lineEnding"),o)}function o(s){return r.parser.lazy[r.now().line]?t(s):n(s)}}const el={name:"codeIndented",tokenize:hx},mx={partial:!0,tokenize:gx};function hx(e,n,t){const r=this;return i;function i(u){return e.enter("codeIndented"),se(e,o,"linePrefix",5)(u)}function o(u){const c=r.events[r.events.length-1];return c&&c[1].type==="linePrefix"&&c[2].sliceSerialize(c[1],!0).length>=4?s(u):t(u)}function s(u){return u===null?l(u):U(u)?e.attempt(mx,s,l)(u):(e.enter("codeFlowValue"),a(u))}function a(u){return u===null||U(u)?(e.exit("codeFlowValue"),s(u)):(e.consume(u),a)}function l(u){return e.exit("codeIndented"),n(u)}}function gx(e,n,t){const r=this;return i;function i(s){return r.parser.lazy[r.now().line]?t(s):U(s)?(e.enter("lineEnding"),e.consume(s),e.exit("lineEnding"),i):se(e,o,"linePrefix",5)(s)}function o(s){const a=r.events[r.events.length-1];return a&&a[1].type==="linePrefix"&&a[2].sliceSerialize(a[1],!0).length>=4?n(s):U(s)?i(s):t(s)}}const yx={name:"codeText",previous:vx,resolve:Sx,tokenize:Cx};function Sx(e){let n=e.length-4,t=3,r,i;if((e[t][1].type==="lineEnding"||e[t][1].type==="space")&&(e[n][1].type==="lineEnding"||e[n][1].type==="space")){for(r=t;++r<n;)if(e[r][1].type==="codeTextData"){e[t][1].type="codeTextPadding",e[n][1].type="codeTextPadding",t+=2,n-=2;break}}for(r=t-1,n++;++r<=n;)i===void 0?r!==n&&e[r][1].type!=="lineEnding"&&(i=r):(r===n||e[r][1].type==="lineEnding")&&(e[i][1].type="codeTextData",r!==i+2&&(e[i][1].end=e[r-1][1].end,e.splice(i+2,r-i-2),n-=r-i-2,r=i+2),i=void 0);return e}function vx(e){return e!==96||this.events[this.events.length-1][1].type==="characterEscape"}function Cx(e,n,t){let r=0,i,o;return s;function s(d){return e.enter("codeText"),e.enter("codeTextSequence"),a(d)}function a(d){return d===96?(e.consume(d),r++,a):(e.exit("codeTextSequence"),l(d))}function l(d){return d===null?t(d):d===32?(e.enter("space"),e.consume(d),e.exit("space"),l):d===96?(o=e.enter("codeTextSequence"),i=0,c(d)):U(d)?(e.enter("lineEnding"),e.consume(d),e.exit("lineEnding"),l):(e.enter("codeTextData"),u(d))}function u(d){return d===null||d===32||d===96||U(d)?(e.exit("codeTextData"),l(d)):(e.consume(d),u)}function c(d){return d===96?(e.consume(d),i++,c):i===r?(e.exit("codeTextSequence"),e.exit("codeText"),n(d)):(o.type="codeTextData",u(d))}}class bx{constructor(n){this.left=n?[...n]:[],this.right=[]}get(n){if(n<0||n>=this.left.length+this.right.length)throw new RangeError("Cannot access index `"+n+"` in a splice buffer of size `"+(this.left.length+this.right.length)+"`");return n<this.left.length?this.left[n]:this.right[this.right.length-n+this.left.length-1]}get length(){return this.left.length+this.right.length}shift(){return this.setCursor(0),this.right.pop()}slice(n,t){const r=t??Number.POSITIVE_INFINITY;return r<this.left.length?this.left.slice(n,r):n>this.left.length?this.right.slice(this.right.length-r+this.left.length,this.right.length-n+this.left.length).reverse():this.left.slice(n).concat(this.right.slice(this.right.length-r+this.left.length).reverse())}splice(n,t,r){const i=t||0;this.setCursor(Math.trunc(n));const o=this.right.splice(this.right.length-i,Number.POSITIVE_INFINITY);return r&&ti(this.left,r),o.reverse()}pop(){return this.setCursor(Number.POSITIVE_INFINITY),this.left.pop()}push(n){this.setCursor(Number.POSITIVE_INFINITY),this.left.push(n)}pushMany(n){this.setCursor(Number.POSITIVE_INFINITY),ti(this.left,n)}unshift(n){this.setCursor(0),this.right.push(n)}unshiftMany(n){this.setCursor(0),ti(this.right,n.reverse())}setCursor(n){if(!(n===this.left.length||n>this.left.length&&this.right.length===0||n<0&&this.left.length===0))if(n<this.left.length){const t=this.left.splice(n,Number.POSITIVE_INFINITY);ti(this.right,t.reverse())}else{const t=this.right.splice(this.left.length+this.right.length-n,Number.POSITIVE_INFINITY);ti(this.left,t.reverse())}}}function ti(e,n){let t=0;if(n.length<1e4)e.push(...n);else for(;t<n.length;)e.push(...n.slice(t,t+1e4)),t+=1e4}function lv(e){const n={};let t=-1,r,i,o,s,a,l,u;const c=new bx(e);for(;++t<c.length;){for(;t in n;)t=n[t];if(r=c.get(t),t&&r[1].type==="chunkFlow"&&c.get(t-1)[1].type==="listItemPrefix"&&(l=r[1]._tokenizer.events,o=0,o<l.length&&l[o][1].type==="lineEndingBlank"&&(o+=2),o<l.length&&l[o][1].type==="content"))for(;++o<l.length&&l[o][1].type!=="content";)l[o][1].type==="chunkText"&&(l[o][1]._isInFirstContentOfListItem=!0,o++);if(r[0]==="enter")r[1].contentType&&(Object.assign(n,Px(c,t)),t=n[t],u=!0);else if(r[1]._container){for(o=t,i=void 0;o--;)if(s=c.get(o),s[1].type==="lineEnding"||s[1].type==="lineEndingBlank")s[0]==="enter"&&(i&&(c.get(i)[1].type="lineEndingBlank"),s[1].type="lineEnding",i=o);else if(!(s[1].type==="linePrefix"||s[1].type==="listItemIndent"))break;i&&(r[1].end={...c.get(i)[1].start},a=c.slice(i,t),a.unshift(r),c.splice(i,t-i+1,a))}}return Un(e,0,Number.POSITIVE_INFINITY,c.slice(0)),!u}function Px(e,n){const t=e.get(n)[1],r=e.get(n)[2];let i=n-1;const o=[];let s=t._tokenizer;s||(s=r.parser[t.contentType](t.start),t._contentTypeTextTrailing&&(s._contentTypeTextTrailing=!0));const a=s.events,l=[],u={};let c,d,p=-1,f=t,h=0,S=0;const A=[S];for(;f;){for(;e.get(++i)[1]!==f;);o.push(i),f._tokenizer||(c=r.sliceStream(f),f.next||c.push(null),d&&s.defineSkip(f.start),f._isInFirstContentOfListItem&&(s._gfmTasklistFirstContentOfListItem=!0),s.write(c),f._isInFirstContentOfListItem&&(s._gfmTasklistFirstContentOfListItem=void 0)),d=f,f=f.next}for(f=t;++p<a.length;)a[p][0]==="exit"&&a[p-1][0]==="enter"&&a[p][1].type===a[p-1][1].type&&a[p][1].start.line!==a[p][1].end.line&&(S=p+1,A.push(S),f._tokenizer=void 0,f.previous=void 0,f=f.next);for(s.events=[],f?(f._tokenizer=void 0,f.previous=void 0):A.pop(),p=A.length;p--;){const m=a.slice(A[p],A[p+1]),g=o.pop();l.push([g,g+m.length-1]),e.splice(g,2,m)}for(l.reverse(),p=-1;++p<l.length;)u[h+l[p][0]]=h+l[p][1],h+=l[p][1]-l[p][0]-1;return u}const Ax={resolve:kx,tokenize:Dx},wx={partial:!0,tokenize:Tx};function kx(e){return lv(e),e}function Dx(e,n){let t;return r;function r(a){return e.enter("content"),t=e.enter("chunkContent",{contentType:"content"}),i(a)}function i(a){return a===null?o(a):U(a)?e.check(wx,s,o)(a):(e.consume(a),i)}function o(a){return e.exit("chunkContent"),e.exit("content"),n(a)}function s(a){return e.consume(a),e.exit("chunkContent"),t.next=e.enter("chunkContent",{contentType:"content",previous:t}),t=t.next,i}}function Tx(e,n,t){const r=this;return i;function i(s){return e.exit("chunkContent"),e.enter("lineEnding"),e.consume(s),e.exit("lineEnding"),se(e,o,"linePrefix")}function o(s){if(s===null||U(s))return t(s);const a=r.events[r.events.length-1];return!r.parser.constructs.disable.null.includes("codeIndented")&&a&&a[1].type==="linePrefix"&&a[2].sliceSerialize(a[1],!0).length>=4?n(s):e.interrupt(r.parser.constructs.flow,t,n)(s)}}function uv(e,n,t,r,i,o,s,a,l){const u=l||Number.POSITIVE_INFINITY;let c=0;return d;function d(m){return m===60?(e.enter(r),e.enter(i),e.enter(o),e.consume(m),e.exit(o),p):m===null||m===32||m===41||Mu(m)?t(m):(e.enter(r),e.enter(s),e.enter(a),e.enter("chunkString",{contentType:"string"}),S(m))}function p(m){return m===62?(e.enter(o),e.consume(m),e.exit(o),e.exit(i),e.exit(r),n):(e.enter(a),e.enter("chunkString",{contentType:"string"}),f(m))}function f(m){return m===62?(e.exit("chunkString"),e.exit(a),p(m)):m===null||m===60||U(m)?t(m):(e.consume(m),m===92?h:f)}function h(m){return m===60||m===62||m===92?(e.consume(m),f):f(m)}function S(m){return!c&&(m===null||m===41||Ze(m))?(e.exit("chunkString"),e.exit(a),e.exit(s),e.exit(r),n(m)):c<u&&m===40?(e.consume(m),c++,S):m===41?(e.consume(m),c--,S):m===null||m===32||m===40||Mu(m)?t(m):(e.consume(m),m===92?A:S)}function A(m){return m===40||m===41||m===92?(e.consume(m),S):S(m)}}function cv(e,n,t,r,i,o){const s=this;let a=0,l;return u;function u(f){return e.enter(r),e.enter(i),e.consume(f),e.exit(i),e.enter(o),c}function c(f){return a>999||f===null||f===91||f===93&&!l||f===94&&!a&&"_hiddenFootnoteSupport"in s.parser.constructs?t(f):f===93?(e.exit(o),e.enter(i),e.consume(f),e.exit(i),e.exit(r),n):U(f)?(e.enter("lineEnding"),e.consume(f),e.exit("lineEnding"),c):(e.enter("chunkString",{contentType:"string"}),d(f))}function d(f){return f===null||f===91||f===93||U(f)||a++>999?(e.exit("chunkString"),c(f)):(e.consume(f),l||(l=!J(f)),f===92?p:d)}function p(f){return f===91||f===92||f===93?(e.consume(f),a++,d):d(f)}}function dv(e,n,t,r,i,o){let s;return a;function a(p){return p===34||p===39||p===40?(e.enter(r),e.enter(i),e.consume(p),e.exit(i),s=p===40?41:p,l):t(p)}function l(p){return p===s?(e.enter(i),e.consume(p),e.exit(i),e.exit(r),n):(e.enter(o),u(p))}function u(p){return p===s?(e.exit(o),l(s)):p===null?t(p):U(p)?(e.enter("lineEnding"),e.consume(p),e.exit("lineEnding"),se(e,u,"linePrefix")):(e.enter("chunkString",{contentType:"string"}),c(p))}function c(p){return p===s||p===null||U(p)?(e.exit("chunkString"),u(p)):(e.consume(p),p===92?d:c)}function d(p){return p===s||p===92?(e.consume(p),c):c(p)}}function wi(e,n){let t;return r;function r(i){return U(i)?(e.enter("lineEnding"),e.consume(i),e.exit("lineEnding"),t=!0,r):J(i)?se(e,r,t?"linePrefix":"lineSuffix")(i):n(i)}}const xx={name:"definition",tokenize:Ex},Ix={partial:!0,tokenize:Mx};function Ex(e,n,t){const r=this;let i;return o;function o(f){return e.enter("definition"),s(f)}function s(f){return cv.call(r,e,a,t,"definitionLabel","definitionLabelMarker","definitionLabelString")(f)}function a(f){return i=Tr(r.sliceSerialize(r.events[r.events.length-1][1]).slice(1,-1)),f===58?(e.enter("definitionMarker"),e.consume(f),e.exit("definitionMarker"),l):t(f)}function l(f){return Ze(f)?wi(e,u)(f):u(f)}function u(f){return uv(e,c,t,"definitionDestination","definitionDestinationLiteral","definitionDestinationLiteralMarker","definitionDestinationRaw","definitionDestinationString")(f)}function c(f){return e.attempt(Ix,d,d)(f)}function d(f){return J(f)?se(e,p,"whitespace")(f):p(f)}function p(f){return f===null||U(f)?(e.exit("definition"),r.parser.defined.push(i),n(f)):t(f)}}function Mx(e,n,t){return r;function r(a){return Ze(a)?wi(e,i)(a):t(a)}function i(a){return dv(e,o,t,"definitionTitle","definitionTitleMarker","definitionTitleString")(a)}function o(a){return J(a)?se(e,s,"whitespace")(a):s(a)}function s(a){return a===null||U(a)?n(a):t(a)}}const zx={name:"hardBreakEscape",tokenize:Rx};function Rx(e,n,t){return r;function r(o){return e.enter("hardBreakEscape"),e.consume(o),i}function i(o){return U(o)?(e.exit("hardBreakEscape"),n(o)):t(o)}}const Lx={name:"headingAtx",resolve:Nx,tokenize:Gx};function Nx(e,n){let t=e.length-2,r=3,i,o;return e[r][1].type==="whitespace"&&(r+=2),t-2>r&&e[t][1].type==="whitespace"&&(t-=2),e[t][1].type==="atxHeadingSequence"&&(r===t-1||t-4>r&&e[t-2][1].type==="whitespace")&&(t-=r+1===t?2:4),t>r&&(i={type:"atxHeadingText",start:e[r][1].start,end:e[t][1].end},o={type:"chunkText",start:e[r][1].start,end:e[t][1].end,contentType:"text"},Un(e,r,t-r+1,[["enter",i,n],["enter",o,n],["exit",o,n],["exit",i,n]])),e}function Gx(e,n,t){let r=0;return i;function i(c){return e.enter("atxHeading"),o(c)}function o(c){return e.enter("atxHeadingSequence"),s(c)}function s(c){return c===35&&r++<6?(e.consume(c),s):c===null||Ze(c)?(e.exit("atxHeadingSequence"),a(c)):t(c)}function a(c){return c===35?(e.enter("atxHeadingSequence"),l(c)):c===null||U(c)?(e.exit("atxHeading"),n(c)):J(c)?se(e,a,"whitespace")(c):(e.enter("atxHeadingText"),u(c))}function l(c){return c===35?(e.consume(c),l):(e.exit("atxHeadingSequence"),a(c))}function u(c){return c===null||c===35||Ze(c)?(e.exit("atxHeadingText"),a(c)):(e.consume(c),u)}}const Bx=["address","article","aside","base","basefont","blockquote","body","caption","center","col","colgroup","dd","details","dialog","dir","div","dl","dt","fieldset","figcaption","figure","footer","form","frame","frameset","h1","h2","h3","h4","h5","h6","head","header","hr","html","iframe","legend","li","link","main","menu","menuitem","nav","noframes","ol","optgroup","option","p","param","search","section","summary","table","tbody","td","tfoot","th","thead","title","tr","track","ul"],Sm=["pre","script","style","textarea"],Vx={concrete:!0,name:"htmlFlow",resolveTo:Ux,tokenize:Fx},Ox={partial:!0,tokenize:Wx},_x={partial:!0,tokenize:jx};function Ux(e){let n=e.length;for(;n--&&!(e[n][0]==="enter"&&e[n][1].type==="htmlFlow"););return n>1&&e[n-2][1].type==="linePrefix"&&(e[n][1].start=e[n-2][1].start,e[n+1][1].start=e[n-2][1].start,e.splice(n-2,2)),e}function Fx(e,n,t){const r=this;let i,o,s,a,l;return u;function u(C){return c(C)}function c(C){return e.enter("htmlFlow"),e.enter("htmlFlowData"),e.consume(C),d}function d(C){return C===33?(e.consume(C),p):C===47?(e.consume(C),o=!0,S):C===63?(e.consume(C),i=3,r.interrupt?n:v):Gn(C)?(e.consume(C),s=String.fromCharCode(C),A):t(C)}function p(C){return C===45?(e.consume(C),i=2,f):C===91?(e.consume(C),i=5,a=0,h):Gn(C)?(e.consume(C),i=4,r.interrupt?n:v):t(C)}function f(C){return C===45?(e.consume(C),r.interrupt?n:v):t(C)}function h(C){const be="CDATA[";return C===be.charCodeAt(a++)?(e.consume(C),a===be.length?r.interrupt?n:B:h):t(C)}function S(C){return Gn(C)?(e.consume(C),s=String.fromCharCode(C),A):t(C)}function A(C){if(C===null||C===47||C===62||Ze(C)){const be=C===47,yn=s.toLowerCase();return!be&&!o&&Sm.includes(yn)?(i=1,r.interrupt?n(C):B(C)):Bx.includes(s.toLowerCase())?(i=6,be?(e.consume(C),m):r.interrupt?n(C):B(C)):(i=7,r.interrupt&&!r.parser.lazy[r.now().line]?t(C):o?g(C):y(C))}return C===45||nn(C)?(e.consume(C),s+=String.fromCharCode(C),A):t(C)}function m(C){return C===62?(e.consume(C),r.interrupt?n:B):t(C)}function g(C){return J(C)?(e.consume(C),g):I(C)}function y(C){return C===47?(e.consume(C),I):C===58||C===95||Gn(C)?(e.consume(C),b):J(C)?(e.consume(C),y):I(C)}function b(C){return C===45||C===46||C===58||C===95||nn(C)?(e.consume(C),b):k(C)}function k(C){return C===61?(e.consume(C),P):J(C)?(e.consume(C),k):y(C)}function P(C){return C===null||C===60||C===61||C===62||C===96?t(C):C===34||C===39?(e.consume(C),l=C,T):J(C)?(e.consume(C),P):D(C)}function T(C){return C===l?(e.consume(C),l=null,R):C===null||U(C)?t(C):(e.consume(C),T)}function D(C){return C===null||C===34||C===39||C===47||C===60||C===61||C===62||C===96||Ze(C)?k(C):(e.consume(C),D)}function R(C){return C===47||C===62||J(C)?y(C):t(C)}function I(C){return C===62?(e.consume(C),L):t(C)}function L(C){return C===null||U(C)?B(C):J(C)?(e.consume(C),L):t(C)}function B(C){return C===45&&i===2?(e.consume(C),Q):C===60&&i===1?(e.consume(C),me):C===62&&i===4?(e.consume(C),K):C===63&&i===3?(e.consume(C),v):C===93&&i===5?(e.consume(C),O):U(C)&&(i===6||i===7)?(e.exit("htmlFlowData"),e.check(Ox,Y,H)(C)):C===null||U(C)?(e.exit("htmlFlowData"),H(C)):(e.consume(C),B)}function H(C){return e.check(_x,Z,Y)(C)}function Z(C){return e.enter("lineEnding"),e.consume(C),e.exit("lineEnding"),F}function F(C){return C===null||U(C)?H(C):(e.enter("htmlFlowData"),B(C))}function Q(C){return C===45?(e.consume(C),v):B(C)}function me(C){return C===47?(e.consume(C),s="",E):B(C)}function E(C){if(C===62){const be=s.toLowerCase();return Sm.includes(be)?(e.consume(C),K):B(C)}return Gn(C)&&s.length<8?(e.consume(C),s+=String.fromCharCode(C),E):B(C)}function O(C){return C===93?(e.consume(C),v):B(C)}function v(C){return C===62?(e.consume(C),K):C===45&&i===2?(e.consume(C),v):B(C)}function K(C){return C===null||U(C)?(e.exit("htmlFlowData"),Y(C)):(e.consume(C),K)}function Y(C){return e.exit("htmlFlow"),n(C)}}function jx(e,n,t){const r=this;return i;function i(s){return U(s)?(e.enter("lineEnding"),e.consume(s),e.exit("lineEnding"),o):t(s)}function o(s){return r.parser.lazy[r.now().line]?t(s):n(s)}}function Wx(e,n,t){return r;function r(i){return e.enter("lineEnding"),e.consume(i),e.exit("lineEnding"),e.attempt(sa,n,t)}}const Hx={name:"htmlText",tokenize:Kx};function Kx(e,n,t){const r=this;let i,o,s;return a;function a(v){return e.enter("htmlText"),e.enter("htmlTextData"),e.consume(v),l}function l(v){return v===33?(e.consume(v),u):v===47?(e.consume(v),k):v===63?(e.consume(v),y):Gn(v)?(e.consume(v),D):t(v)}function u(v){return v===45?(e.consume(v),c):v===91?(e.consume(v),o=0,h):Gn(v)?(e.consume(v),g):t(v)}function c(v){return v===45?(e.consume(v),f):t(v)}function d(v){return v===null?t(v):v===45?(e.consume(v),p):U(v)?(s=d,me(v)):(e.consume(v),d)}function p(v){return v===45?(e.consume(v),f):d(v)}function f(v){return v===62?Q(v):v===45?p(v):d(v)}function h(v){const K="CDATA[";return v===K.charCodeAt(o++)?(e.consume(v),o===K.length?S:h):t(v)}function S(v){return v===null?t(v):v===93?(e.consume(v),A):U(v)?(s=S,me(v)):(e.consume(v),S)}function A(v){return v===93?(e.consume(v),m):S(v)}function m(v){return v===62?Q(v):v===93?(e.consume(v),m):S(v)}function g(v){return v===null||v===62?Q(v):U(v)?(s=g,me(v)):(e.consume(v),g)}function y(v){return v===null?t(v):v===63?(e.consume(v),b):U(v)?(s=y,me(v)):(e.consume(v),y)}function b(v){return v===62?Q(v):y(v)}function k(v){return Gn(v)?(e.consume(v),P):t(v)}function P(v){return v===45||nn(v)?(e.consume(v),P):T(v)}function T(v){return U(v)?(s=T,me(v)):J(v)?(e.consume(v),T):Q(v)}function D(v){return v===45||nn(v)?(e.consume(v),D):v===47||v===62||Ze(v)?R(v):t(v)}function R(v){return v===47?(e.consume(v),Q):v===58||v===95||Gn(v)?(e.consume(v),I):U(v)?(s=R,me(v)):J(v)?(e.consume(v),R):Q(v)}function I(v){return v===45||v===46||v===58||v===95||nn(v)?(e.consume(v),I):L(v)}function L(v){return v===61?(e.consume(v),B):U(v)?(s=L,me(v)):J(v)?(e.consume(v),L):R(v)}function B(v){return v===null||v===60||v===61||v===62||v===96?t(v):v===34||v===39?(e.consume(v),i=v,H):U(v)?(s=B,me(v)):J(v)?(e.consume(v),B):(e.consume(v),Z)}function H(v){return v===i?(e.consume(v),i=void 0,F):v===null?t(v):U(v)?(s=H,me(v)):(e.consume(v),H)}function Z(v){return v===null||v===34||v===39||v===60||v===61||v===96?t(v):v===47||v===62||Ze(v)?R(v):(e.consume(v),Z)}function F(v){return v===47||v===62||Ze(v)?R(v):t(v)}function Q(v){return v===62?(e.consume(v),e.exit("htmlTextData"),e.exit("htmlText"),n):t(v)}function me(v){return e.exit("htmlTextData"),e.enter("lineEnding"),e.consume(v),e.exit("lineEnding"),E}function E(v){return J(v)?se(e,O,"linePrefix",r.parser.constructs.disable.null.includes("codeIndented")?void 0:4)(v):O(v)}function O(v){return e.enter("htmlTextData"),s(v)}}const md={name:"labelEnd",resolveAll:Xx,resolveTo:Qx,tokenize:Jx},qx={tokenize:Yx},$x={tokenize:eI},Zx={tokenize:nI};function Xx(e){let n=-1;const t=[];for(;++n<e.length;){const r=e[n][1];if(t.push(e[n]),r.type==="labelImage"||r.type==="labelLink"||r.type==="labelEnd"){const i=r.type==="labelImage"?4:2;r.type="data",n+=i}}return e.length!==t.length&&Un(e,0,e.length,t),e}function Qx(e,n){let t=e.length,r=0,i,o,s,a;for(;t--;)if(i=e[t][1],o){if(i.type==="link"||i.type==="labelLink"&&i._inactive)break;e[t][0]==="enter"&&i.type==="labelLink"&&(i._inactive=!0)}else if(s){if(e[t][0]==="enter"&&(i.type==="labelImage"||i.type==="labelLink")&&!i._balanced&&(o=t,i.type!=="labelLink")){r=2;break}}else i.type==="labelEnd"&&(s=t);const l={type:e[o][1].type==="labelLink"?"link":"image",start:{...e[o][1].start},end:{...e[e.length-1][1].end}},u={type:"label",start:{...e[o][1].start},end:{...e[s][1].end}},c={type:"labelText",start:{...e[o+r+2][1].end},end:{...e[s-2][1].start}};return a=[["enter",l,n],["enter",u,n]],a=cn(a,e.slice(o+1,o+r+3)),a=cn(a,[["enter",c,n]]),a=cn(a,fd(n.parser.constructs.insideSpan.null,e.slice(o+r+4,s-3),n)),a=cn(a,[["exit",c,n],e[s-2],e[s-1],["exit",u,n]]),a=cn(a,e.slice(s+1)),a=cn(a,[["exit",l,n]]),Un(e,o,e.length,a),e}function Jx(e,n,t){const r=this;let i=r.events.length,o,s;for(;i--;)if((r.events[i][1].type==="labelImage"||r.events[i][1].type==="labelLink")&&!r.events[i][1]._balanced){o=r.events[i][1];break}return a;function a(p){return o?o._inactive?d(p):(s=r.parser.defined.includes(Tr(r.sliceSerialize({start:o.end,end:r.now()}))),e.enter("labelEnd"),e.enter("labelMarker"),e.consume(p),e.exit("labelMarker"),e.exit("labelEnd"),l):t(p)}function l(p){return p===40?e.attempt(qx,c,s?c:d)(p):p===91?e.attempt($x,c,s?u:d)(p):s?c(p):d(p)}function u(p){return e.attempt(Zx,c,d)(p)}function c(p){return n(p)}function d(p){return o._balanced=!0,t(p)}}function Yx(e,n,t){return r;function r(d){return e.enter("resource"),e.enter("resourceMarker"),e.consume(d),e.exit("resourceMarker"),i}function i(d){return Ze(d)?wi(e,o)(d):o(d)}function o(d){return d===41?c(d):uv(e,s,a,"resourceDestination","resourceDestinationLiteral","resourceDestinationLiteralMarker","resourceDestinationRaw","resourceDestinationString",32)(d)}function s(d){return Ze(d)?wi(e,l)(d):c(d)}function a(d){return t(d)}function l(d){return d===34||d===39||d===40?dv(e,u,t,"resourceTitle","resourceTitleMarker","resourceTitleString")(d):c(d)}function u(d){return Ze(d)?wi(e,c)(d):c(d)}function c(d){return d===41?(e.enter("resourceMarker"),e.consume(d),e.exit("resourceMarker"),e.exit("resource"),n):t(d)}}function eI(e,n,t){const r=this;return i;function i(a){return cv.call(r,e,o,s,"reference","referenceMarker","referenceString")(a)}function o(a){return r.parser.defined.includes(Tr(r.sliceSerialize(r.events[r.events.length-1][1]).slice(1,-1)))?n(a):t(a)}function s(a){return t(a)}}function nI(e,n,t){return r;function r(o){return e.enter("reference"),e.enter("referenceMarker"),e.consume(o),e.exit("referenceMarker"),i}function i(o){return o===93?(e.enter("referenceMarker"),e.consume(o),e.exit("referenceMarker"),e.exit("reference"),n):t(o)}}const tI={name:"labelStartImage",resolveAll:md.resolveAll,tokenize:rI};function rI(e,n,t){const r=this;return i;function i(a){return e.enter("labelImage"),e.enter("labelImageMarker"),e.consume(a),e.exit("labelImageMarker"),o}function o(a){return a===91?(e.enter("labelMarker"),e.consume(a),e.exit("labelMarker"),e.exit("labelImage"),s):t(a)}function s(a){return a===94&&"_hiddenFootnoteSupport"in r.parser.constructs?t(a):n(a)}}const iI={name:"labelStartLink",resolveAll:md.resolveAll,tokenize:oI};function oI(e,n,t){const r=this;return i;function i(s){return e.enter("labelLink"),e.enter("labelMarker"),e.consume(s),e.exit("labelMarker"),e.exit("labelLink"),o}function o(s){return s===94&&"_hiddenFootnoteSupport"in r.parser.constructs?t(s):n(s)}}const nl={name:"lineEnding",tokenize:sI};function sI(e,n){return t;function t(r){return e.enter("lineEnding"),e.consume(r),e.exit("lineEnding"),se(e,n,"linePrefix")}}const Yo={name:"thematicBreak",tokenize:aI};function aI(e,n,t){let r=0,i;return o;function o(u){return e.enter("thematicBreak"),s(u)}function s(u){return i=u,a(u)}function a(u){return u===i?(e.enter("thematicBreakSequence"),l(u)):r>=3&&(u===null||U(u))?(e.exit("thematicBreak"),n(u)):t(u)}function l(u){return u===i?(e.consume(u),r++,l):(e.exit("thematicBreakSequence"),J(u)?se(e,a,"whitespace")(u):a(u))}}const je={continuation:{tokenize:dI},exit:fI,name:"list",tokenize:cI},lI={partial:!0,tokenize:mI},uI={partial:!0,tokenize:pI};function cI(e,n,t){const r=this,i=r.events[r.events.length-1];let o=i&&i[1].type==="linePrefix"?i[2].sliceSerialize(i[1],!0).length:0,s=0;return a;function a(f){const h=r.containerState.type||(f===42||f===43||f===45?"listUnordered":"listOrdered");if(h==="listUnordered"?!r.containerState.marker||f===r.containerState.marker:zu(f)){if(r.containerState.type||(r.containerState.type=h,e.enter(h,{_container:!0})),h==="listUnordered")return e.enter("listItemPrefix"),f===42||f===45?e.check(Yo,t,u)(f):u(f);if(!r.interrupt||f===49)return e.enter("listItemPrefix"),e.enter("listItemValue"),l(f)}return t(f)}function l(f){return zu(f)&&++s<10?(e.consume(f),l):(!r.interrupt||s<2)&&(r.containerState.marker?f===r.containerState.marker:f===41||f===46)?(e.exit("listItemValue"),u(f)):t(f)}function u(f){return e.enter("listItemMarker"),e.consume(f),e.exit("listItemMarker"),r.containerState.marker=r.containerState.marker||f,e.check(sa,r.interrupt?t:c,e.attempt(lI,p,d))}function c(f){return r.containerState.initialBlankLine=!0,o++,p(f)}function d(f){return J(f)?(e.enter("listItemPrefixWhitespace"),e.consume(f),e.exit("listItemPrefixWhitespace"),p):t(f)}function p(f){return r.containerState.size=o+r.sliceSerialize(e.exit("listItemPrefix"),!0).length,n(f)}}function dI(e,n,t){const r=this;return r.containerState._closeFlow=void 0,e.check(sa,i,o);function i(a){return r.containerState.furtherBlankLines=r.containerState.furtherBlankLines||r.containerState.initialBlankLine,se(e,n,"listItemIndent",r.containerState.size+1)(a)}function o(a){return r.containerState.furtherBlankLines||!J(a)?(r.containerState.furtherBlankLines=void 0,r.containerState.initialBlankLine=void 0,s(a)):(r.containerState.furtherBlankLines=void 0,r.containerState.initialBlankLine=void 0,e.attempt(uI,n,s)(a))}function s(a){return r.containerState._closeFlow=!0,r.interrupt=void 0,se(e,e.attempt(je,n,t),"linePrefix",r.parser.constructs.disable.null.includes("codeIndented")?void 0:4)(a)}}function pI(e,n,t){const r=this;return se(e,i,"listItemIndent",r.containerState.size+1);function i(o){const s=r.events[r.events.length-1];return s&&s[1].type==="listItemIndent"&&s[2].sliceSerialize(s[1],!0).length===r.containerState.size?n(o):t(o)}}function fI(e){e.exit(this.containerState.type)}function mI(e,n,t){const r=this;return se(e,i,"listItemPrefixWhitespace",r.parser.constructs.disable.null.includes("codeIndented")?void 0:5);function i(o){const s=r.events[r.events.length-1];return!J(o)&&s&&s[1].type==="listItemPrefixWhitespace"?n(o):t(o)}}const vm={name:"setextUnderline",resolveTo:hI,tokenize:gI};function hI(e,n){let t=e.length,r,i,o;for(;t--;)if(e[t][0]==="enter"){if(e[t][1].type==="content"){r=t;break}e[t][1].type==="paragraph"&&(i=t)}else e[t][1].type==="content"&&e.splice(t,1),!o&&e[t][1].type==="definition"&&(o=t);const s={type:"setextHeading",start:{...e[r][1].start},end:{...e[e.length-1][1].end}};return e[i][1].type="setextHeadingText",o?(e.splice(i,0,["enter",s,n]),e.splice(o+1,0,["exit",e[r][1],n]),e[r][1].end={...e[o][1].end}):e[r][1]=s,e.push(["exit",s,n]),e}function gI(e,n,t){const r=this;let i;return o;function o(u){let c=r.events.length,d;for(;c--;)if(r.events[c][1].type!=="lineEnding"&&r.events[c][1].type!=="linePrefix"&&r.events[c][1].type!=="content"){d=r.events[c][1].type==="paragraph";break}return!r.parser.lazy[r.now().line]&&(r.interrupt||d)?(e.enter("setextHeadingLine"),i=u,s(u)):t(u)}function s(u){return e.enter("setextHeadingLineSequence"),a(u)}function a(u){return u===i?(e.consume(u),a):(e.exit("setextHeadingLineSequence"),J(u)?se(e,l,"lineSuffix")(u):l(u))}function l(u){return u===null||U(u)?(e.exit("setextHeadingLine"),n(u)):t(u)}}const yI={tokenize:SI};function SI(e){const n=this,t=e.attempt(sa,r,e.attempt(this.parser.constructs.flowInitial,i,se(e,e.attempt(this.parser.constructs.flow,i,e.attempt(Ax,i)),"linePrefix")));return t;function r(o){if(o===null){e.consume(o);return}return e.enter("lineEndingBlank"),e.consume(o),e.exit("lineEndingBlank"),n.currentConstruct=void 0,t}function i(o){if(o===null){e.consume(o);return}return e.enter("lineEnding"),e.consume(o),e.exit("lineEnding"),n.currentConstruct=void 0,t}}const vI={resolveAll:fv()},CI=pv("string"),bI=pv("text");function pv(e){return{resolveAll:fv(e==="text"?PI:void 0),tokenize:n};function n(t){const r=this,i=this.parser.constructs[e],o=t.attempt(i,s,a);return s;function s(c){return u(c)?o(c):a(c)}function a(c){if(c===null){t.consume(c);return}return t.enter("data"),t.consume(c),l}function l(c){return u(c)?(t.exit("data"),o(c)):(t.consume(c),l)}function u(c){if(c===null)return!0;const d=i[c];let p=-1;if(d)for(;++p<d.length;){const f=d[p];if(!f.previous||f.previous.call(r,r.previous))return!0}return!1}}}function fv(e){return n;function n(t,r){let i=-1,o;for(;++i<=t.length;)o===void 0?t[i]&&t[i][1].type==="data"&&(o=i,i++):(!t[i]||t[i][1].type!=="data")&&(i!==o+2&&(t[o][1].end=t[i-1][1].end,t.splice(o+2,i-o-2),i=o+2),o=void 0);return e?e(t,r):t}}function PI(e,n){let t=0;for(;++t<=e.length;)if((t===e.length||e[t][1].type==="lineEnding")&&e[t-1][1].type==="data"){const r=e[t-1][1],i=n.sliceStream(r);let o=i.length,s=-1,a=0,l;for(;o--;){const u=i[o];if(typeof u=="string"){for(s=u.length;u.charCodeAt(s-1)===32;)a++,s--;if(s)break;s=-1}else if(u===-2)l=!0,a++;else if(u!==-1){o++;break}}if(n._contentTypeTextTrailing&&t===e.length&&(a=0),a){const u={type:t===e.length||l||a<2?"lineSuffix":"hardBreakTrailing",start:{_bufferIndex:o?s:r.start._bufferIndex+s,_index:r.start._index+o,line:r.end.line,column:r.end.column-a,offset:r.end.offset-a},end:{...r.end}};r.end={...u.start},r.start.offset===r.end.offset?Object.assign(r,u):(e.splice(t,0,["enter",u,n],["exit",u,n]),t+=2)}t++}return e}const AI={42:je,43:je,45:je,48:je,49:je,50:je,51:je,52:je,53:je,54:je,55:je,56:je,57:je,62:ov},wI={91:xx},kI={[-2]:el,[-1]:el,32:el},DI={35:Lx,42:Yo,45:[vm,Yo],60:Vx,61:vm,95:Yo,96:ym,126:ym},TI={38:av,92:sv},xI={[-5]:nl,[-4]:nl,[-3]:nl,33:tI,38:av,42:Ru,60:[ix,Hx],91:iI,92:[zx,sv],93:md,95:Ru,96:yx},II={null:[Ru,vI]},EI={null:[42,95]},MI={null:[]},zI=Object.freeze(Object.defineProperty({__proto__:null,attentionMarkers:EI,contentInitial:wI,disable:MI,document:AI,flow:DI,flowInitial:kI,insideSpan:II,string:TI,text:xI},Symbol.toStringTag,{value:"Module"}));function RI(e,n,t){let r={_bufferIndex:-1,_index:0,line:t&&t.line||1,column:t&&t.column||1,offset:t&&t.offset||0};const i={},o=[];let s=[],a=[];const l={attempt:T(k),check:T(P),consume:g,enter:y,exit:b,interrupt:T(P,{interrupt:!0})},u={code:null,containerState:{},defineSkip:S,events:[],now:h,parser:e,previous:null,sliceSerialize:p,sliceStream:f,write:d};let c=n.tokenize.call(u,l);return n.resolveAll&&o.push(n),u;function d(L){return s=cn(s,L),A(),s[s.length-1]!==null?[]:(D(n,0),u.events=fd(o,u.events,u),u.events)}function p(L,B){return NI(f(L),B)}function f(L){return LI(s,L)}function h(){const{_bufferIndex:L,_index:B,line:H,column:Z,offset:F}=r;return{_bufferIndex:L,_index:B,line:H,column:Z,offset:F}}function S(L){i[L.line]=L.column,I()}function A(){let L;for(;r._index<s.length;){const B=s[r._index];if(typeof B=="string")for(L=r._index,r._bufferIndex<0&&(r._bufferIndex=0);r._index===L&&r._bufferIndex<B.length;)m(B.charCodeAt(r._bufferIndex));else m(B)}}function m(L){c=c(L)}function g(L){U(L)?(r.line++,r.column=1,r.offset+=L===-3?2:1,I()):L!==-1&&(r.column++,r.offset++),r._bufferIndex<0?r._index++:(r._bufferIndex++,r._bufferIndex===s[r._index].length&&(r._bufferIndex=-1,r._index++)),u.previous=L}function y(L,B){const H=B||{};return H.type=L,H.start=h(),u.events.push(["enter",H,u]),a.push(H),H}function b(L){const B=a.pop();return B.end=h(),u.events.push(["exit",B,u]),B}function k(L,B){D(L,B.from)}function P(L,B){B.restore()}function T(L,B){return H;function H(Z,F,Q){let me,E,O,v;return Array.isArray(Z)?Y(Z):"tokenize"in Z?Y([Z]):K(Z);function K(ae){return In;function In(nt){const Yt=nt!==null&&ae[nt],er=nt!==null&&ae.null,so=[...Array.isArray(Yt)?Yt:Yt?[Yt]:[],...Array.isArray(er)?er:er?[er]:[]];return Y(so)(nt)}}function Y(ae){return me=ae,E=0,ae.length===0?Q:C(ae[E])}function C(ae){return In;function In(nt){return v=R(),O=ae,ae.partial||(u.currentConstruct=ae),ae.name&&u.parser.constructs.disable.null.includes(ae.name)?yn():ae.tokenize.call(B?Object.assign(Object.create(u),B):u,l,be,yn)(nt)}}function be(ae){return L(O,v),F}function yn(ae){return v.restore(),++E<me.length?C(me[E]):Q}}}function D(L,B){L.resolveAll&&!o.includes(L)&&o.push(L),L.resolve&&Un(u.events,B,u.events.length-B,L.resolve(u.events.slice(B),u)),L.resolveTo&&(u.events=L.resolveTo(u.events,u))}function R(){const L=h(),B=u.previous,H=u.currentConstruct,Z=u.events.length,F=Array.from(a);return{from:Z,restore:Q};function Q(){r=L,u.previous=B,u.currentConstruct=H,u.events.length=Z,a=F,I()}}function I(){r.line in i&&r.column<2&&(r.column=i[r.line],r.offset+=i[r.line]-1)}}function LI(e,n){const t=n.start._index,r=n.start._bufferIndex,i=n.end._index,o=n.end._bufferIndex;let s;if(t===i)s=[e[t].slice(r,o)];else{if(s=e.slice(t,i),r>-1){const a=s[0];typeof a=="string"?s[0]=a.slice(r):s.shift()}o>0&&s.push(e[i].slice(0,o))}return s}function NI(e,n){let t=-1;const r=[];let i;for(;++t<e.length;){const o=e[t];let s;if(typeof o=="string")s=o;else switch(o){case-5:{s="\r";break}case-4:{s=`
`;break}case-3:{s=`\r
`;break}case-2:{s=n?" ":"	";break}case-1:{if(!n&&i)continue;s=" ";break}default:s=String.fromCharCode(o)}i=o===-2,r.push(s)}return r.join("")}function GI(e){const r={constructs:jT([zI,...(e||{}).extensions||[]]),content:i(QT),defined:[],document:i(YT),flow:i(yI),lazy:{},string:i(CI),text:i(bI)};return r;function i(o){return s;function s(a){return RI(r,o,a)}}}function BI(e){for(;!lv(e););return e}const Cm=/[\0\t\n\r]/g;function VI(){let e=1,n="",t=!0,r;return i;function i(o,s,a){const l=[];let u,c,d,p,f;for(o=n+(typeof o=="string"?o.toString():new TextDecoder(s||void 0).decode(o)),d=0,n="",t&&(o.charCodeAt(0)===65279&&d++,t=void 0);d<o.length;){if(Cm.lastIndex=d,u=Cm.exec(o),p=u&&u.index!==void 0?u.index:o.length,f=o.charCodeAt(p),!u){n=o.slice(d);break}if(f===10&&d===p&&r)l.push(-3),r=void 0;else switch(r&&(l.push(-5),r=void 0),d<p&&(l.push(o.slice(d,p)),e+=p-d),f){case 0:{l.push(65533),e++;break}case 9:{for(c=Math.ceil(e/4)*4,l.push(-2);e++<c;)l.push(-1);break}case 10:{l.push(-4),e=1;break}default:r=!0,e=1}d=p+1}return a&&(r&&l.push(-5),n&&l.push(n),l.push(null)),l}}const OI=/\\([!-/:-@[-`{-~])|&(#(?:\d{1,7}|x[\da-f]{1,6})|[\da-z]{1,31});/gi;function _I(e){return e.replace(OI,UI)}function UI(e,n,t){if(n)return n;if(t.charCodeAt(0)===35){const i=t.charCodeAt(1),o=i===120||i===88;return iv(t.slice(o?2:1),o?16:10)}return pd(t)||e}const mv={}.hasOwnProperty;function FI(e,n,t){return n&&typeof n=="object"&&(t=n,n=void 0),jI(t)(BI(GI(t).document().write(VI()(e,n,!0))))}function jI(e){const n={transforms:[],canContainEols:["emphasis","fragment","heading","paragraph","strong"],enter:{autolink:o(Ad),autolinkProtocol:R,autolinkEmail:R,atxHeading:o(Cd),blockQuote:o(er),characterEscape:R,characterReference:R,codeFenced:o(so),codeFencedFenceInfo:s,codeFencedFenceMeta:s,codeIndented:o(so,s),codeText:o(Dv,s),codeTextData:R,data:R,codeFlowValue:R,definition:o(Tv),definitionDestinationString:s,definitionLabelString:s,definitionTitleString:s,emphasis:o(xv),hardBreakEscape:o(bd),hardBreakTrailing:o(bd),htmlFlow:o(Pd,s),htmlFlowData:R,htmlText:o(Pd,s),htmlTextData:R,image:o(Iv),label:s,link:o(Ad),listItem:o(Ev),listItemValue:p,listOrdered:o(wd,d),listUnordered:o(wd),paragraph:o(Mv),reference:C,referenceString:s,resourceDestinationString:s,resourceTitleString:s,setextHeading:o(Cd),strong:o(zv),thematicBreak:o(Lv)},exit:{atxHeading:l(),atxHeadingSequence:k,autolink:l(),autolinkEmail:Yt,autolinkProtocol:nt,blockQuote:l(),characterEscapeValue:I,characterReferenceMarkerHexadecimal:yn,characterReferenceMarkerNumeric:yn,characterReferenceValue:ae,characterReference:In,codeFenced:l(A),codeFencedFence:S,codeFencedFenceInfo:f,codeFencedFenceMeta:h,codeFlowValue:I,codeIndented:l(m),codeText:l(F),codeTextData:I,data:I,definition:l(),definitionDestinationString:b,definitionLabelString:g,definitionTitleString:y,emphasis:l(),hardBreakEscape:l(B),hardBreakTrailing:l(B),htmlFlow:l(H),htmlFlowData:I,htmlText:l(Z),htmlTextData:I,image:l(me),label:O,labelText:E,lineEnding:L,link:l(Q),listItem:l(),listOrdered:l(),listUnordered:l(),paragraph:l(),referenceString:be,resourceDestinationString:v,resourceTitleString:K,resource:Y,setextHeading:l(D),setextHeadingLineSequence:T,setextHeadingText:P,strong:l(),thematicBreak:l()}};hv(n,(e||{}).mdastExtensions||[]);const t={};return r;function r(x){let G={type:"root",children:[]};const j={stack:[G],tokenStack:[],config:n,enter:a,exit:u,buffer:s,resume:c,data:t},$=[];let ne=-1;for(;++ne<x.length;)if(x[ne][1].type==="listOrdered"||x[ne][1].type==="listUnordered")if(x[ne][0]==="enter")$.push(ne);else{const Sn=$.pop();ne=i(x,Sn,ne)}for(ne=-1;++ne<x.length;){const Sn=n[x[ne][0]];mv.call(Sn,x[ne][1].type)&&Sn[x[ne][1].type].call(Object.assign({sliceSerialize:x[ne][2].sliceSerialize},j),x[ne][1])}if(j.tokenStack.length>0){const Sn=j.tokenStack[j.tokenStack.length-1];(Sn[1]||bm).call(j,void 0,Sn[0])}for(G.position={start:rt(x.length>0?x[0][1].start:{line:1,column:1,offset:0}),end:rt(x.length>0?x[x.length-2][1].end:{line:1,column:1,offset:0})},ne=-1;++ne<n.transforms.length;)G=n.transforms[ne](G)||G;return G}function i(x,G,j){let $=G-1,ne=-1,Sn=!1,Et,Fn,Hr,Kr;for(;++$<=j;){const Qe=x[$];switch(Qe[1].type){case"listUnordered":case"listOrdered":case"blockQuote":{Qe[0]==="enter"?ne++:ne--,Kr=void 0;break}case"lineEndingBlank":{Qe[0]==="enter"&&(Et&&!Kr&&!ne&&!Hr&&(Hr=$),Kr=void 0);break}case"linePrefix":case"listItemValue":case"listItemMarker":case"listItemPrefix":case"listItemPrefixWhitespace":break;default:Kr=void 0}if(!ne&&Qe[0]==="enter"&&Qe[1].type==="listItemPrefix"||ne===-1&&Qe[0]==="exit"&&(Qe[1].type==="listUnordered"||Qe[1].type==="listOrdered")){if(Et){let nr=$;for(Fn=void 0;nr--;){const jn=x[nr];if(jn[1].type==="lineEnding"||jn[1].type==="lineEndingBlank"){if(jn[0]==="exit")continue;Fn&&(x[Fn][1].type="lineEndingBlank",Sn=!0),jn[1].type="lineEnding",Fn=nr}else if(!(jn[1].type==="linePrefix"||jn[1].type==="blockQuotePrefix"||jn[1].type==="blockQuotePrefixWhitespace"||jn[1].type==="blockQuoteMarker"||jn[1].type==="listItemIndent"))break}Hr&&(!Fn||Hr<Fn)&&(Et._spread=!0),Et.end=Object.assign({},Fn?x[Fn][1].start:Qe[1].end),x.splice(Fn||$,0,["exit",Et,Qe[2]]),$++,j++}if(Qe[1].type==="listItemPrefix"){const nr={type:"listItem",_spread:!1,start:Object.assign({},Qe[1].start),end:void 0};Et=nr,x.splice($,0,["enter",nr,Qe[2]]),$++,j++,Hr=void 0,Kr=!0}}}return x[G][1]._spread=Sn,j}function o(x,G){return j;function j($){a.call(this,x($),$),G&&G.call(this,$)}}function s(){this.stack.push({type:"fragment",children:[]})}function a(x,G,j){this.stack[this.stack.length-1].children.push(x),this.stack.push(x),this.tokenStack.push([G,j||void 0]),x.position={start:rt(G.start),end:void 0}}function l(x){return G;function G(j){x&&x.call(this,j),u.call(this,j)}}function u(x,G){const j=this.stack.pop(),$=this.tokenStack.pop();if($)$[0].type!==x.type&&(G?G.call(this,x,$[0]):($[1]||bm).call(this,x,$[0]));else throw new Error("Cannot close `"+x.type+"` ("+Ai({start:x.start,end:x.end})+"): it’s not open");j.position.end=rt(x.end)}function c(){return UT(this.stack.pop())}function d(){this.data.expectingFirstListItemValue=!0}function p(x){if(this.data.expectingFirstListItemValue){const G=this.stack[this.stack.length-2];G.start=Number.parseInt(this.sliceSerialize(x),10),this.data.expectingFirstListItemValue=void 0}}function f(){const x=this.resume(),G=this.stack[this.stack.length-1];G.lang=x}function h(){const x=this.resume(),G=this.stack[this.stack.length-1];G.meta=x}function S(){this.data.flowCodeInside||(this.buffer(),this.data.flowCodeInside=!0)}function A(){const x=this.resume(),G=this.stack[this.stack.length-1];G.value=x.replace(/^(\r?\n|\r)|(\r?\n|\r)$/g,""),this.data.flowCodeInside=void 0}function m(){const x=this.resume(),G=this.stack[this.stack.length-1];G.value=x.replace(/(\r?\n|\r)$/g,"")}function g(x){const G=this.resume(),j=this.stack[this.stack.length-1];j.label=G,j.identifier=Tr(this.sliceSerialize(x)).toLowerCase()}function y(){const x=this.resume(),G=this.stack[this.stack.length-1];G.title=x}function b(){const x=this.resume(),G=this.stack[this.stack.length-1];G.url=x}function k(x){const G=this.stack[this.stack.length-1];if(!G.depth){const j=this.sliceSerialize(x).length;G.depth=j}}function P(){this.data.setextHeadingSlurpLineEnding=!0}function T(x){const G=this.stack[this.stack.length-1];G.depth=this.sliceSerialize(x).codePointAt(0)===61?1:2}function D(){this.data.setextHeadingSlurpLineEnding=void 0}function R(x){const j=this.stack[this.stack.length-1].children;let $=j[j.length-1];(!$||$.type!=="text")&&($=Rv(),$.position={start:rt(x.start),end:void 0},j.push($)),this.stack.push($)}function I(x){const G=this.stack.pop();G.value+=this.sliceSerialize(x),G.position.end=rt(x.end)}function L(x){const G=this.stack[this.stack.length-1];if(this.data.atHardBreak){const j=G.children[G.children.length-1];j.position.end=rt(x.end),this.data.atHardBreak=void 0;return}!this.data.setextHeadingSlurpLineEnding&&n.canContainEols.includes(G.type)&&(R.call(this,x),I.call(this,x))}function B(){this.data.atHardBreak=!0}function H(){const x=this.resume(),G=this.stack[this.stack.length-1];G.value=x}function Z(){const x=this.resume(),G=this.stack[this.stack.length-1];G.value=x}function F(){const x=this.resume(),G=this.stack[this.stack.length-1];G.value=x}function Q(){const x=this.stack[this.stack.length-1];if(this.data.inReference){const G=this.data.referenceType||"shortcut";x.type+="Reference",x.referenceType=G,delete x.url,delete x.title}else delete x.identifier,delete x.label;this.data.referenceType=void 0}function me(){const x=this.stack[this.stack.length-1];if(this.data.inReference){const G=this.data.referenceType||"shortcut";x.type+="Reference",x.referenceType=G,delete x.url,delete x.title}else delete x.identifier,delete x.label;this.data.referenceType=void 0}function E(x){const G=this.sliceSerialize(x),j=this.stack[this.stack.length-2];j.label=_I(G),j.identifier=Tr(G).toLowerCase()}function O(){const x=this.stack[this.stack.length-1],G=this.resume(),j=this.stack[this.stack.length-1];if(this.data.inReference=!0,j.type==="link"){const $=x.children;j.children=$}else j.alt=G}function v(){const x=this.resume(),G=this.stack[this.stack.length-1];G.url=x}function K(){const x=this.resume(),G=this.stack[this.stack.length-1];G.title=x}function Y(){this.data.inReference=void 0}function C(){this.data.referenceType="collapsed"}function be(x){const G=this.resume(),j=this.stack[this.stack.length-1];j.label=G,j.identifier=Tr(this.sliceSerialize(x)).toLowerCase(),this.data.referenceType="full"}function yn(x){this.data.characterReferenceType=x.type}function ae(x){const G=this.sliceSerialize(x),j=this.data.characterReferenceType;let $;j?($=iv(G,j==="characterReferenceMarkerNumeric"?10:16),this.data.characterReferenceType=void 0):$=pd(G);const ne=this.stack[this.stack.length-1];ne.value+=$}function In(x){const G=this.stack.pop();G.position.end=rt(x.end)}function nt(x){I.call(this,x);const G=this.stack[this.stack.length-1];G.url=this.sliceSerialize(x)}function Yt(x){I.call(this,x);const G=this.stack[this.stack.length-1];G.url="mailto:"+this.sliceSerialize(x)}function er(){return{type:"blockquote",children:[]}}function so(){return{type:"code",lang:null,meta:null,value:""}}function Dv(){return{type:"inlineCode",value:""}}function Tv(){return{type:"definition",identifier:"",label:null,title:null,url:""}}function xv(){return{type:"emphasis",children:[]}}function Cd(){return{type:"heading",depth:0,children:[]}}function bd(){return{type:"break"}}function Pd(){return{type:"html",value:""}}function Iv(){return{type:"image",title:null,url:"",alt:null}}function Ad(){return{type:"link",title:null,url:"",children:[]}}function wd(x){return{type:"list",ordered:x.type==="listOrdered",start:null,spread:x._spread,children:[]}}function Ev(x){return{type:"listItem",spread:x._spread,checked:null,children:[]}}function Mv(){return{type:"paragraph",children:[]}}function zv(){return{type:"strong",children:[]}}function Rv(){return{type:"text",value:""}}function Lv(){return{type:"thematicBreak"}}}function rt(e){return{line:e.line,column:e.column,offset:e.offset}}function hv(e,n){let t=-1;for(;++t<n.length;){const r=n[t];Array.isArray(r)?hv(e,r):WI(e,r)}}function WI(e,n){let t;for(t in n)if(mv.call(n,t))switch(t){case"canContainEols":{const r=n[t];r&&e[t].push(...r);break}case"transforms":{const r=n[t];r&&e[t].push(...r);break}case"enter":case"exit":{const r=n[t];r&&Object.assign(e[t],r);break}}}function bm(e,n){throw e?new Error("Cannot close `"+e.type+"` ("+Ai({start:e.start,end:e.end})+"): a different token (`"+n.type+"`, "+Ai({start:n.start,end:n.end})+") is open"):new Error("Cannot close document, a token (`"+n.type+"`, "+Ai({start:n.start,end:n.end})+") is still open")}function HI(e){const n=this;n.parser=t;function t(r){return FI(r,{...n.data("settings"),...e,extensions:n.data("micromarkExtensions")||[],mdastExtensions:n.data("fromMarkdownExtensions")||[]})}}function KI(e,n){const t={type:"element",tagName:"blockquote",properties:{},children:e.wrap(e.all(n),!0)};return e.patch(n,t),e.applyData(n,t)}function qI(e,n){const t={type:"element",tagName:"br",properties:{},children:[]};return e.patch(n,t),[e.applyData(n,t),{type:"text",value:`
`}]}function $I(e,n){const t=n.value?n.value+`
`:"",r={},i=n.lang?n.lang.split(/\s+/):[];i.length>0&&(r.className=["language-"+i[0]]);let o={type:"element",tagName:"code",properties:r,children:[{type:"text",value:t}]};return n.meta&&(o.data={meta:n.meta}),e.patch(n,o),o=e.applyData(n,o),o={type:"element",tagName:"pre",properties:{},children:[o]},e.patch(n,o),o}function ZI(e,n){const t={type:"element",tagName:"del",properties:{},children:e.all(n)};return e.patch(n,t),e.applyData(n,t)}function XI(e,n){const t={type:"element",tagName:"em",properties:{},children:e.all(n)};return e.patch(n,t),e.applyData(n,t)}function QI(e,n){const t=typeof e.options.clobberPrefix=="string"?e.options.clobberPrefix:"user-content-",r=String(n.identifier).toUpperCase(),i=Wr(r.toLowerCase()),o=e.footnoteOrder.indexOf(r);let s,a=e.footnoteCounts.get(r);a===void 0?(a=0,e.footnoteOrder.push(r),s=e.footnoteOrder.length):s=o+1,a+=1,e.footnoteCounts.set(r,a);const l={type:"element",tagName:"a",properties:{href:"#"+t+"fn-"+i,id:t+"fnref-"+i+(a>1?"-"+a:""),dataFootnoteRef:!0,ariaDescribedBy:["footnote-label"]},children:[{type:"text",value:String(s)}]};e.patch(n,l);const u={type:"element",tagName:"sup",properties:{},children:[l]};return e.patch(n,u),e.applyData(n,u)}function JI(e,n){const t={type:"element",tagName:"h"+n.depth,properties:{},children:e.all(n)};return e.patch(n,t),e.applyData(n,t)}function YI(e,n){if(e.options.allowDangerousHtml){const t={type:"raw",value:n.value};return e.patch(n,t),e.applyData(n,t)}}function gv(e,n){const t=n.referenceType;let r="]";if(t==="collapsed"?r+="[]":t==="full"&&(r+="["+(n.label||n.identifier)+"]"),n.type==="imageReference")return[{type:"text",value:"!["+n.alt+r}];const i=e.all(n),o=i[0];o&&o.type==="text"?o.value="["+o.value:i.unshift({type:"text",value:"["});const s=i[i.length-1];return s&&s.type==="text"?s.value+=r:i.push({type:"text",value:r}),i}function e1(e,n){const t=String(n.identifier).toUpperCase(),r=e.definitionById.get(t);if(!r)return gv(e,n);const i={src:Wr(r.url||""),alt:n.alt};r.title!==null&&r.title!==void 0&&(i.title=r.title);const o={type:"element",tagName:"img",properties:i,children:[]};return e.patch(n,o),e.applyData(n,o)}function n1(e,n){const t={src:Wr(n.url)};n.alt!==null&&n.alt!==void 0&&(t.alt=n.alt),n.title!==null&&n.title!==void 0&&(t.title=n.title);const r={type:"element",tagName:"img",properties:t,children:[]};return e.patch(n,r),e.applyData(n,r)}function t1(e,n){const t={type:"text",value:n.value.replace(/\r?\n|\r/g," ")};e.patch(n,t);const r={type:"element",tagName:"code",properties:{},children:[t]};return e.patch(n,r),e.applyData(n,r)}function r1(e,n){const t=String(n.identifier).toUpperCase(),r=e.definitionById.get(t);if(!r)return gv(e,n);const i={href:Wr(r.url||"")};r.title!==null&&r.title!==void 0&&(i.title=r.title);const o={type:"element",tagName:"a",properties:i,children:e.all(n)};return e.patch(n,o),e.applyData(n,o)}function i1(e,n){const t={href:Wr(n.url)};n.title!==null&&n.title!==void 0&&(t.title=n.title);const r={type:"element",tagName:"a",properties:t,children:e.all(n)};return e.patch(n,r),e.applyData(n,r)}function o1(e,n,t){const r=e.all(n),i=t?s1(t):yv(n),o={},s=[];if(typeof n.checked=="boolean"){const c=r[0];let d;c&&c.type==="element"&&c.tagName==="p"?d=c:(d={type:"element",tagName:"p",properties:{},children:[]},r.unshift(d)),d.children.length>0&&d.children.unshift({type:"text",value:" "}),d.children.unshift({type:"element",tagName:"input",properties:{type:"checkbox",checked:n.checked,disabled:!0},children:[]}),o.className=["task-list-item"]}let a=-1;for(;++a<r.length;){const c=r[a];(i||a!==0||c.type!=="element"||c.tagName!=="p")&&s.push({type:"text",value:`
`}),c.type==="element"&&c.tagName==="p"&&!i?s.push(...c.children):s.push(c)}const l=r[r.length-1];l&&(i||l.type!=="element"||l.tagName!=="p")&&s.push({type:"text",value:`
`});const u={type:"element",tagName:"li",properties:o,children:s};return e.patch(n,u),e.applyData(n,u)}function s1(e){let n=!1;if(e.type==="list"){n=e.spread||!1;const t=e.children;let r=-1;for(;!n&&++r<t.length;)n=yv(t[r])}return n}function yv(e){const n=e.spread;return n??e.children.length>1}function a1(e,n){const t={},r=e.all(n);let i=-1;for(typeof n.start=="number"&&n.start!==1&&(t.start=n.start);++i<r.length;){const s=r[i];if(s.type==="element"&&s.tagName==="li"&&s.properties&&Array.isArray(s.properties.className)&&s.properties.className.includes("task-list-item")){t.className=["contains-task-list"];break}}const o={type:"element",tagName:n.ordered?"ol":"ul",properties:t,children:e.wrap(r,!0)};return e.patch(n,o),e.applyData(n,o)}function l1(e,n){const t={type:"element",tagName:"p",properties:{},children:e.all(n)};return e.patch(n,t),e.applyData(n,t)}function u1(e,n){const t={type:"root",children:e.wrap(e.all(n))};return e.patch(n,t),e.applyData(n,t)}function c1(e,n){const t={type:"element",tagName:"strong",properties:{},children:e.all(n)};return e.patch(n,t),e.applyData(n,t)}function d1(e,n){const t=e.all(n),r=t.shift(),i=[];if(r){const s={type:"element",tagName:"thead",properties:{},children:e.wrap([r],!0)};e.patch(n.children[0],s),i.push(s)}if(t.length>0){const s={type:"element",tagName:"tbody",properties:{},children:e.wrap(t,!0)},a=ld(n.children[1]),l=QS(n.children[n.children.length-1]);a&&l&&(s.position={start:a,end:l}),i.push(s)}const o={type:"element",tagName:"table",properties:{},children:e.wrap(i,!0)};return e.patch(n,o),e.applyData(n,o)}function p1(e,n,t){const r=t?t.children:void 0,o=(r?r.indexOf(n):1)===0?"th":"td",s=t&&t.type==="table"?t.align:void 0,a=s?s.length:n.children.length;let l=-1;const u=[];for(;++l<a;){const d=n.children[l],p={},f=s?s[l]:void 0;f&&(p.align=f);let h={type:"element",tagName:o,properties:p,children:[]};d&&(h.children=e.all(d),e.patch(d,h),h=e.applyData(d,h)),u.push(h)}const c={type:"element",tagName:"tr",properties:{},children:e.wrap(u,!0)};return e.patch(n,c),e.applyData(n,c)}function f1(e,n){const t={type:"element",tagName:"td",properties:{},children:e.all(n)};return e.patch(n,t),e.applyData(n,t)}const Pm=9,Am=32;function m1(e){const n=String(e),t=/\r?\n|\r/g;let r=t.exec(n),i=0;const o=[];for(;r;)o.push(wm(n.slice(i,r.index),i>0,!0),r[0]),i=r.index+r[0].length,r=t.exec(n);return o.push(wm(n.slice(i),i>0,!1)),o.join("")}function wm(e,n,t){let r=0,i=e.length;if(n){let o=e.codePointAt(r);for(;o===Pm||o===Am;)r++,o=e.codePointAt(r)}if(t){let o=e.codePointAt(i-1);for(;o===Pm||o===Am;)i--,o=e.codePointAt(i-1)}return i>r?e.slice(r,i):""}function h1(e,n){const t={type:"text",value:m1(String(n.value))};return e.patch(n,t),e.applyData(n,t)}function g1(e,n){const t={type:"element",tagName:"hr",properties:{},children:[]};return e.patch(n,t),e.applyData(n,t)}const y1={blockquote:KI,break:qI,code:$I,delete:ZI,emphasis:XI,footnoteReference:QI,heading:JI,html:YI,imageReference:e1,image:n1,inlineCode:t1,linkReference:r1,link:i1,listItem:o1,list:a1,paragraph:l1,root:u1,strong:c1,table:d1,tableCell:f1,tableRow:p1,text:h1,thematicBreak:g1,toml:Eo,yaml:Eo,definition:Eo,footnoteDefinition:Eo};function Eo(){}const Sv=-1,aa=0,ki=1,Gs=2,hd=3,gd=4,yd=5,Sd=6,vv=7,Cv=8,S1=typeof self=="object"?self:globalThis,km=(e,n)=>{switch(e){case"Function":case"SharedWorker":case"Worker":case"eval":case"setInterval":case"setTimeout":throw new TypeError("unable to deserialize "+e)}return new S1[e](n)},v1=(e,n)=>{const t=(i,o)=>(e.set(o,i),i),r=i=>{if(e.has(i))return e.get(i);const[o,s]=n[i];switch(o){case aa:case Sv:return t(s,i);case ki:{const a=t([],i);for(const l of s)a.push(r(l));return a}case Gs:{const a=t({},i);for(const[l,u]of s)a[r(l)]=r(u);return a}case hd:return t(new Date(s),i);case gd:{const{source:a,flags:l}=s;return t(new RegExp(a,l),i)}case yd:{const a=t(new Map,i);for(const[l,u]of s)a.set(r(l),r(u));return a}case Sd:{const a=t(new Set,i);for(const l of s)a.add(r(l));return a}case vv:{const{name:a,message:l}=s;return t(km(a,l),i)}case Cv:return t(BigInt(s),i);case"BigInt":return t(Object(BigInt(s)),i);case"ArrayBuffer":return t(new Uint8Array(s).buffer,s);case"DataView":{const{buffer:a}=new Uint8Array(s);return t(new DataView(a),s)}}return t(km(o,s),i)};return r},Dm=e=>v1(new Map,e)(0),rr="",{toString:C1}={},{keys:b1}=Object,ri=e=>{const n=typeof e;if(n!=="object"||!e)return[aa,n];const t=C1.call(e).slice(8,-1);switch(t){case"Array":return[ki,rr];case"Object":return[Gs,rr];case"Date":return[hd,rr];case"RegExp":return[gd,rr];case"Map":return[yd,rr];case"Set":return[Sd,rr];case"DataView":return[ki,t]}return t.includes("Array")?[ki,t]:t.includes("Error")?[vv,t]:[Gs,t]},Mo=([e,n])=>e===aa&&(n==="function"||n==="symbol"),P1=(e,n,t,r)=>{const i=(s,a)=>{const l=r.push(s)-1;return t.set(a,l),l},o=s=>{if(t.has(s))return t.get(s);let[a,l]=ri(s);switch(a){case aa:{let c=s;switch(l){case"bigint":a=Cv,c=s.toString();break;case"function":case"symbol":if(e)throw new TypeError("unable to serialize "+l);c=null;break;case"undefined":return i([Sv],s)}return i([a,c],s)}case ki:{if(l){let p=s;return l==="DataView"?p=new Uint8Array(s.buffer):l==="ArrayBuffer"&&(p=new Uint8Array(s)),i([l,[...p]],s)}const c=[],d=i([a,c],s);for(const p of s)c.push(o(p));return d}case Gs:{if(l)switch(l){case"BigInt":return i([l,s.toString()],s);case"Boolean":case"Number":case"String":return i([l,s.valueOf()],s)}if(n&&"toJSON"in s)return o(s.toJSON());const c=[],d=i([a,c],s);for(const p of b1(s))(e||!Mo(ri(s[p])))&&c.push([o(p),o(s[p])]);return d}case hd:return i([a,s.toISOString()],s);case gd:{const{source:c,flags:d}=s;return i([a,{source:c,flags:d}],s)}case yd:{const c=[],d=i([a,c],s);for(const[p,f]of s)(e||!(Mo(ri(p))||Mo(ri(f))))&&c.push([o(p),o(f)]);return d}case Sd:{const c=[],d=i([a,c],s);for(const p of s)(e||!Mo(ri(p)))&&c.push(o(p));return d}}const{message:u}=s;return i([a,{name:l,message:u}],s)};return o},Tm=(e,{json:n,lossy:t}={})=>{const r=[];return P1(!(n||t),!!n,new Map,r)(e),r},Bs=typeof structuredClone=="function"?(e,n)=>n&&("json"in n||"lossy"in n)?Dm(Tm(e,n)):structuredClone(e):(e,n)=>Dm(Tm(e,n));function A1(e,n){const t=[{type:"text",value:"↩"}];return n>1&&t.push({type:"element",tagName:"sup",properties:{},children:[{type:"text",value:String(n)}]}),t}function w1(e,n){return"Back to reference "+(e+1)+(n>1?"-"+n:"")}function k1(e){const n=typeof e.options.clobberPrefix=="string"?e.options.clobberPrefix:"user-content-",t=e.options.footnoteBackContent||A1,r=e.options.footnoteBackLabel||w1,i=e.options.footnoteLabel||"Footnotes",o=e.options.footnoteLabelTagName||"h2",s=e.options.footnoteLabelProperties||{className:["sr-only"]},a=[];let l=-1;for(;++l<e.footnoteOrder.length;){const u=e.footnoteById.get(e.footnoteOrder[l]);if(!u)continue;const c=e.all(u),d=String(u.identifier).toUpperCase(),p=Wr(d.toLowerCase());let f=0;const h=[],S=e.footnoteCounts.get(d);for(;S!==void 0&&++f<=S;){h.length>0&&h.push({type:"text",value:" "});let g=typeof t=="string"?t:t(l,f);typeof g=="string"&&(g={type:"text",value:g}),h.push({type:"element",tagName:"a",properties:{href:"#"+n+"fnref-"+p+(f>1?"-"+f:""),dataFootnoteBackref:"",ariaLabel:typeof r=="string"?r:r(l,f),className:["data-footnote-backref"]},children:Array.isArray(g)?g:[g]})}const A=c[c.length-1];if(A&&A.type==="element"&&A.tagName==="p"){const g=A.children[A.children.length-1];g&&g.type==="text"?g.value+=" ":A.children.push({type:"text",value:" "}),A.children.push(...h)}else c.push(...h);const m={type:"element",tagName:"li",properties:{id:n+"fn-"+p},children:e.wrap(c,!0)};e.patch(u,m),a.push(m)}if(a.length!==0)return{type:"element",tagName:"section",properties:{dataFootnotes:!0,className:["footnotes"]},children:[{type:"element",tagName:o,properties:{...Bs(s),id:"footnote-label"},children:[{type:"text",value:i}]},{type:"text",value:`
`},{type:"element",tagName:"ol",properties:{},children:e.wrap(a,!0)},{type:"text",value:`
`}]}}const bv=function(e){if(e==null)return I1;if(typeof e=="function")return la(e);if(typeof e=="object")return Array.isArray(e)?D1(e):T1(e);if(typeof e=="string")return x1(e);throw new Error("Expected function, string, or object as test")};function D1(e){const n=[];let t=-1;for(;++t<e.length;)n[t]=bv(e[t]);return la(r);function r(...i){let o=-1;for(;++o<n.length;)if(n[o].apply(this,i))return!0;return!1}}function T1(e){const n=e;return la(t);function t(r){const i=r;let o;for(o in e)if(i[o]!==n[o])return!1;return!0}}function x1(e){return la(n);function n(t){return t&&t.type===e}}function la(e){return n;function n(t,r,i){return!!(E1(t)&&e.call(this,t,typeof r=="number"?r:void 0,i||void 0))}}function I1(){return!0}function E1(e){return e!==null&&typeof e=="object"&&"type"in e}const Pv=[],M1=!0,xm=!1,z1="skip";function R1(e,n,t,r){let i;typeof n=="function"&&typeof t!="function"?(r=t,t=n):i=n;const o=bv(i),s=r?-1:1;a(e,void 0,[])();function a(l,u,c){const d=l&&typeof l=="object"?l:{};if(typeof d.type=="string"){const f=typeof d.tagName=="string"?d.tagName:typeof d.name=="string"?d.name:void 0;Object.defineProperty(p,"name",{value:"node ("+(l.type+(f?"<"+f+">":""))+")"})}return p;function p(){let f=Pv,h,S,A;if((!n||o(l,u,c[c.length-1]||void 0))&&(f=L1(t(l,c)),f[0]===xm))return f;if("children"in l&&l.children){const m=l;if(m.children&&f[0]!==z1)for(S=(r?m.children.length:-1)+s,A=c.concat(m);S>-1&&S<m.children.length;){const g=m.children[S];if(h=a(g,S,A)(),h[0]===xm)return h;S=typeof h[1]=="number"?h[1]:S+s}}return f}}}function L1(e){return Array.isArray(e)?e:typeof e=="number"?[M1,e]:e==null?Pv:[e]}function Av(e,n,t,r){let i,o,s;typeof n=="function"&&typeof t!="function"?(o=void 0,s=n,i=t):(o=n,s=t,i=r),R1(e,o,a,i);function a(l,u){const c=u[u.length-1],d=c?c.children.indexOf(l):void 0;return s(l,d,c)}}const Lu={}.hasOwnProperty,N1={};function G1(e,n){const t=n||N1,r=new Map,i=new Map,o=new Map,s={...y1,...t.handlers},a={all:u,applyData:V1,definitionById:r,footnoteById:i,footnoteCounts:o,footnoteOrder:[],handlers:s,one:l,options:t,patch:B1,wrap:_1};return Av(e,function(c){if(c.type==="definition"||c.type==="footnoteDefinition"){const d=c.type==="definition"?r:i,p=String(c.identifier).toUpperCase();d.has(p)||d.set(p,c)}}),a;function l(c,d){const p=c.type,f=a.handlers[p];if(Lu.call(a.handlers,p)&&f)return f(a,c,d);if(a.options.passThrough&&a.options.passThrough.includes(p)){if("children"in c){const{children:S,...A}=c,m=Bs(A);return m.children=a.all(c),m}return Bs(c)}return(a.options.unknownHandler||O1)(a,c,d)}function u(c){const d=[];if("children"in c){const p=c.children;let f=-1;for(;++f<p.length;){const h=a.one(p[f],c);if(h){if(f&&p[f-1].type==="break"&&(!Array.isArray(h)&&h.type==="text"&&(h.value=Im(h.value)),!Array.isArray(h)&&h.type==="element")){const S=h.children[0];S&&S.type==="text"&&(S.value=Im(S.value))}Array.isArray(h)?d.push(...h):d.push(h)}}}return d}}function B1(e,n){e.position&&(n.position=vT(e))}function V1(e,n){let t=n;if(e&&e.data){const r=e.data.hName,i=e.data.hChildren,o=e.data.hProperties;if(typeof r=="string")if(t.type==="element")t.tagName=r;else{const s="children"in t?t.children:[t];t={type:"element",tagName:r,properties:{},children:s}}t.type==="element"&&o&&Object.assign(t.properties,Bs(o)),"children"in t&&t.children&&i!==null&&i!==void 0&&(t.children=i)}return t}function O1(e,n){const t=n.data||{},r="value"in n&&!(Lu.call(t,"hProperties")||Lu.call(t,"hChildren"))?{type:"text",value:n.value}:{type:"element",tagName:"div",properties:{},children:e.all(n)};return e.patch(n,r),e.applyData(n,r)}function _1(e,n){const t=[];let r=-1;for(n&&t.push({type:"text",value:`
`});++r<e.length;)r&&t.push({type:"text",value:`
`}),t.push(e[r]);return n&&e.length>0&&t.push({type:"text",value:`
`}),t}function Im(e){let n=0,t=e.charCodeAt(n);for(;t===9||t===32;)n++,t=e.charCodeAt(n);return e.slice(n)}function Em(e,n){const t=G1(e,n),r=t.one(e,void 0),i=k1(t),o=Array.isArray(r)?{type:"root",children:r}:r||{type:"root",children:[]};return i&&o.children.push({type:"text",value:`
`},i),o}function U1(e,n){return e&&"run"in e?async function(t,r){const i=Em(t,{file:r,...n});await e.run(i,r)}:function(t,r){return Em(t,{file:r,...e||n})}}function Mm(e){if(e)throw e}var es=Object.prototype.hasOwnProperty,wv=Object.prototype.toString,zm=Object.defineProperty,Rm=Object.getOwnPropertyDescriptor,Lm=function(n){return typeof Array.isArray=="function"?Array.isArray(n):wv.call(n)==="[object Array]"},Nm=function(n){if(!n||wv.call(n)!=="[object Object]")return!1;var t=es.call(n,"constructor"),r=n.constructor&&n.constructor.prototype&&es.call(n.constructor.prototype,"isPrototypeOf");if(n.constructor&&!t&&!r)return!1;var i;for(i in n);return typeof i>"u"||es.call(n,i)},Gm=function(n,t){zm&&t.name==="__proto__"?zm(n,t.name,{enumerable:!0,configurable:!0,value:t.newValue,writable:!0}):n[t.name]=t.newValue},Bm=function(n,t){if(t==="__proto__")if(es.call(n,t)){if(Rm)return Rm(n,t).value}else return;return n[t]},F1=function e(){var n,t,r,i,o,s,a=arguments[0],l=1,u=arguments.length,c=!1;for(typeof a=="boolean"&&(c=a,a=arguments[1]||{},l=2),(a==null||typeof a!="object"&&typeof a!="function")&&(a={});l<u;++l)if(n=arguments[l],n!=null)for(t in n)r=Bm(a,t),i=Bm(n,t),a!==i&&(c&&i&&(Nm(i)||(o=Lm(i)))?(o?(o=!1,s=r&&Lm(r)?r:[]):s=r&&Nm(r)?r:{},Gm(a,{name:t,newValue:e(c,s,i)})):typeof i<"u"&&Gm(a,{name:t,newValue:i}));return a};const tl=Wm(F1);function Nu(e){if(typeof e!="object"||e===null)return!1;const n=Object.getPrototypeOf(e);return(n===null||n===Object.prototype||Object.getPrototypeOf(n)===null)&&!(Symbol.toStringTag in e)&&!(Symbol.iterator in e)}function j1(){const e=[],n={run:t,use:r};return n;function t(...i){let o=-1;const s=i.pop();if(typeof s!="function")throw new TypeError("Expected function as last argument, not "+s);a(null,...i);function a(l,...u){const c=e[++o];let d=-1;if(l){s(l);return}for(;++d<i.length;)(u[d]===null||u[d]===void 0)&&(u[d]=i[d]);i=u,c?W1(c,a)(...u):s(null,...u)}}function r(i){if(typeof i!="function")throw new TypeError("Expected `middelware` to be a function, not "+i);return e.push(i),n}}function W1(e,n){let t;return r;function r(...s){const a=e.length>s.length;let l;a&&s.push(i);try{l=e.apply(this,s)}catch(u){const c=u;if(a&&t)throw c;return i(c)}a||(l&&l.then&&typeof l.then=="function"?l.then(o,i):l instanceof Error?i(l):o(l))}function i(s,...a){t||(t=!0,n(s,...a))}function o(s){i(null,s)}}const Rn={basename:H1,dirname:K1,extname:q1,join:$1,sep:"/"};function H1(e,n){if(n!==void 0&&typeof n!="string")throw new TypeError('"ext" argument must be a string');oo(e);let t=0,r=-1,i=e.length,o;if(n===void 0||n.length===0||n.length>e.length){for(;i--;)if(e.codePointAt(i)===47){if(o){t=i+1;break}}else r<0&&(o=!0,r=i+1);return r<0?"":e.slice(t,r)}if(n===e)return"";let s=-1,a=n.length-1;for(;i--;)if(e.codePointAt(i)===47){if(o){t=i+1;break}}else s<0&&(o=!0,s=i+1),a>-1&&(e.codePointAt(i)===n.codePointAt(a--)?a<0&&(r=i):(a=-1,r=s));return t===r?r=s:r<0&&(r=e.length),e.slice(t,r)}function K1(e){if(oo(e),e.length===0)return".";let n=-1,t=e.length,r;for(;--t;)if(e.codePointAt(t)===47){if(r){n=t;break}}else r||(r=!0);return n<0?e.codePointAt(0)===47?"/":".":n===1&&e.codePointAt(0)===47?"//":e.slice(0,n)}function q1(e){oo(e);let n=e.length,t=-1,r=0,i=-1,o=0,s;for(;n--;){const a=e.codePointAt(n);if(a===47){if(s){r=n+1;break}continue}t<0&&(s=!0,t=n+1),a===46?i<0?i=n:o!==1&&(o=1):i>-1&&(o=-1)}return i<0||t<0||o===0||o===1&&i===t-1&&i===r+1?"":e.slice(i,t)}function $1(...e){let n=-1,t;for(;++n<e.length;)oo(e[n]),e[n]&&(t=t===void 0?e[n]:t+"/"+e[n]);return t===void 0?".":Z1(t)}function Z1(e){oo(e);const n=e.codePointAt(0)===47;let t=X1(e,!n);return t.length===0&&!n&&(t="."),t.length>0&&e.codePointAt(e.length-1)===47&&(t+="/"),n?"/"+t:t}function X1(e,n){let t="",r=0,i=-1,o=0,s=-1,a,l;for(;++s<=e.length;){if(s<e.length)a=e.codePointAt(s);else{if(a===47)break;a=47}if(a===47){if(!(i===s-1||o===1))if(i!==s-1&&o===2){if(t.length<2||r!==2||t.codePointAt(t.length-1)!==46||t.codePointAt(t.length-2)!==46){if(t.length>2){if(l=t.lastIndexOf("/"),l!==t.length-1){l<0?(t="",r=0):(t=t.slice(0,l),r=t.length-1-t.lastIndexOf("/")),i=s,o=0;continue}}else if(t.length>0){t="",r=0,i=s,o=0;continue}}n&&(t=t.length>0?t+"/..":"..",r=2)}else t.length>0?t+="/"+e.slice(i+1,s):t=e.slice(i+1,s),r=s-i-1;i=s,o=0}else a===46&&o>-1?o++:o=-1}return t}function oo(e){if(typeof e!="string")throw new TypeError("Path must be a string. Received "+JSON.stringify(e))}const Q1={cwd:J1};function J1(){return"/"}function Gu(e){return!!(e!==null&&typeof e=="object"&&"href"in e&&e.href&&"protocol"in e&&e.protocol&&e.auth===void 0)}function Y1(e){if(typeof e=="string")e=new URL(e);else if(!Gu(e)){const n=new TypeError('The "path" argument must be of type string or an instance of URL. Received `'+e+"`");throw n.code="ERR_INVALID_ARG_TYPE",n}if(e.protocol!=="file:"){const n=new TypeError("The URL must be of scheme file");throw n.code="ERR_INVALID_URL_SCHEME",n}return eE(e)}function eE(e){if(e.hostname!==""){const r=new TypeError('File URL host must be "localhost" or empty on darwin');throw r.code="ERR_INVALID_FILE_URL_HOST",r}const n=e.pathname;let t=-1;for(;++t<n.length;)if(n.codePointAt(t)===37&&n.codePointAt(t+1)===50){const r=n.codePointAt(t+2);if(r===70||r===102){const i=new TypeError("File URL path must not include encoded / characters");throw i.code="ERR_INVALID_FILE_URL_PATH",i}}return decodeURIComponent(n)}const rl=["history","path","basename","stem","extname","dirname"];class kv{constructor(n){let t;n?Gu(n)?t={path:n}:typeof n=="string"||nE(n)?t={value:n}:t=n:t={},this.cwd="cwd"in t?"":Q1.cwd(),this.data={},this.history=[],this.messages=[],this.value,this.map,this.result,this.stored;let r=-1;for(;++r<rl.length;){const o=rl[r];o in t&&t[o]!==void 0&&t[o]!==null&&(this[o]=o==="history"?[...t[o]]:t[o])}let i;for(i in t)rl.includes(i)||(this[i]=t[i])}get basename(){return typeof this.path=="string"?Rn.basename(this.path):void 0}set basename(n){ol(n,"basename"),il(n,"basename"),this.path=Rn.join(this.dirname||"",n)}get dirname(){return typeof this.path=="string"?Rn.dirname(this.path):void 0}set dirname(n){Vm(this.basename,"dirname"),this.path=Rn.join(n||"",this.basename)}get extname(){return typeof this.path=="string"?Rn.extname(this.path):void 0}set extname(n){if(il(n,"extname"),Vm(this.dirname,"extname"),n){if(n.codePointAt(0)!==46)throw new Error("`extname` must start with `.`");if(n.includes(".",1))throw new Error("`extname` cannot contain multiple dots")}this.path=Rn.join(this.dirname,this.stem+(n||""))}get path(){return this.history[this.history.length-1]}set path(n){Gu(n)&&(n=Y1(n)),ol(n,"path"),this.path!==n&&this.history.push(n)}get stem(){return typeof this.path=="string"?Rn.basename(this.path,this.extname):void 0}set stem(n){ol(n,"stem"),il(n,"stem"),this.path=Rn.join(this.dirname||"",n+(this.extname||""))}fail(n,t,r){const i=this.message(n,t,r);throw i.fatal=!0,i}info(n,t,r){const i=this.message(n,t,r);return i.fatal=void 0,i}message(n,t,r){const i=new Ge(n,t,r);return this.path&&(i.name=this.path+":"+i.name,i.file=this.path),i.fatal=!1,this.messages.push(i),i}toString(n){return this.value===void 0?"":typeof this.value=="string"?this.value:new TextDecoder(n||void 0).decode(this.value)}}function il(e,n){if(e&&e.includes(Rn.sep))throw new Error("`"+n+"` cannot be a path: did not expect `"+Rn.sep+"`")}function ol(e,n){if(!e)throw new Error("`"+n+"` cannot be empty")}function Vm(e,n){if(!e)throw new Error("Setting `"+n+"` requires `path` to be set too")}function nE(e){return!!(e&&typeof e=="object"&&"byteLength"in e&&"byteOffset"in e)}const tE=function(e){const r=this.constructor.prototype,i=r[e],o=function(){return i.apply(o,arguments)};return Object.setPrototypeOf(o,r),o},rE={}.hasOwnProperty;class vd extends tE{constructor(){super("copy"),this.Compiler=void 0,this.Parser=void 0,this.attachers=[],this.compiler=void 0,this.freezeIndex=-1,this.frozen=void 0,this.namespace={},this.parser=void 0,this.transformers=j1()}copy(){const n=new vd;let t=-1;for(;++t<this.attachers.length;){const r=this.attachers[t];n.use(...r)}return n.data(tl(!0,{},this.namespace)),n}data(n,t){return typeof n=="string"?arguments.length===2?(ll("data",this.frozen),this.namespace[n]=t,this):rE.call(this.namespace,n)&&this.namespace[n]||void 0:n?(ll("data",this.frozen),this.namespace=n,this):this.namespace}freeze(){if(this.frozen)return this;const n=this;for(;++this.freezeIndex<this.attachers.length;){const[t,...r]=this.attachers[this.freezeIndex];if(r[0]===!1)continue;r[0]===!0&&(r[0]=void 0);const i=t.call(n,...r);typeof i=="function"&&this.transformers.use(i)}return this.frozen=!0,this.freezeIndex=Number.POSITIVE_INFINITY,this}parse(n){this.freeze();const t=zo(n),r=this.parser||this.Parser;return sl("parse",r),r(String(t),t)}process(n,t){const r=this;return this.freeze(),sl("process",this.parser||this.Parser),al("process",this.compiler||this.Compiler),t?i(void 0,t):new Promise(i);function i(o,s){const a=zo(n),l=r.parse(a);r.run(l,a,function(c,d,p){if(c||!d||!p)return u(c);const f=d,h=r.stringify(f,p);sE(h)?p.value=h:p.result=h,u(c,p)});function u(c,d){c||!d?s(c):o?o(d):t(void 0,d)}}}processSync(n){let t=!1,r;return this.freeze(),sl("processSync",this.parser||this.Parser),al("processSync",this.compiler||this.Compiler),this.process(n,i),_m("processSync","process",t),r;function i(o,s){t=!0,Mm(o),r=s}}run(n,t,r){Om(n),this.freeze();const i=this.transformers;return!r&&typeof t=="function"&&(r=t,t=void 0),r?o(void 0,r):new Promise(o);function o(s,a){const l=zo(t);i.run(n,l,u);function u(c,d,p){const f=d||n;c?a(c):s?s(f):r(void 0,f,p)}}}runSync(n,t){let r=!1,i;return this.run(n,t,o),_m("runSync","run",r),i;function o(s,a){Mm(s),i=a,r=!0}}stringify(n,t){this.freeze();const r=zo(t),i=this.compiler||this.Compiler;return al("stringify",i),Om(n),i(n,r)}use(n,...t){const r=this.attachers,i=this.namespace;if(ll("use",this.frozen),n!=null)if(typeof n=="function")l(n,t);else if(typeof n=="object")Array.isArray(n)?a(n):s(n);else throw new TypeError("Expected usable value, not `"+n+"`");return this;function o(u){if(typeof u=="function")l(u,[]);else if(typeof u=="object")if(Array.isArray(u)){const[c,...d]=u;l(c,d)}else s(u);else throw new TypeError("Expected usable value, not `"+u+"`")}function s(u){if(!("plugins"in u)&&!("settings"in u))throw new Error("Expected usable value but received an empty preset, which is probably a mistake: presets typically come with `plugins` and sometimes with `settings`, but this has neither");a(u.plugins),u.settings&&(i.settings=tl(!0,i.settings,u.settings))}function a(u){let c=-1;if(u!=null)if(Array.isArray(u))for(;++c<u.length;){const d=u[c];o(d)}else throw new TypeError("Expected a list of plugins, not `"+u+"`")}function l(u,c){let d=-1,p=-1;for(;++d<r.length;)if(r[d][0]===u){p=d;break}if(p===-1)r.push([u,...c]);else if(c.length>0){let[f,...h]=c;const S=r[p][1];Nu(S)&&Nu(f)&&(f=tl(!0,S,f)),r[p]=[u,f,...h]}}}}const iE=new vd().freeze();function sl(e,n){if(typeof n!="function")throw new TypeError("Cannot `"+e+"` without `parser`")}function al(e,n){if(typeof n!="function")throw new TypeError("Cannot `"+e+"` without `compiler`")}function ll(e,n){if(n)throw new Error("Cannot call `"+e+"` on a frozen processor.\nCreate a new processor first, by calling it: use `processor()` instead of `processor`.")}function Om(e){if(!Nu(e)||typeof e.type!="string")throw new TypeError("Expected node, got `"+e+"`")}function _m(e,n,t){if(!t)throw new Error("`"+e+"` finished async. Use `"+n+"` instead")}function zo(e){return oE(e)?e:new kv(e)}function oE(e){return!!(e&&typeof e=="object"&&"message"in e&&"messages"in e)}function sE(e){return typeof e=="string"||aE(e)}function aE(e){return!!(e&&typeof e=="object"&&"byteLength"in e&&"byteOffset"in e)}const lE="https://github.com/remarkjs/react-markdown/blob/main/changelog.md",Um=[],Fm={allowDangerousHtml:!0},uE=/^(https?|ircs?|mailto|xmpp)$/i,cE=[{from:"astPlugins",id:"remove-buggy-html-in-markdown-parser"},{from:"allowDangerousHtml",id:"remove-buggy-html-in-markdown-parser"},{from:"allowNode",id:"replace-allownode-allowedtypes-and-disallowedtypes",to:"allowElement"},{from:"allowedTypes",id:"replace-allownode-allowedtypes-and-disallowedtypes",to:"allowedElements"},{from:"className",id:"remove-classname"},{from:"disallowedTypes",id:"replace-allownode-allowedtypes-and-disallowedtypes",to:"disallowedElements"},{from:"escapeHtml",id:"remove-buggy-html-in-markdown-parser"},{from:"includeElementIndex",id:"#remove-includeelementindex"},{from:"includeNodeIndex",id:"change-includenodeindex-to-includeelementindex"},{from:"linkTarget",id:"remove-linktarget"},{from:"plugins",id:"change-plugins-to-remarkplugins",to:"remarkPlugins"},{from:"rawSourcePos",id:"#remove-rawsourcepos"},{from:"renderers",id:"change-renderers-to-components",to:"components"},{from:"source",id:"change-source-to-children",to:"children"},{from:"sourcePos",id:"#remove-sourcepos"},{from:"transformImageUri",id:"#add-urltransform",to:"urlTransform"},{from:"transformLinkUri",id:"#add-urltransform",to:"urlTransform"}];function dE(e){const n=pE(e),t=fE(e);return mE(n.runSync(n.parse(t),t),e)}function pE(e){const n=e.rehypePlugins||Um,t=e.remarkPlugins||Um,r=e.remarkRehypeOptions?{...e.remarkRehypeOptions,...Fm}:Fm;return iE().use(HI).use(t).use(U1,r).use(n)}function fE(e){const n=e.children||"",t=new kv;return typeof n=="string"&&(t.value=n),t}function mE(e,n){const t=n.allowedElements,r=n.allowElement,i=n.components,o=n.disallowedElements,s=n.skipHtml,a=n.unwrapDisallowed,l=n.urlTransform||hE;for(const c of cE)Object.hasOwn(n,c.from)&&(""+c.from+(c.to?"use `"+c.to+"` instead":"remove it")+lE+c.id,void 0);return Av(e,u),wT(e,{Fragment:w.Fragment,components:i,ignoreInvalidStyle:!0,jsx:w.jsx,jsxs:w.jsxs,passKeys:!0,passNode:!0});function u(c,d,p){if(c.type==="raw"&&p&&typeof d=="number")return s?p.children.splice(d,1):p.children[d]={type:"text",value:c.value},d;if(c.type==="element"){let f;for(f in Ya)if(Object.hasOwn(Ya,f)&&Object.hasOwn(c.properties,f)){const h=c.properties[f],S=Ya[f];(S===null||S.includes(c.tagName))&&(c.properties[f]=l(String(h||""),f,c))}}if(c.type==="element"){let f=t?!t.includes(c.tagName):o?o.includes(c.tagName):!1;if(!f&&r&&typeof d=="number"&&(f=!r(c,d,p)),f&&p&&typeof d=="number")return a&&c.children?p.children.splice(d,1,...c.children):p.children.splice(d,1),d}}}function hE(e){const n=e.indexOf(":"),t=e.indexOf("?"),r=e.indexOf("#"),i=e.indexOf("/");return n===-1||i!==-1&&n>i||t!==-1&&n>t||r!==-1&&n>r||uE.test(e.slice(0,n))?e:""}function gE({data:e,selectedDocId:n,onSelectDoc:t}){const r=N.useMemo(()=>[...e.capabilities.map(a=>({...a,type:"capability"})),...e.tasks.map(a=>({...a,type:"task"}))],[e]),i=r.find(a=>a.id===n)||r[0],o=(i==null?void 0:i.type)==="capability",s=N.useMemo(()=>i?o?e.tasks.filter(a=>i.linkedTasks.includes(a.id)):e.capabilities.filter(a=>i.linkedCapabilities.includes(a.id)):[],[i,e,o]);return i?w.jsxs("div",{className:"flex h-full bg-slate-900",children:[w.jsxs("div",{className:"w-64 border-r border-slate-800 bg-slate-950/50 flex flex-col h-full",children:[w.jsx("div",{className:"p-4 border-b border-slate-800",children:w.jsx("h3",{className:"font-semibold text-slate-300",children:"Document Directory"})}),w.jsxs("div",{className:"flex-1 overflow-y-auto p-2",children:[w.jsxs("div",{className:"mb-4",children:[w.jsx("h4",{className:"text-xs font-bold text-slate-500 uppercase tracking-wider px-2 mb-2 mt-2",children:"C-Series (Capabilities)"}),e.capabilities.map(a=>w.jsxs("button",{onClick:()=>t(a.id),className:`w-full text-left px-3 py-1.5 rounded text-sm mb-1 truncate transition-colors ${i.id===a.id?"bg-blue-500/20 text-blue-400":"text-slate-400 hover:bg-slate-800"}`,children:[w.jsx("span",{className:"font-mono text-xs mr-2 opacity-70",children:a.id}),a.title]},a.id))]}),w.jsxs("div",{children:[w.jsx("h4",{className:"text-xs font-bold text-slate-500 uppercase tracking-wider px-2 mb-2",children:"T-Series (Tasks)"}),e.tasks.map(a=>w.jsxs("button",{onClick:()=>t(a.id),className:`w-full text-left px-3 py-1.5 rounded text-sm mb-1 truncate transition-colors ${i.id===a.id?"bg-blue-500/20 text-blue-400":"text-slate-400 hover:bg-slate-800"}`,children:[w.jsx("span",{className:"font-mono text-xs mr-2 opacity-70",children:a.id}),a.title]},a.id))]})]})]}),w.jsx("div",{className:"flex-1 overflow-y-auto relative bg-slate-900",children:w.jsxs(qi.div,{initial:{opacity:0,y:10},animate:{opacity:1,y:0},transition:{duration:.2},className:"max-w-3xl mx-auto p-12",children:[w.jsxs("div",{className:"flex flex-wrap gap-3 mb-8 pb-6 border-b border-slate-800",children:[w.jsxs("div",{className:"flex items-center px-3 py-1 rounded-full bg-slate-800 text-xs font-medium text-slate-300 border border-slate-700",children:[w.jsx("span",{className:"font-mono text-blue-400 mr-2",children:i.id}),o?"Capability Core":"Engineering Task"]}),i.owner&&w.jsxs("div",{className:"flex items-center px-3 py-1 rounded-full bg-slate-800 text-xs font-medium text-slate-300 border border-slate-700",children:[w.jsx(TP,{className:"w-3 h-3 mr-1.5 text-slate-400"}),i.owner]}),i.compliance&&i.compliance.map(a=>w.jsxs("div",{className:"flex items-center px-3 py-1 rounded-full bg-slate-800 text-xs font-medium text-slate-300 border border-slate-700",children:[w.jsx(kP,{className:"w-3 h-3 mr-1.5 text-blue-400"}),a]},a)),i.status&&w.jsxs("div",{className:"flex items-center px-3 py-1 rounded-full bg-slate-800 text-xs font-medium text-slate-300 border border-slate-700",children:["Status: ",w.jsx("span",{className:i.status==="Implemented"?"text-blue-400 ml-1":"text-amber-400 ml-1",children:i.status})]})]}),w.jsx("div",{className:"prose prose-invert max-w-none",children:w.jsx(dE,{children:i.content})})]},i.id)}),w.jsxs("div",{className:"w-72 border-l border-slate-800 bg-slate-950/30 flex flex-col h-full",children:[w.jsx("div",{className:"p-4 border-b border-slate-800",children:w.jsxs("h3",{className:"font-semibold text-slate-300 flex items-center",children:[w.jsx(CP,{className:"w-4 h-4 mr-2 text-slate-500"}),"Contextual Links"]})}),w.jsxs("div",{className:"p-4 flex-1 overflow-y-auto",children:[w.jsx("p",{className:"text-xs text-slate-500 mb-4",children:o?"These engineering tasks (T-Series) fulfill this capability.":"This task implements the following high-level capabilities (C-Series)."}),w.jsxs("div",{className:"space-y-3",children:[s.map(a=>w.jsxs(qi.div,{whileHover:{scale:1.02},onClick:()=>t(a.id),className:"p-3 rounded-lg border cursor-pointer transition-colors bg-blue-950/30 border-blue-900/50 hover:bg-blue-900/40 hover:border-blue-700",children:[w.jsx("div",{className:"flex items-center justify-between mb-1",children:w.jsx("span",{className:"text-xs font-mono font-bold text-blue-400",children:a.id})}),w.jsx("h4",{className:"text-sm font-medium text-slate-200",children:a.title})]},a.id)),s.length===0&&w.jsx("div",{className:"text-sm text-slate-500 italic p-2",children:"No active links found."})]})]})]})]}):null}function jm({data:e,onOpenDoc:n,isExportMode:t=!1}){return w.jsxs("div",{className:t?"":"p-8 max-w-7xl mx-auto",children:[!t&&w.jsxs("div",{className:"mb-8",children:[w.jsx("h1",{className:"text-3xl font-bold text-white mb-2",children:"Traceability Matrix"}),w.jsx("p",{className:"text-slate-400",children:"Line-of-sight from Executive Strategy (C-Series) to Engineering Execution (T-Series)."})]}),w.jsx("div",{className:`overflow-x-auto rounded-lg border ${t?"border-slate-300":"border-slate-700 shadow-xl"}`,children:w.jsxs("table",{className:`w-full text-left text-sm ${t?"text-slate-700":"text-slate-300"}`,children:[w.jsx("thead",{className:`text-xs uppercase ${t?"bg-slate-100 text-slate-800":"bg-slate-800 text-slate-400"}`,children:w.jsxs("tr",{children:[w.jsx("th",{scope:"col",className:"px-6 py-4 border-b border-inherit",children:"Phase"}),w.jsx("th",{scope:"col",className:"px-6 py-4 border-b border-inherit",children:"Capability (C-Series)"}),w.jsx("th",{scope:"col",className:"px-6 py-4 border-b border-inherit",children:"Linked Tasks (T-Series)"}),w.jsx("th",{scope:"col",className:"px-6 py-4 border-b border-inherit",children:"Compliance Status"})]})}),w.jsx("tbody",{className:t?"divide-y divide-slate-200 bg-white":"divide-y divide-slate-800 bg-slate-900",children:e.capabilities.map(r=>{var s;const i=e.phases.find(a=>a.id===r.phaseId),o=e.tasks.filter(a=>r.linkedTasks.includes(a.id));return w.jsxs("tr",{className:t?"hover:bg-slate-50":"hover:bg-slate-800/50 transition-colors",children:[w.jsx("td",{className:"px-6 py-4 whitespace-nowrap",children:w.jsx("span",{className:`px-2 py-1 rounded text-xs font-medium ${t?"bg-slate-200 text-slate-800":"bg-slate-800 text-slate-300"}`,children:(i==null?void 0:i.title)||"Unknown"})}),w.jsxs("td",{className:"px-6 py-4",children:[w.jsxs("div",{className:`font-medium cursor-pointer ${t?"text-slate-900":"text-white hover:text-blue-400 transition-colors"}`,onClick:()=>!t&&n(r.id),children:[w.jsx("span",{className:"font-mono mr-2",children:r.id}),r.title]}),!t&&w.jsxs("div",{className:"text-xs text-slate-500 mt-1",children:["Owner: ",r.owner]})]}),w.jsx("td",{className:"px-6 py-4",children:o.length>0?w.jsx("ul",{className:"space-y-2",children:o.map(a=>w.jsxs("li",{className:`flex items-start text-sm cursor-pointer ${t?"":"hover:text-blue-400 transition-colors"}`,onClick:()=>!t&&n(a.id),children:[w.jsx("span",{className:"font-mono font-bold mr-2",children:a.id}),w.jsx("span",{children:a.title})]},a.id))}):w.jsx("span",{className:"text-slate-500 italic",children:"No tasks mapped"})}),w.jsx("td",{className:"px-6 py-4 whitespace-nowrap",children:(s=r.compliance)==null?void 0:s.map(a=>w.jsx("span",{className:`inline-block mr-2 px-2 py-1 rounded text-xs font-medium ${t?"bg-blue-100 text-blue-800":"bg-blue-500/10 text-blue-400 border border-blue-500/20"}`,children:a},a))})]},r.id)})})]})})]})}const ii={phases:[{id:"req",title:"Requirements",description:"Define security needs."},{id:"design",title:"Design",description:"Architect secure solutions."},{id:"dev",title:"Develop",description:"Implement secure code."},{id:"test",title:"Test",description:"Verify security controls."},{id:"deploy",title:"Deploy",description:"Secure the deployment."},{id:"monitor",title:"Monitor",description:"Continuous observation."}],capabilities:[{id:"CT100",title:"Initial and Temporary Password Expiration",priority:8,content:`# CT100 - Initial and Temporary Password Expiration

## Requirement Details

**Ref ID**: CT100  
**Priority**: 8  

## Description

Initial and Temporary Password Expiration.

## Implementation Details

- Set expiration time for initial passwords
- Enforce password change on first login
- Implement temporary password policies
- Automatic password expiration for temporary accounts

## Compliance Notes

- Configure password expiration policies
- Monitor password change compliance
- Implement secure password reset mechanisms
- Regular audit of password policies

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist
`,phaseId:"req",linkedTasks:["T9001000"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT101",title:"Private Key Protection",priority:4,content:`# CT101 - Private Key Protection

## Requirement Details

**Ref ID**: CT101  
**Priority**: 4  

## Description

Protect Private Key with Strong Password.

## Implementation Details

- Protect private keys with strong, complex passwords
- Implement secure key storage mechanisms
- Use hardware security modules where appropriate
- Implement proper key management practices

## Compliance Notes

- Regular audit of private key protection mechanisms
- Implement strong password policies for key protection
- Monitor for unauthorized key access attempts
- Ensure compliance with cryptographic standards

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,phaseId:"design",linkedTasks:["T62","T7","T76"],owner:"Security Engineering",compliance:["SOC 2"]},{id:"CT103",title:"Safe Server-Side Resource Forwards",priority:8,content:`# CT103 - Safe Server-Side Resource Forwards

## Requirement Details

**Ref ID**: CT103  
**Priority**: 8  

## Description

Avoid Unsafe Forwards to Server-Side Resources.

## Implementation Details

- Implement secure forwarding mechanisms
- Validate all forward destinations
- Use proper access controls for resource forwarding
- Avoid arbitrary forwarding to server-side resources

## Compliance Notes

- Regular testing of forwarding mechanisms
- Monitor for unsafe forwarding attempts
- Implement proper validation of forward targets
- Ensure forwarding cannot be exploited for unauthorized access

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls
`,phaseId:"deploy",linkedTasks:["T11","T1148","T31","T32","T42","T420","T599"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT145",title:"Externalized Application Authentication",priority:8,content:`# CT145 - Externalized Application Authentication

## Requirement Details

**Ref ID**: CT145  
**Priority**: 8  
**Category**: CLOUD: 3.6.4  

## Description

Externalize Application Authentication.

## Implementation Details

- Implement external authentication mechanisms
- Use centralized authentication services
- Separate authentication logic from application code
- Implement proper identity provider integration

## Compliance Notes

- Regular review of authentication configurations
- Monitor authentication attempts and failures
- Ensure authentication policies are properly enforced
- Maintain audit trails of authentication events

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Architecture & Design Controls


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,phaseId:"deploy",linkedTasks:["T63"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT146",title:"Externalized Application Authorization",priority:8,content:`# CT146 - Externalized Application Authorization

## Requirement Details

**Ref ID**: CT146  
**Priority**: 8  
**Category**: CLOUD: 3.6.4  

## Description

Externalize Application Authorization.

## Implementation Details

- Implement external authorization mechanisms
- Use centralized authorization services
- Separate authorization logic from application code
- Implement proper authorization policy management

## Compliance Notes

- Regular review of authorization configurations
- Monitor authorization decisions and access patterns
- Ensure authorization policies are properly enforced
- Maintain audit trails of authorization decisions

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Architecture & Design Controls


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,phaseId:"deploy",linkedTasks:["T1365"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT15",title:"Immutable Audit Logs",priority:8,content:`# CT15 - Immutable Audit Logs

## Requirement Details

**Ref ID**: CT15  
**Priority**: 8  
**Category**: Cloud, CLOUD: 3.4.1  

## Description

Ensure audit logs are immutable.

## Implementation Details

- Implement write-once, read-many audit logging
- Protect audit logs from modification or deletion
- Use tamper-evident logging mechanisms
- Store audit logs in secure, controlled environments

## Compliance Notes

- Regular integrity checks on audit logs
- Implement access controls for log management
- Monitor for unauthorized log access or modification
- Maintain backup of audit logs for forensic analysis

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,phaseId:"test",linkedTasks:["T349","T900151"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT16",title:"Secure Identity Propagation",priority:8,content:`# CT16 - Secure Identity Propagation

## Requirement Details

**Ref ID**: CT16  
**Priority**: 8  

## Description

Ensure that identity is securely propagated to avoid exposure of identity information.

## Implementation Details

- Implement secure identity propagation mechanisms
- Protect identity information during transmission
- Use encrypted channels for identity data
- Minimize identity information exposure

## Compliance Notes

- Regular security testing of identity propagation
- Implement proper access controls for identity data
- Monitor for identity information leakage
- Secure storage of identity credentials

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,phaseId:"test",linkedTasks:["T219","T900162"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT166",title:"Data In Motion - Full Stream",priority:10,content:`# CT166 - Data In Motion - Full Stream

## Requirement Details

**Ref ID**: CT166  
**Priority**: 10  

## Description

Data In Motion - Full Stream.

## Implementation Details

- Implement encryption for all data in transit
- Secure data transmission across full data streams
- Use appropriate encryption protocols for data in motion
- Ensure comprehensive data transmission security

## Compliance Notes

- Regular audit of data in motion encryption
- Monitor for unencrypted data transmission
- Implement proper data transmission security
- Ensure full stream encryption is effective

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls
`,phaseId:"deploy",linkedTasks:["T9001663"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT167",title:"Data In Motion - Restricted Data Elements",priority:10,content:`# CT167 - Data In Motion - Restricted Data Elements

## Requirement Details

**Ref ID**: CT167  
**Priority**: 10  

## Description

Data In Motion - Restricted Data Elements.

## Implementation Details

- Implement enhanced protection for restricted data elements
- Use strong encryption for sensitive data in transit
- Implement proper data classification for transmission
- Secure restricted data elements during transmission

## Compliance Notes

- Regular audit of restricted data element protection
- Monitor for unauthorized data transmission
- Implement proper data element security measures
- Ensure restricted data elements are properly protected

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls
`,phaseId:"design",linkedTasks:["T9001670"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT168",title:"Data at Rest",priority:10,content:`# CT168 - Data at Rest

## Requirement Details

**Ref ID**: CT168  
**Priority**: 10  

## Description

Data at Rest.

## Implementation Details

- Implement encryption for data at rest
- Secure storage of sensitive information
- Use appropriate encryption algorithms for stored data
- Implement proper access controls for data storage

## Compliance Notes

- Regular audit of data at rest encryption
- Monitor for unauthorized data access
- Implement proper data storage security
- Ensure data at rest is properly protected

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,phaseId:"deploy",linkedTasks:["T9001684"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT169",title:"Data Masking",priority:10,content:`# CT169 - Data Masking

## Requirement Details

**Ref ID**: CT169  
**Priority**: 10  

## Description

Data Masking.

## Implementation Details

- Implement data masking for sensitive information
- Use appropriate masking techniques for different data types
- Implement dynamic data masking where appropriate
- Ensure masked data remains functional for testing

## Compliance Notes

- Regular audit of data masking implementation
- Monitor for unauthorized data exposure
- Implement proper data masking policies
- Ensure data masking meets security requirements

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls
`,phaseId:"dev",linkedTasks:["T9001691"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT170",title:"Production Data in Non-Production Environments",priority:10,content:`# CT170 - Production Data in Non-Production Environments

## Requirement Details

**Ref ID**: CT170  
**Priority**: 10  

## Description

No Production data in non-production environments.

## Implementation Details

- Prevent production data from being used in non-production environments
- Implement data sanitization for development and testing
- Use synthetic or masked data for non-production environments
- Implement proper data segregation controls

## Compliance Notes

- Regular audit of non-production environment data
- Monitor for production data leakage to test environments
- Implement proper data governance policies
- Ensure production data isolation is effective

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls
`,phaseId:"test",linkedTasks:["T435"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT171",title:"Certificate Management",priority:10,content:`# CT171 - Certificate Management

## Requirement Details

**Ref ID**: CT171  
**Priority**: 10  

## Description

Certificate Management.

## Implementation Details

- Implement comprehensive certificate lifecycle management
- Use proper certificate issuance and renewal processes
- Implement certificate revocation and monitoring
- Secure certificate storage and access

## Compliance Notes

- Regular audit of certificate management processes
- Monitor for certificate expiration and vulnerabilities
- Implement proper certificate security practices
- Ensure certificate management meets enterprise standards

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,phaseId:"test",linkedTasks:["T9001712"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT172",title:"Cryptographic Algorithms Selection",priority:10,content:`# CT172 - Cryptographic Algorithms Selection

## Requirement Details

**Ref ID**: CT172  
**Priority**: 10  

## Description

Selection and Usage of Cryptographic Algorithms.

## Implementation Details

- Use approved cryptographic algorithms
- Implement proper cryptographic key management
- Follow cryptographic best practices and standards
- Regularly review and update cryptographic implementations

## Compliance Notes

- Regular audit of cryptographic algorithm usage
- Monitor for deprecated or weak cryptographic implementations
- Ensure compliance with cryptographic standards
- Implement proper cryptographic lifecycle management

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls
`,phaseId:"deploy",linkedTasks:["T60"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT173",title:"Data Storage and Backup",priority:10,content:`# CT173 - Data Storage and Backup

## Requirement Details

**Ref ID**: CT173  
**Priority**: 10  

## Description

Data Storage and Backup.

## Implementation Details

- Implement secure data storage practices
- Use appropriate encryption for data backups
- Implement regular backup procedures and testing
- Ensure backup data integrity and availability

## Compliance Notes

- Regular audit of data storage and backup processes
- Monitor for backup failures or corruption
- Implement proper backup security measures
- Ensure backup processes meet recovery requirements

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,phaseId:"deploy",linkedTasks:["T151","T9001735"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT174",title:"Application Logging",priority:10,content:`# CT174 - Application Logging

## Requirement Details

**Ref ID**: CT174  
**Priority**: 10  

## Description

Application Logging.

## Implementation Details

- Implement comprehensive application logging
- Capture relevant security events and transactions
- Use secure logging practices and storage
- Implement log analysis and monitoring capabilities

## Compliance Notes

- Regular review of application logging effectiveness
- Monitor for missing or incomplete log entries
- Implement proper log retention and protection
- Ensure logging meets compliance requirements

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,phaseId:"monitor",linkedTasks:["T46","T71","T9001746"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT175",title:"System Clock Synchronization",priority:10,content:`# CT175 - System Clock Synchronization

## Requirement Details

**Ref ID**: CT175  
**Priority**: 10  

## Description

System Clock Synchronization.

## Implementation Details

- Implement accurate system time synchronization
- Use reliable time sources for clock synchronization
- Monitor and maintain system clock accuracy
- Implement time synchronization across all systems

## Compliance Notes

- Regular monitoring of system clock accuracy
- Implement time synchronization monitoring and alerts
- Ensure all systems maintain synchronized time
- Monitor for time synchronization failures

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls
`,phaseId:"dev",linkedTasks:["T9001757"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT176",title:"Penetration Testing",priority:10,content:`# CT176 - Penetration Testing

## Requirement Details

**Ref ID**: CT176  
**Priority**: 10  

## Description

Penetration Testing.

## Implementation Details

- Conduct regular penetration testing assessments
- Use comprehensive testing methodologies
- Test all application components and interfaces
- Document and remediate identified vulnerabilities

## Compliance Notes

- Regular review of penetration testing results
- Monitor vulnerability remediation progress
- Implement proper penetration testing processes
- Ensure testing meets security assessment requirements

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls
`,phaseId:"dev",linkedTasks:["T9001768"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT177",title:"Vulnerability Remediation and Patching",priority:10,content:`# CT177 - Vulnerability Remediation and Patching

## Requirement Details

**Ref ID**: CT177  
**Priority**: 10  

## Description

Vulnerability Remediation and Patching.

## Implementation Details

- Implement comprehensive vulnerability management processes
- Establish patch management procedures and timelines
- Monitor for security vulnerabilities and updates
- Document vulnerability remediation activities

## Compliance Notes

- Regular audit of vulnerability remediation processes
- Monitor patch deployment and effectiveness
- Implement proper vulnerability tracking systems
- Ensure timely remediation of identified vulnerabilities

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls
`,phaseId:"dev",linkedTasks:["T9001779"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT178",title:"Account Provisioning",priority:10,content:`# CT178 - Account Provisioning

## Requirement Details

**Ref ID**: CT178  
**Priority**: 10  

## Description

Account Provisioning.

## Implementation Details

- Implement secure account provisioning processes
- Use proper approval workflows for account creation
- Implement principle of least privilege for new accounts
- Document and track account provisioning activities

## Compliance Notes

- Regular audit of account provisioning processes
- Monitor for unauthorized account creation
- Implement proper account lifecycle management
- Ensure provisioning meets security policies

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls
`,phaseId:"dev",linkedTasks:["T9001783"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT179",title:"Account De-Provisioning",priority:10,content:`# CT179 - Account De-Provisioning

## Requirement Details

**Ref ID**: CT179  
**Priority**: 10  

## Description

Account De-Provisioning.

## Implementation Details

- Implement secure account de-provisioning processes
- Use proper approval workflows for account termination
- Ensure complete removal of access rights
- Document and track account de-provisioning activities

## Compliance Notes

- Regular audit of account de-provisioning processes
- Monitor for orphaned or inactive accounts
- Implement proper account termination procedures
- Ensure timely de-provisioning of terminated accounts

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls
`,phaseId:"design",linkedTasks:["T90017910"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT180",title:"Access Controls - Certification",priority:10,content:`# CT180 - Access Controls - Certification

## Requirement Details

**Ref ID**: CT180  
**Priority**: 10  

## Description

Access Controls - Certification.

## Implementation Details

- Implement access control certification processes
- Regular review and certification of access rights
- Document access control decisions and approvals
- Implement proper access control governance

## Compliance Notes

- Regular audit of access control certification processes
- Monitor for unauthorized access rights
- Implement proper access review procedures
- Ensure access controls meet certification requirements

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls
`,phaseId:"test",linkedTasks:["T90018011"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT181",title:"Access Controls - Authentication/Authorization",priority:10,content:`# CT181 - Access Controls - Authentication/Authorization

## Requirement Details

**Ref ID**: CT181  
**Priority**: 10  

## Description

Access Controls - Authentication/Authorization.

## Implementation Details

- Implement robust authentication mechanisms
- Use proper authorization controls and processes
- Implement multi-factor authentication where appropriate
- Ensure proper separation of authentication and authorization

## Compliance Notes

- Regular audit of authentication and authorization controls
- Monitor for authentication and authorization bypasses
- Implement proper access control testing
- Ensure controls meet security standards

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls
`,phaseId:"monitor",linkedTasks:["T9001814"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT182",title:"Logon Banner",priority:10,content:`# CT182 - Logon Banner

## Requirement Details

**Ref ID**: CT182  
**Priority**: 10  

## Description

Logon Banner.

## Implementation Details

- Implement appropriate logon banners for all systems
- Display required legal and security notices
- Use consistent logon banner messaging
- Ensure banners meet legal and compliance requirements

## Compliance Notes

- Regular review of logon banner content and placement
- Monitor for missing or inadequate logon banners
- Implement proper banner management processes
- Ensure banners meet organizational policies

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls
`,phaseId:"req",linkedTasks:["T44"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT183",title:"Session Idle Timeout",priority:10,content:`# CT183 - Session Idle Timeout

## Requirement Details

**Ref ID**: CT183  
**Priority**: 10  

## Description

Session Idle Timeout.

## Implementation Details

- Implement appropriate session idle timeout mechanisms
- Configure timeout periods based on risk assessment
- Provide user warnings before session expiration
- Implement secure session termination on timeout

## Compliance Notes

- Regular testing of session timeout mechanisms
- Monitor for session timeout bypass attempts
- Implement proper timeout configuration management
- Ensure timeout settings meet security requirements

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,phaseId:"monitor",linkedTasks:["T10","T1144","T135","T16","T164","T17","T184","T20","T214","T24","T27","T29","T335","T36","T37","T418","T419","T6","T64","T66"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT184",title:"Restricted Production Access",priority:10,content:`# CT184 - Restricted Production Access

## Requirement Details

**Ref ID**: CT184  
**Priority**: 10  

## Description

Restricted Production Access.

## Implementation Details

- Implement strict access controls for production environments
- Use principle of least privilege for production access
- Implement proper approval workflows for production access
- Monitor and audit all production access activities

## Compliance Notes

- Regular audit of production access rights
- Monitor for unauthorized production access attempts
- Implement proper access request and approval processes
- Ensure production access meets security policies

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls
`,phaseId:"design",linkedTasks:["T14"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT185",title:"Inventory Management",priority:10,content:`# CT185 - Inventory Management

## Requirement Details

**Ref ID**: CT185  
**Priority**: 10  

## Description

Inventory Management.

## Implementation Details

- Implement comprehensive system and application inventory
- Maintain accurate records of all assets and components
- Regularly update inventory information
- Implement proper asset lifecycle management

## Compliance Notes

- Regular audit of inventory accuracy and completeness
- Monitor for unauthorized or unmanaged assets
- Implement proper inventory management processes
- Ensure inventory meets compliance requirements

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls
`,phaseId:"dev",linkedTasks:["T9001855"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT186",title:"Configuration Management",priority:10,content:`# CT186 - Configuration Management

## Requirement Details

**Ref ID**: CT186  
**Priority**: 10  

## Description

Configuration Management.

## Implementation Details

- Implement comprehensive configuration management processes
- Maintain baseline configurations for all systems
- Implement change control procedures
- Document and track all configuration changes

## Compliance Notes

- Regular audit of configuration management processes
- Monitor for unauthorized configuration changes
- Implement proper configuration testing and validation
- Ensure configurations meet security baselines

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,phaseId:"req",linkedTasks:["T156","T90018612"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT190",title:"Approved Software Usage",priority:10,content:`# CT190 - Approved Software Usage

## Requirement Details

**Ref ID**: CT190  
**Priority**: 10  
**Category**: Cloud, CLOUD: 3.1.6  

## Description

In scope applications must only employ approved software in accordance with Enterprise standards.

## Implementation Details

- All software components used in the application must be approved by the enterprise
- Software must comply with established enterprise standards and policies
- Regular audits should be conducted to ensure compliance
- Any new software introduction requires proper approval process

## Compliance Notes

- Maintain an up-to-date inventory of approved software
- Document approval processes and decisions
- Ensure third-party software meets security requirements
- Regular review and update of approved software list

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,phaseId:"deploy",linkedTasks:["T90019013"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT2",title:"Third-Party Software Risk Management",priority:6,content:`# CT2 - Third-Party Software Risk Management

## Requirement Details

**Ref ID**: CT2  
**Priority**: 6  

## Description

Create a plan for monitoring and managing risks associated with the use of third-party software.

## Implementation Details

- Develop comprehensive third-party software risk assessment process
- Implement regular security assessments of third-party components
- Create vendor risk management procedures
- Establish third-party software approval workflows

## Compliance Notes

- Maintain inventory of all third-party software components
- Regular monitoring for third-party vulnerabilities
- Document risk mitigation strategies
- Implement automated scanning for third-party risks

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist
`,phaseId:"req",linkedTasks:["T900214"],owner:"Security Engineering",compliance:["SOC 2"]},{id:"CT20",title:"Server-to-Server Authentication Design",priority:8,content:`# CT20 - Server-to-Server Authentication Design

## Requirement Details

**Ref ID**: CT20  
**Priority**: 8  

## Description

Design server-to-server authentication.

## Implementation Details

- Design secure server-to-server authentication mechanisms
- Implement mutual authentication between servers
- Use appropriate authentication protocols and standards
- Design secure credential management for server communications

## Compliance Notes

- Regular review of server-to-server authentication designs
- Monitor authentication between server components
- Ensure proper implementation of authentication standards
- Maintain audit trails of server-to-server authentication

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Architecture & Design Controls
`,phaseId:"deploy",linkedTasks:["T900206"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT208",title:"Software Composition Analysis",priority:10,content:`# CT208 - Software Composition Analysis

## Requirement Details

**Ref ID**: CT208  
**Priority**: 10  
**Category**: EASP PRACTICE: SCA  

## Description

Perform Software Composition Analysis Process (SCA) to identify and remediate.

## Implementation Details

- Implement automated SCA scanning processes
- Regular scanning of third-party components for vulnerabilities
- Establish remediation processes for identified issues
- Integrate SCA into development lifecycle

## Compliance Notes

- Regular monitoring of SCA scan results
- Maintain inventory of third-party components
- Implement vulnerability management processes
- Ensure timely remediation of identified vulnerabilities

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls
`,phaseId:"deploy",linkedTasks:["T90020815"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT209",title:"SCA Validation",priority:10,content:`# CT209 - SCA Validation

## Requirement Details

**Ref ID**: CT209  
**Priority**: 10  

## Description

Validate that SCA was performed and defects resolved according to the EASP.

## Implementation Details

- Validate Software Composition Analysis (SCA) completion
- Verify SCA defects were properly resolved
- Ensure SCA process follows EASP standards
- Document SCA validation results

## Compliance Notes

- Regular review of SCA validation processes
- Monitor SCA defect resolution compliance
- Implement proper SCA validation documentation
- Ensure SCA validation meets enterprise standards

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Final Review Controls
`,phaseId:"monitor",linkedTasks:["T90020916"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT21",title:"Data and Control Instruction Separation",priority:10,content:`# CT21 - Data and Control Instruction Separation

## Requirement Details

**Ref ID**: CT21  
**Priority**: 10  

## Description

Separate data and control instructions.

## Implementation Details

- Ensure clear separation between data and control logic
- Prevent injection attacks through proper separation
- Implement secure coding practices
- Use parameterized queries and prepared statements

## Compliance Notes

- Regular code reviews to ensure proper separation
- Static analysis to identify potential mixing issues
- Developer training on secure coding practices
- Automated testing for injection vulnerabilities

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist
`,phaseId:"test",linkedTasks:["T9002117"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT24",title:"Logout Mechanism",priority:8,content:`# CT24 - Logout Mechanism

## Requirement Details

**Ref ID**: CT24  
**Priority**: 8  

## Description

Include a logout mechanism to accompany an authentication mechanism.

## Implementation Details

- Implement accessible logout functionality
- Ensure logout is available from all authenticated pages
- Implement proper session termination on logout
- Provide clear logout indicators to users

## Compliance Notes

- Regular testing of logout functionality
- Monitor for incomplete logout processes
- Implement proper session cleanup on logout
- Ensure logout is consistently available

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls
`,phaseId:"test",linkedTasks:["T9002418"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT26",title:"Symmetric Key Usage",priority:4,content:`# CT26 - Symmetric Key Usage

## Requirement Details

**Ref ID**: CT26  
**Priority**: 4  

## Description

Symmetric key usage.

## Implementation Details

- Implement proper symmetric key management
- Use approved symmetric encryption algorithms
- Implement secure key generation and distribution
- Follow key lifecycle management best practices

## Compliance Notes

- Regular audit of symmetric key usage
- Implement proper key rotation procedures
- Monitor for key-related security incidents
- Ensure compliance with cryptographic standards

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist
`,phaseId:"monitor",linkedTasks:["T900267"],owner:"Security Engineering",compliance:["SOC 2"]},{id:"CT31",title:"Persisted Data Protection",priority:4,content:`# CT31 - Persisted Data Protection

## Requirement Details

**Ref ID**: CT31  
**Priority**: 4  

## Description

Verify persisted data is protected.

## Implementation Details

- Implement encryption for sensitive persisted data
- Use secure storage mechanisms for data at rest
- Implement proper access controls on stored data
- Ensure data integrity protection mechanisms

## Compliance Notes

- Regular audit of persisted data protection measures
- Monitor for unauthorized data access
- Implement data classification and handling procedures
- Ensure compliance with data protection regulations

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,phaseId:"design",linkedTasks:["T900318"],owner:"Security Engineering",compliance:["SOC 2"]},{id:"CT46",title:"Secure Session Data Transmission",priority:8,content:`# CT46 - Secure Session Data Transmission

## Requirement Details

**Ref ID**: CT46  
**Priority**: 8  
**Category**: Cloud, CLOUD: 3.1.9  

## Description

The system will transmit web-based session data using at least 128-bit SSL.

## Implementation Details

- Implement SSL/TLS encryption for all session data
- Use minimum 128-bit encryption strength
- Ensure all web-based communications are encrypted
- Configure secure session handling

## Compliance Notes

- Regular SSL/TLS certificate management
- Monitor encryption strength compliance
- Implement secure session cookie handling
- Regular security assessments of encryption implementation

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,phaseId:"req",linkedTasks:["T1092","T22","T23","T557","T9004619"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT50",title:"Configurable Password Policies",priority:6,content:`# CT50 - Configurable Password Policies

## Requirement Details

**Ref ID**: CT50  
**Priority**: 6  

## Description

Configurable password policies.

## Implementation Details

- Implement configurable password policy settings
- Allow customization of password requirements
- Implement flexible password policy management
- Support different password policies for different user types

## Compliance Notes

- Regular review of password policy configurations
- Monitor password policy effectiveness
- Implement proper password policy enforcement
- Ensure password policies meet security requirements

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,phaseId:"monitor",linkedTasks:["T378","T69"],owner:"Security Engineering",compliance:["SOC 2"]},{id:"CT52",title:"Minimum Password Standards",priority:8,content:`# CT52 - Minimum Password Standards

## Requirement Details

**Ref ID**: CT52  
**Priority**: 8  

## Description

Minimum password standards.

## Implementation Details

- Implement strong password complexity requirements
- Set minimum password length and composition rules
- Implement password history and reuse prevention
- Use password strength validation mechanisms

## Compliance Notes

- Regular review of password policy compliance
- Monitor for weak password usage
- Implement password policy enforcement mechanisms
- Ensure compliance with password security standards

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls
`,phaseId:"test",linkedTasks:["T900529"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT53",title:"Authentication Error Handling",priority:4,content:`# CT53 - Authentication Error Handling

## Requirement Details

**Ref ID**: CT53  
**Priority**: 4  

## Description

Consistent error handling for all authentication failures.

## Implementation Details

- Implement consistent authentication error messages
- Use generic error responses for authentication failures
- Avoid revealing sensitive information in error messages
- Implement proper logging of authentication attempts

## Compliance Notes

- Regular testing of authentication error handling
- Monitor for authentication-related attacks
- Implement consistent error handling across all authentication points
- Ensure error messages don't aid attackers

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls
`,phaseId:"deploy",linkedTasks:["T159","T517","T8"],owner:"Security Engineering",compliance:["SOC 2"]},{id:"CT58",title:"Session Destruction on Logout",priority:8,content:`# CT58 - Session Destruction on Logout

## Requirement Details

**Ref ID**: CT58  
**Priority**: 8  

## Description

Destroy sessions on logout.

## Implementation Details

- Implement proper session destruction mechanisms
- Clear all session data on logout
- Invalidate session tokens and cookies
- Ensure complete session cleanup

## Compliance Notes

- Regular testing of session destruction
- Monitor for incomplete session cleanup
- Implement proper session invalidation
- Ensure no session data remains after logout

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls
`,phaseId:"test",linkedTasks:["T9005810"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT7",title:"External User Authentication Design",priority:8,content:`# CT7 - External User Authentication Design

## Requirement Details

**Ref ID**: CT7  
**Priority**: 8  

## Description

Design a solution to authenticate external users.

## Implementation Details

- Design secure external user authentication mechanisms
- Implement appropriate identity provider integration
- Design proper user lifecycle management
- Implement secure authentication protocols for external users

## Compliance Notes

- Regular review of external user authentication designs
- Monitor external user authentication attempts
- Ensure compliance with external authentication standards
- Maintain audit trails of external user authentication

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Architecture & Design Controls
`,phaseId:"dev",linkedTasks:["T900711"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT74",title:"Security Requirements Documentation",priority:10,content:`# CT74 - Security Requirements Documentation

## Requirement Details

**Ref ID**: CT74  
**Priority**: 10  
**Category**: Cloud, EASP, PRACTICE: Security Requirements  

## Description

Identify, document, and approve security requirements.

## Implementation Details

- Conduct thorough security requirements analysis
- Document all identified security requirements
- Establish approval process for security requirements
- Ensure traceability from requirements to implementation

## Compliance Notes

- Maintain comprehensive security requirements documentation
- Regular review and updates of security requirements
- Stakeholder approval for all security requirements
- Integration with development lifecycle

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,phaseId:"deploy",linkedTasks:["T9007420"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT76",title:"Static Analysis Security Testing",priority:10,content:`# CT76 - Static Analysis Security Testing

## Requirement Details

**Ref ID**: CT76  
**Priority**: 10  
**Category**: EASP PRACTICE: SAST  

## Description

Perform static analysis security testing (SAST) to identify and remediate defects.

## Implementation Details

- Implement automated SAST scanning processes
- Regular scanning of code for security vulnerabilities
- Establish remediation processes for identified defects
- Integrate SAST into development lifecycle

## Compliance Notes

- Regular monitoring of SAST scan results
- Maintain documentation of security findings
- Implement tracking of security defect remediation
- Ensure consistent application of SAST processes

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls
`,phaseId:"deploy",linkedTasks:["T9007621"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT78",title:"Threat Modeling",priority:10,content:`# CT78 - Threat Modeling

## Requirement Details

**Ref ID**: CT78  
**Priority**: 10  
**Category**: EASP PRACTICE: Threat Modeling  

## Description

Perform threat modeling.

## Implementation Details

- Conduct comprehensive threat modeling activities
- Identify potential security threats and vulnerabilities
- Document threat models and mitigation strategies
- Regularly update threat models based on changes

## Compliance Notes

- Regular threat modeling reviews
- Maintain documented threat models
- Implement threat mitigation strategies
- Ensure threat modeling covers all application components

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Architecture & Design Controls
`,phaseId:"monitor",linkedTasks:["T9007822"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT80",title:"Security Design Solutions",priority:10,content:`# CT80 - Security Design Solutions

## Requirement Details

**Ref ID**: CT80  
**Priority**: 10  
**Category**: EASP PRACTICE: Security Design  

## Description

Identify, document, and approve security-related design solutions.

## Implementation Details

- Conduct security design reviews
- Document security design decisions
- Implement approval process for security designs
- Ensure security considerations in architectural decisions

## Compliance Notes

- Regular review of security design documentation
- Maintain traceability from security requirements to design
- Implement security design review processes
- Ensure compliance with security design standards

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Architecture & Design Controls
`,phaseId:"monitor",linkedTasks:["T9008023"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT84",title:"Security Peer Review",priority:10,content:`# CT84 - Security Peer Review

## Requirement Details

**Ref ID**: CT84  
**Priority**: 10  
**Category**: EASP PRACTICE: Security Peer Review  

## Description

Perform security peer review.

## Implementation Details

- Implement comprehensive security peer review processes
- Establish security review checklists and guidelines
- Train development team on secure code review
- Integrate security reviews into development workflow

## Compliance Notes

- Regular monitoring of security peer review coverage
- Maintain documentation of security review findings
- Implement tracking of security issue remediation
- Ensure consistent application of security review standards

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls
`,phaseId:"deploy",linkedTasks:["T9008424"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT88",title:"Indirect Object Reference Maps",priority:8,content:`# CT88 - Indirect Object Reference Maps

## Requirement Details

**Ref ID**: CT88  
**Priority**: 8  

## Description

Ensure indirect object reference maps if accessing files.

## Implementation Details

- Implement indirect object reference mechanisms
- Use mapped references instead of direct file paths
- Implement proper access controls for file access
- Validate all file access requests

## Compliance Notes

- Regular testing of file access mechanisms
- Monitor for unauthorized file access attempts
- Implement proper file access logging
- Ensure indirect references cannot be bypassed

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls
`,phaseId:"req",linkedTasks:["T162"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT93",title:"Windows Service Account Authentication",priority:8,content:`# CT93 - Windows Service Account Authentication

## Requirement Details

**Ref ID**: CT93  
**Priority**: 8  

## Description

Select a Design Solution to Authenticate and Authorize a windows service account.

## Implementation Details

- Implement secure Windows service account authentication
- Design proper authorization mechanisms for service accounts
- Use appropriate Windows security features
- Implement service account lifecycle management

## Compliance Notes

- Regular review of Windows service account configurations
- Monitor service account authentication and authorization
- Ensure proper security group memberships
- Maintain audit trails of service account activities

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Architecture & Design Controls


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,phaseId:"test",linkedTasks:["T19","T340","T9009325"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]},{id:"CT94",title:"Sensitive Data Encryption Design",priority:4,content:`# CT94 - Sensitive Data Encryption Design

## Requirement Details

**Ref ID**: CT94  
**Priority**: 4  

## Description

Select a Design Solution for Encryption of Sensitive Data.

## Implementation Details

- Design comprehensive data encryption solutions
- Select appropriate encryption algorithms and key management
- Design encryption for data at rest and in transit
- Implement proper key lifecycle management

## Compliance Notes

- Regular review of encryption design implementations
- Monitor encryption key management processes
- Ensure compliance with encryption standards
- Maintain audit trails of encryption operations

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Architecture & Design Controls
`,phaseId:"test",linkedTasks:["T9009426"],owner:"Security Engineering",compliance:["SOC 2"]},{id:"CT97",title:"Service Account Password Protection",priority:8,content:`# CT97 - Service Account Password Protection

## Requirement Details

**Ref ID**: CT97  
**Priority**: 8  

## Description

Select a Design Solution for Protecting Service Account Passwords and Restricting Access.

## Implementation Details

- Implement secure service account password management
- Use encrypted storage for service account credentials
- Implement proper access controls for service accounts
- Use secure credential management solutions

## Compliance Notes

- Regular audit of service account password protection
- Monitor service account access and usage
- Implement proper credential rotation procedures
- Ensure compliance with service account security policies

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Architecture & Design Controls


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,phaseId:"design",linkedTasks:["T61"],owner:"Security Engineering",compliance:["ISO 27001","SOC 2"]}],tasks:[{id:"T10",title:"Server-to-Server Authentication",priority:8,content:`# T10 - Server-to-Server Authentication

## Requirement Details

**Ref ID**: T10  
**Priority**: 8  

## Description

Use server-to-server authentication.

## Implementation Details

- Implement secure authentication mechanisms between servers
- Use mutual authentication for server communications
- Employ secure credential management
- Implement certificate-based authentication where appropriate

## Compliance Notes

- Regular rotation of server authentication credentials
- Monitor server-to-server authentication attempts
- Implement proper access controls for server communications
- Regular security testing of authentication mechanisms

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist


---

### Developer Guide: Access Control

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
def delete_user(user_id):
    # Missing authorization check to verify if current user is an admin
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from fastapi import Depends, HTTPException

def delete_user(user_id, current_user = Depends(get_current_user)):
    # Enforce role-based access control
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    // Missing annotation or manual check for role
    userService.delete(userId);
    return "Deleted";
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.access.prepost.PreAuthorize;

// Secure endpoint using method-level security
@PreAuthorize("hasRole('ADMIN')")
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    userService.delete(userId);
    return "Deleted";
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT183"]},{id:"T1092",title:"Sensitive Information in Cookies",priority:6,content:`# T1092 - Sensitive Information in Cookies

## Requirement Details

**Ref ID**: T1092  
**Priority**: 6  

## Description

Do not store sensitive cleartext information in cookies.

## Implementation Details

- Avoid storing sensitive data in cookies
- Encrypt any sensitive information that must be stored in cookies
- Use secure session management alternatives
- Implement proper cookie security practices

## Compliance Notes

- Regular audit of cookie contents for sensitive data
- Implement cookie security scanning
- Use secure alternatives to cookie-based storage
- Monitor for cookie-based security vulnerabilities

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Session Management

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
@app.route('/logout')
def logout():
    # Session remains active on server, only removed from client memory
    return redirect('/login')
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from flask import session

@app.route('/logout')
def logout():
    # Fully invalidate and destroy the session object
    session.clear()
    return redirect('/login')
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
public void logout(HttpServletRequest request) {
    // Fails to invalidate the underlying session
    request.removeAttribute("userSession");
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
public void logout(HttpServletRequest request) {
    HttpSession session = request.getSession(false);
    if (session != null) {
        // Properly invalidates session and unbinds objects
        session.invalidate();
    }
}
\`\`\``,status:"In Progress",linkedCapabilities:["CT46"]},{id:"T11",title:"External Redirect Control",priority:8,content:`# T11 - External Redirect Control

## Requirement Details

**Ref ID**: T11  
**Priority**: 8  

## Description

Disallow external redirects to unverified destinations.

## Implementation Details

- Implement strict redirect validation mechanisms
- Use allow-listing for permitted redirect destinations
- Validate all redirect URLs before execution
- Avoid user-controlled redirect destinations

## Compliance Notes

- Regular testing of redirect functionality
- Monitor for malicious redirect attempts
- Implement proper input validation for redirects
- Ensure redirect validation cannot be bypassed

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls
`,status:"Implemented",linkedCapabilities:["CT103"]},{id:"T1144",title:"Server-Side Template Injection Prevention",priority:10,content:`# T1144 - Server-Side Template Injection Prevention

## Requirement Details

**Ref ID**: T1144  
**Priority**: 10  

## Description

Prevent Server-Side Template Injection (SSTI).

## Implementation Details

- Implement secure template rendering practices
- Validate all template inputs and parameters
- Use sandboxed template engines where possible
- Avoid user input in template contexts

## Compliance Notes

- Regular testing for SSTI vulnerabilities
- Monitor template rendering for injection attempts
- Implement proper input sanitization for templates
- Ensure template engine security configurations

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT183"]},{id:"T1148",title:"JSON File Validation",priority:4,content:`# T1148 - JSON File Validation

## Requirement Details

**Ref ID**: T1148  
**Priority**: 4  

## Description

Validate JSON files.

## Implementation Details

- Implement comprehensive JSON input validation
- Validate JSON structure and content
- Use secure JSON parsing libraries
- Implement proper error handling for JSON processing

## Compliance Notes

- Regular testing of JSON validation mechanisms
- Monitor for JSON-based injection attacks
- Implement proper JSON schema validation
- Ensure JSON parsing cannot be exploited

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist
`,status:"In Progress",linkedCapabilities:["CT103"]},{id:"T135",title:"Unique User ID Assignment",priority:6,content:`# T135 - Unique User ID Assignment

## Requirement Details

**Ref ID**: T135  
**Priority**: 6  

## Description

Assign each person using the system a unique user ID.

## Implementation Details

- Implement unique user identification system
- Ensure no shared user accounts
- Assign individual credentials to each user
- Maintain mapping between users and their unique IDs

## Compliance Notes

- Regular audit of user account assignments
- Monitor for shared or duplicate user accounts
- Implement proper user provisioning processes
- Ensure unique user identification across systems

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist
`,status:"In Progress",linkedCapabilities:["CT183"]},{id:"T1365",title:"Server Side Request Forgery Mitigation",priority:10,content:`# T1365 - Server Side Request Forgery Mitigation

## Requirement Details

**Ref ID**: T1365  
**Priority**: 10  

## Description

Mitigate Server Side Request Forgery.

## Implementation Details

- Implement SSRF prevention mechanisms
- Validate and sanitize all URL inputs
- Implement allow-listing for permitted destinations
- Use secure HTTP client configurations

## Compliance Notes

- Regular testing for SSRF vulnerabilities
- Monitor for suspicious server-side request patterns
- Implement proper input validation for URL-based operations
- Ensure network segmentation and firewall rules

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT146"]},{id:"T14",title:"Principle of Least Privilege",priority:8,content:`# T14 - Principle of Least Privilege

## Requirement Details

**Ref ID**: T14  
**Priority**: 8  

## Description

Enforce the principle of least privilege.

## Implementation Details

- Grant minimum necessary permissions to users and processes
- Implement role-based access control (RBAC)
- Regular review and audit of access permissions
- Implement just-in-time access where appropriate

## Compliance Notes

- Conduct regular access rights reviews
- Implement access request and approval processes
- Monitor for privilege escalation attempts
- Maintain audit trails of access changes

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist
`,status:"Implemented",linkedCapabilities:["CT184"]},{id:"T151",title:"Cryptographically Secure Random Numbers",priority:4,content:`# T151 - Cryptographically Secure Random Numbers

## Requirement Details

**Ref ID**: T151  
**Priority**: 4  

## Description

Use cryptographically secure random numbers.

## Implementation Details

- Use cryptographically secure random number generators
- Implement proper random number generation for security purposes
- Avoid using predictable random number sources
- Use appropriate random number generation libraries

## Compliance Notes

- Regular testing of random number generation security
- Monitor for predictable random number vulnerabilities
- Ensure random number sources meet security requirements
- Implement proper random number generation practices

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist
`,status:"In Progress",linkedCapabilities:["CT173"]},{id:"T156",title:"Certificate Validation",priority:6,content:`# T156 - Certificate Validation

## Requirement Details

**Ref ID**: T156  
**Priority**: 6  

## Description

Validate certificate and its chain of trust properly.

## Implementation Details

- Implement proper certificate validation mechanisms
- Verify certificate chain of trust
- Check certificate validity and expiration
- Implement certificate revocation checking

## Compliance Notes

- Regular testing of certificate validation processes
- Monitor for certificate-related vulnerabilities
- Implement proper certificate management
- Ensure compliance with certificate standards

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist
`,status:"In Progress",linkedCapabilities:["CT186"]},{id:"T159",title:"Secure Error Handling",priority:4,content:`# T159 - Secure Error Handling

## Requirement Details

**Ref ID**: T159  
**Priority**: 4  

## Description

Follow best practices for secure error and exception handling.

## Implementation Details

- Implement secure error handling mechanisms
- Avoid exposing sensitive information in error messages
- Use generic error messages for external users
- Implement proper error logging and monitoring

## Compliance Notes

- Regular testing of error handling mechanisms
- Monitor for information disclosure in error messages
- Implement secure error handling best practices
- Ensure error messages don't aid attackers

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Developer Guide: Secure Logging & Monitoring

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
import logging

def process_payment(credit_card, user_id):
    # Logging sensitive PII/PCI data in plain text (OWASP A09: Security Logging and Monitoring Failures)
    logging.info(f"Processing card {credit_card} for user {user_id}")
\`\`\`

**Good Sample (Secure)**
\`\`\`python
import logging

def process_payment(credit_card, user_id):
    # Masking PAN data before logging
    masked_card = f"****-****-****-{credit_card[-4:]}"
    logging.info(f"Processing card {masked_card} for user {user_id}")
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
public void login(String username, String password) {
    // Logging credentials is a severe compliance violation
    logger.debug("User " + username + " attempted login with password " + password);
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
public void login(String username, String password) {
    // Log security events without exposing credentials
    logger.info("Authentication attempt for user: {}", username);
}
\`\`\``,status:"In Progress",linkedCapabilities:["CT53"]},{id:"T16",title:"Page Authorization",priority:8,content:`# T16 - Page Authorization

## Requirement Details

**Ref ID**: T16  
**Priority**: 8  

## Description

Authorize every non-public page.

## Implementation Details

- Implement authorization checks for all non-public pages
- Use proper access control mechanisms
- Implement role-based access control where appropriate
- Ensure authorization cannot be bypassed

## Compliance Notes

- Regular testing of page authorization mechanisms
- Monitor for unauthorized access attempts
- Implement proper authorization logging
- Ensure consistent authorization across all pages

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Developer Guide: Access Control

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
def delete_user(user_id):
    # Missing authorization check to verify if current user is an admin
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from fastapi import Depends, HTTPException

def delete_user(user_id, current_user = Depends(get_current_user)):
    # Enforce role-based access control
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    // Missing annotation or manual check for role
    userService.delete(userId);
    return "Deleted";
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.access.prepost.PreAuthorize;

// Secure endpoint using method-level security
@PreAuthorize("hasRole('ADMIN')")
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    userService.delete(userId);
    return "Deleted";
}
\`\`\`

---

### Developer Guide: Secure Logging & Monitoring

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
import logging

def process_payment(credit_card, user_id):
    # Logging sensitive PII/PCI data in plain text (OWASP A09: Security Logging and Monitoring Failures)
    logging.info(f"Processing card {credit_card} for user {user_id}")
\`\`\`

**Good Sample (Secure)**
\`\`\`python
import logging

def process_payment(credit_card, user_id):
    # Masking PAN data before logging
    masked_card = f"****-****-****-{credit_card[-4:]}"
    logging.info(f"Processing card {masked_card} for user {user_id}")
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
public void login(String username, String password) {
    // Logging credentials is a severe compliance violation
    logger.debug("User " + username + " attempted login with password " + password);
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
public void login(String username, String password) {
    // Log security events without exposing credentials
    logger.info("Authentication attempt for user: {}", username);
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT183"]},{id:"T162",title:"Pathname Validation",priority:6,content:`# T162 - Pathname Validation

## Requirement Details

**Ref ID**: T162  
**Priority**: 6  

## Description

Validate pathname before retrieving local resources.

## Implementation Details

- Implement proper pathname validation mechanisms
- Validate all file path inputs before processing
- Use allow-listing for permitted file paths
- Implement secure file access controls

## Compliance Notes

- Regular testing of pathname validation
- Monitor for path traversal attacks
- Implement proper input sanitization for file paths
- Ensure pathname validation cannot be bypassed

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls
`,status:"In Progress",linkedCapabilities:["CT88"]},{id:"T164",title:"Session Information Cleanup",priority:10,content:`# T164 - Session Information Cleanup

## Requirement Details

**Ref ID**: T164  
**Priority**: 10  
**Category**: Cloud, CLOUD: 3.1.9  

## Description

Clear session information from client upon logout.

## Implementation Details

- Implement proper session termination on logout
- Clear all session data from client-side storage
- Remove session cookies and tokens
- Invalidate server-side session data

## Compliance Notes

- Test session cleanup thoroughly
- Ensure no sensitive data remains after logout
- Implement automatic session timeout
- Regular security testing of session management

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Session Management

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
@app.route('/logout')
def logout():
    # Session remains active on server, only removed from client memory
    return redirect('/login')
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from flask import session

@app.route('/logout')
def logout():
    # Fully invalidate and destroy the session object
    session.clear()
    return redirect('/login')
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
public void logout(HttpServletRequest request) {
    // Fails to invalidate the underlying session
    request.removeAttribute("userSession");
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
public void logout(HttpServletRequest request) {
    HttpSession session = request.getSession(false);
    if (session != null) {
        // Properly invalidates session and unbinds objects
        session.invalidate();
    }
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT183"]},{id:"T17",title:"Client-Side Authorization Avoidance",priority:8,content:`# T17 - Client-Side Authorization Avoidance

## Requirement Details

**Ref ID**: T17  
**Priority**: 8  

## Description

Avoid Client-Side Authorization.

## Implementation Details

- Implement server-side authorization controls
- Avoid relying on client-side authorization mechanisms
- Use proper server-side access control validation
- Implement secure authorization checks on the server

## Compliance Notes

- Regular testing of server-side authorization
- Monitor for client-side authorization bypass attempts
- Implement proper server-side access control mechanisms
- Ensure authorization cannot be bypassed through client manipulation

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Developer Guide: Access Control

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
def delete_user(user_id):
    # Missing authorization check to verify if current user is an admin
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from fastapi import Depends, HTTPException

def delete_user(user_id, current_user = Depends(get_current_user)):
    # Enforce role-based access control
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    // Missing annotation or manual check for role
    userService.delete(userId);
    return "Deleted";
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.access.prepost.PreAuthorize;

// Secure endpoint using method-level security
@PreAuthorize("hasRole('ADMIN')")
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    userService.delete(userId);
    return "Deleted";
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT183"]},{id:"T184",title:"RESTful Service Authorization",priority:8,content:`# T184 - RESTful Service Authorization

## Requirement Details

**Ref ID**: T184  
**Priority**: 8  

## Description

Perform authorization checks on RESTful web services.

## Implementation Details

- Implement authorization checks for all REST endpoints
- Use proper authentication and authorization mechanisms
- Implement role-based access control for API access
- Secure RESTful service endpoints properly

## Compliance Notes

- Regular testing of REST service authorization
- Monitor for unauthorized API access attempts
- Implement proper API security best practices
- Ensure authorization cannot be bypassed

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Developer Guide: Access Control

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
def delete_user(user_id):
    # Missing authorization check to verify if current user is an admin
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from fastapi import Depends, HTTPException

def delete_user(user_id, current_user = Depends(get_current_user)):
    # Enforce role-based access control
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    // Missing annotation or manual check for role
    userService.delete(userId);
    return "Deleted";
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.access.prepost.PreAuthorize;

// Secure endpoint using method-level security
@PreAuthorize("hasRole('ADMIN')")
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    userService.delete(userId);
    return "Deleted";
}
\`\`\`

---

### Developer Guide: API Security (OWASP API10)

#### Python (FastAPI)
**Bad Sample (Vulnerable)**
\`\`\`python
@app.get("/api/user_data")
def get_data(user_id: int):
    # No rate limiting; vulnerable to DoS or brute-force (API4: Unrestricted Resource Consumption)
    return db.fetch(user_id)
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

@app.get("/api/user_data")
@limiter.limit("10/minute")
def get_data(request: Request, user_id: int):
    # Rate limited API endpoint enforcing quotas
    return db.fetch(user_id)
\`\`\`

#### Java (Spring Boot)
**Bad Sample (Vulnerable)**
\`\`\`java
@GetMapping("/api/resource")
public Object getResource() {
    // Exposes unrestricted API endpoint
    return service.getData();
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import io.github.resilience4j.ratelimiter.annotation.RateLimiter;

@GetMapping("/api/resource")
@RateLimiter(name = "backendA", fallbackMethod = "fallback")
public Object getResource() {
    // Enforces rate limiting circuit breaker
    return service.getData();
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT183"]},{id:"T19",title:"Database Access Restriction",priority:8,content:`# T19 - Database Access Restriction

## Requirement Details

**Ref ID**: T19  
**Priority**: 8  

## Description

Restrict Application's Access to Database.

## Implementation Details

- Implement principle of least privilege for database access
- Use dedicated database accounts with limited permissions
- Implement proper database connection security
- Restrict database operations to necessary functions only

## Compliance Notes

- Regular audit of database access permissions
- Monitor database access patterns and anomalies
- Implement proper database account management
- Ensure database access follows security best practices

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls
`,status:"Implemented",linkedCapabilities:["CT93"]},{id:"T20",title:"Session ID Invalidation",priority:8,content:`# T20 - Session ID Invalidation

## Requirement Details

**Ref ID**: T20  
**Priority**: 8  

## Description

Invalidate old session ID after authentication.

## Implementation Details

- Implement session ID regeneration after authentication
- Destroy old session IDs upon successful login
- Use secure session management practices
- Prevent session fixation attacks

## Compliance Notes

- Regular testing of session ID invalidation
- Monitor for session fixation attempts
- Implement proper session lifecycle management
- Ensure session IDs are properly invalidated

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Developer Guide: Session Management

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
@app.route('/logout')
def logout():
    # Session remains active on server, only removed from client memory
    return redirect('/login')
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from flask import session

@app.route('/logout')
def logout():
    # Fully invalidate and destroy the session object
    session.clear()
    return redirect('/login')
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
public void logout(HttpServletRequest request) {
    // Fails to invalidate the underlying session
    request.removeAttribute("userSession");
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
public void logout(HttpServletRequest request) {
    HttpSession session = request.getSession(false);
    if (session != null) {
        // Properly invalidates session and unbinds objects
        session.invalidate();
    }
}
\`\`\`

---

### Developer Guide: Access Control

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
def delete_user(user_id):
    # Missing authorization check to verify if current user is an admin
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from fastapi import Depends, HTTPException

def delete_user(user_id, current_user = Depends(get_current_user)):
    # Enforce role-based access control
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    // Missing annotation or manual check for role
    userService.delete(userId);
    return "Deleted";
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.access.prepost.PreAuthorize;

// Secure endpoint using method-level security
@PreAuthorize("hasRole('ADMIN')")
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    userService.delete(userId);
    return "Deleted";
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT183"]},{id:"T214",title:"Confidential File Protection",priority:4,content:`# T214 - Confidential File Protection

## Requirement Details

**Ref ID**: T214  
**Priority**: 4  

## Description

Protect confidential files on operating system or server.

## Implementation Details

- Implement proper file system permissions for confidential files
- Use encryption for sensitive file storage
- Implement access controls for confidential file access
- Monitor access to confidential files

## Compliance Notes

- Regular audit of confidential file permissions
- Monitor for unauthorized file access attempts
- Implement file integrity monitoring
- Ensure compliance with data protection requirements

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Access Control

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
def delete_user(user_id):
    # Missing authorization check to verify if current user is an admin
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from fastapi import Depends, HTTPException

def delete_user(user_id, current_user = Depends(get_current_user)):
    # Enforce role-based access control
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    // Missing annotation or manual check for role
    userService.delete(userId);
    return "Deleted";
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.access.prepost.PreAuthorize;

// Secure endpoint using method-level security
@PreAuthorize("hasRole('ADMIN')")
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    userService.delete(userId);
    return "Deleted";
}
\`\`\``,status:"In Progress",linkedCapabilities:["CT183"]},{id:"T219",title:"URL Parameter Data Protection",priority:8,content:`# T219 - URL Parameter Data Protection

## Requirement Details

**Ref ID**: T219  
**Priority**: 8  

## Description

Avoid transmitting confidential data through URL parameters.

## Implementation Details

- Avoid placing sensitive data in URL parameters
- Use secure methods for transmitting confidential information
- Implement proper data protection mechanisms
- Use POST requests or secure headers for sensitive data

## Compliance Notes

- Regular audit of URL parameter usage
- Monitor for sensitive data exposure in URLs
- Implement secure data transmission practices
- Ensure confidential data is properly protected

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls
`,status:"Implemented",linkedCapabilities:["CT16"]},{id:"T22",title:"Secure Session Cookies",priority:8,content:`# T22 - Secure Session Cookies

## Requirement Details

**Ref ID**: T22  
**Priority**: 8  

## Description

Set secure flags on session cookies.

## Implementation Details

- Set Secure flag on session cookies
- implement HttpOnly flag on session cookies
- Use SameSite attribute for session cookies
- Implement proper cookie security configurations

## Compliance Notes

- Regular testing of cookie security settings
- Monitor for cookie-based security vulnerabilities
- Implement proper cookie security best practices
- Ensure cookie security flags are properly set

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Session Management

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
@app.route('/logout')
def logout():
    # Session remains active on server, only removed from client memory
    return redirect('/login')
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from flask import session

@app.route('/logout')
def logout():
    # Fully invalidate and destroy the session object
    session.clear()
    return redirect('/login')
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
public void logout(HttpServletRequest request) {
    // Fails to invalidate the underlying session
    request.removeAttribute("userSession");
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
public void logout(HttpServletRequest request) {
    HttpSession session = request.getSession(false);
    if (session != null) {
        // Properly invalidates session and unbinds objects
        session.invalidate();
    }
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT46"]},{id:"T23",title:"HttpOnly Session Cookies",priority:8,content:`# T23 - HttpOnly Session Cookies

## Requirement Details

**Ref ID**: T23  
**Priority**: 8  
**Category**: Cloud, CLOUD: 3.1.9  

## Description

Set HttpOnly flag on session cookies.

## Implementation Details

- Set HttpOnly flag on all session cookies
- Prevent client-side script access to cookies
- Implement secure cookie configuration
- Use secure cookie handling practices

## Compliance Notes

- Regular testing of cookie security settings
- Verify HttpOnly flag is properly implemented
- Monitor for cookie-based attacks
- Implement additional cookie security measures

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Session Management

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
@app.route('/logout')
def logout():
    # Session remains active on server, only removed from client memory
    return redirect('/login')
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from flask import session

@app.route('/logout')
def logout():
    # Fully invalidate and destroy the session object
    session.clear()
    return redirect('/login')
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
public void logout(HttpServletRequest request) {
    // Fails to invalidate the underlying session
    request.removeAttribute("userSession");
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
public void logout(HttpServletRequest request) {
    HttpSession session = request.getSession(false);
    if (session != null) {
        // Properly invalidates session and unbinds objects
        session.invalidate();
    }
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT46"]},{id:"T24",title:"Idle Session Timeout",priority:8,content:`# T24 - Idle Session Timeout

## Requirement Details

**Ref ID**: T24  
**Priority**: 8  
**Category**: Cloud, CLOUD: 3.1.9, CLOUD: 3.6.6  

## Description

Enforce idle session timeout.

## Implementation Details

- Implement configurable idle session timeout
- Automatically terminate inactive sessions
- Provide user warnings before session expiration
- Implement secure session re-authentication

## Compliance Notes

- Configure appropriate timeout periods based on risk
- Monitor session timeout effectiveness
- Implement session timeout for all application types
- Regular testing of session timeout mechanisms

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Session Management

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
@app.route('/logout')
def logout():
    # Session remains active on server, only removed from client memory
    return redirect('/login')
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from flask import session

@app.route('/logout')
def logout():
    # Fully invalidate and destroy the session object
    session.clear()
    return redirect('/login')
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
public void logout(HttpServletRequest request) {
    // Fails to invalidate the underlying session
    request.removeAttribute("userSession");
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
public void logout(HttpServletRequest request) {
    HttpSession session = request.getSession(false);
    if (session != null) {
        // Properly invalidates session and unbinds objects
        session.invalidate();
    }
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT183"]},{id:"T27",title:"Session Rewriting Prevention",priority:6,content:`# T27 - Session Rewriting Prevention

## Requirement Details

**Ref ID**: T27  
**Priority**: 6  

## Description

Turn off session rewriting.

## Implementation Details

- Disable URL session rewriting mechanisms
- Use cookie-based session management
- Implement secure session handling practices
- Prevent session ID exposure in URLs

## Compliance Notes

- Verify session rewriting is disabled in application configuration
- Test for session ID leakage in URLs
- Implement proper session cookie security
- Monitor for session-related vulnerabilities

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Session Management

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
@app.route('/logout')
def logout():
    # Session remains active on server, only removed from client memory
    return redirect('/login')
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from flask import session

@app.route('/logout')
def logout():
    # Fully invalidate and destroy the session object
    session.clear()
    return redirect('/login')
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
public void logout(HttpServletRequest request) {
    // Fails to invalidate the underlying session
    request.removeAttribute("userSession");
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
public void logout(HttpServletRequest request) {
    HttpSession session = request.getSession(false);
    if (session != null) {
        // Properly invalidates session and unbinds objects
        session.invalidate();
    }
}
\`\`\``,status:"In Progress",linkedCapabilities:["CT183"]},{id:"T29",title:"CSRF Token Protection",priority:6,content:`# T29 - CSRF Token Protection

## Requirement Details

**Ref ID**: T29  
**Priority**: 6  

## Description

Use anti-Cross-Site Request Forgery (CSRF) tokens.

## Implementation Details

- Implement CSRF token generation and validation
- Use unique CSRF tokens for each user session
- Validate CSRF tokens on state-changing requests
- Implement proper token management and expiration

## Compliance Notes

- Regular testing of CSRF protection mechanisms
- Monitor for CSRF attack attempts
- Implement proper CSRF token validation
- Ensure CSRF protection cannot be bypassed

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Developer Guide: Session Management

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
@app.route('/logout')
def logout():
    # Session remains active on server, only removed from client memory
    return redirect('/login')
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from flask import session

@app.route('/logout')
def logout():
    # Fully invalidate and destroy the session object
    session.clear()
    return redirect('/login')
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
public void logout(HttpServletRequest request) {
    // Fails to invalidate the underlying session
    request.removeAttribute("userSession");
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
public void logout(HttpServletRequest request) {
    HttpSession session = request.getSession(false);
    if (session != null) {
        // Properly invalidates session and unbinds objects
        session.invalidate();
    }
}
\`\`\`

---

### Developer Guide: CSRF Prevention

#### Python (Django)
**Bad Sample (Vulnerable)**
\`\`\`python
from django.views.decorators.csrf import csrf_exempt

@csrf_exempt # Explicitly disabling CSRF protection on a state-changing operation
def update_profile(request):
    user.email = request.POST['email']
    user.save()
\`\`\`

**Good Sample (Secure)**
\`\`\`html
<!-- Enforcing CSRF Synchronizer Tokens in forms -->
<form method="post" action="/update_profile/">
    {% csrf_token %}
    <input type="email" name="email">
    <button type="submit">Update</button>
</form>
\`\`\`

#### Java (Spring Security)
**Bad Sample (Vulnerable)**
\`\`\`java
@EnableWebSecurity
public class SecurityConfig extends WebSecurityConfigurerAdapter {
    @Override
    protected void configure(HttpSecurity http) throws Exception {
        http.csrf().disable(); // Globally disabling CSRF protections
    }
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
@EnableWebSecurity
public class SecurityConfig extends WebSecurityConfigurerAdapter {
    @Override
    protected void configure(HttpSecurity http) throws Exception {
        // CSRF is enabled by default. Enforce Strict SameSite cookies for defense in depth.
        http.sessionManagement()
            .sessionCookieConfig().sameSite("Strict");
    }
}
\`\`\``,status:"In Progress",linkedCapabilities:["CT183"]},{id:"T31",title:"Input Validation",priority:4,content:`# T31 - Input Validation

## Requirement Details

**Ref ID**: T31  
**Priority**: 4  

## Description

Validate all forms of input.

## Implementation Details

- Implement comprehensive input validation mechanisms
- Validate all user inputs before processing
- Use whitelisting approaches for input validation
- Implement proper input sanitization mechanisms

## Compliance Notes

- Regular testing of input validation mechanisms
- Monitor for injection attacks and input-based vulnerabilities
- Implement input validation across all application entry points
- Ensure validation logic cannot be bypassed

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls
`,status:"In Progress",linkedCapabilities:["CT103"]},{id:"T32",title:"Server-Side Input Validation",priority:4,content:`# T32 - Server-Side Input Validation

## Requirement Details

**Ref ID**: T32  
**Priority**: 4  

## Description

Always perform input validation on a server.

## Implementation Details

- Implement comprehensive server-side input validation
- Validate all user inputs before processing
- Use whitelisting approaches for input validation
- Implement proper input sanitization mechanisms

## Compliance Notes

- Regular testing of input validation mechanisms
- Monitor for injection attacks and input-based vulnerabilities
- Implement input validation across all application entry points
- Ensure validation logic cannot be bypassed

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist
`,status:"In Progress",linkedCapabilities:["CT103"]},{id:"T335",title:"NoSQL Input Sanitization",priority:10,content:`# T335 - NoSQL Input Sanitization

## Requirement Details

**Ref ID**: T335  
**Priority**: 10  

## Description

Sanitize user input before passing to NoSQL operators.

## Implementation Details

- Implement comprehensive input sanitization for NoSQL operations
- Validate all user input used in NoSQL queries
- Use parameterized queries for NoSQL databases
- Implement proper escaping mechanisms for NoSQL operators

## Compliance Notes

- Regular testing of NoSQL input sanitization
- Monitor for NoSQL injection attacks
- Implement comprehensive input validation for NoSQL operations
- Ensure sanitization logic cannot be bypassed

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Developer Guide: Database Access

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
# Vulnerable to SQL Injection via string interpolation
cursor.execute(f"SELECT * FROM users WHERE username = '{username}'")
\`\`\`

**Good Sample (Secure)**
\`\`\`python
# Secure using parameterized queries
cursor.execute("SELECT * FROM users WHERE username = %s", (username,))
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
// Vulnerable to SQL Injection via concatenation
String query = "SELECT * FROM users WHERE username = '" + username + "'";
Statement stmt = connection.createStatement();
ResultSet rs = stmt.executeQuery(query);
\`\`\`

**Good Sample (Secure)**
\`\`\`java
// Secure using PreparedStatement
String query = "SELECT * FROM users WHERE username = ?";
PreparedStatement pstmt = connection.prepareStatement(query);
pstmt.setString(1, username);
ResultSet rs = pstmt.executeQuery();
\`\`\`

---

### Developer Guide: API Security (OWASP API10)

#### Python (FastAPI)
**Bad Sample (Vulnerable)**
\`\`\`python
@app.get("/api/user_data")
def get_data(user_id: int):
    # No rate limiting; vulnerable to DoS or brute-force (API4: Unrestricted Resource Consumption)
    return db.fetch(user_id)
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

@app.get("/api/user_data")
@limiter.limit("10/minute")
def get_data(request: Request, user_id: int):
    # Rate limited API endpoint enforcing quotas
    return db.fetch(user_id)
\`\`\`

#### Java (Spring Boot)
**Bad Sample (Vulnerable)**
\`\`\`java
@GetMapping("/api/resource")
public Object getResource() {
    // Exposes unrestricted API endpoint
    return service.getData();
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import io.github.resilience4j.ratelimiter.annotation.RateLimiter;

@GetMapping("/api/resource")
@RateLimiter(name = "backendA", fallbackMethod = "fallback")
public Object getResource() {
    // Enforces rate limiting circuit breaker
    return service.getData();
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT183"]},{id:"T340",title:"Account and Identity Management System",priority:8,content:`# T340 - Account and Identity Management System

## Requirement Details

**Ref ID**: T340  
**Priority**: 8  

## Description

Provide an account and identity management system.

## Implementation Details

- Implement comprehensive account management system
- Provide identity lifecycle management
- Integrate with enterprise identity solutions
- Support single sign-on capabilities where appropriate

## Compliance Notes

- Regular review of account management processes
- Implement proper identity verification procedures
- Monitor account creation, modification, and deletion
- Ensure compliance with identity management standards

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist
`,status:"Implemented",linkedCapabilities:["CT93"]},{id:"T349",title:"Audit Information Protection",priority:8,content:`# T349 - Audit Information Protection

## Requirement Details

**Ref ID**: T349  
**Priority**: 8  
**Category**: Cloud, CLOUD: 3.4.1  

## Description

Protect audit information and logs against unauthorized access.

## Implementation Details

- Implement access controls for audit log access
- Encrypt sensitive audit information
- Use secure storage for audit logs
- Implement audit log integrity protection

## Compliance Notes

- Regular monitoring of audit log access
- Implement proper authentication for log access
- Maintain audit trail of log access attempts
- Ensure compliance with data protection regulations

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Access Control

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
def delete_user(user_id):
    # Missing authorization check to verify if current user is an admin
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from fastapi import Depends, HTTPException

def delete_user(user_id, current_user = Depends(get_current_user)):
    # Enforce role-based access control
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    // Missing annotation or manual check for role
    userService.delete(userId);
    return "Deleted";
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.access.prepost.PreAuthorize;

// Secure endpoint using method-level security
@PreAuthorize("hasRole('ADMIN')")
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    userService.delete(userId);
    return "Deleted";
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT15"]},{id:"T36",title:"Data Escaping for XSS Prevention",priority:8,content:`# T36 - Data Escaping for XSS Prevention

## Requirement Details

**Ref ID**: T36  
**Priority**: 8  

## Description

Escape untrusted data in HTML, HTML attributes, CSS, and JavaScript.

## Implementation Details

- Implement proper output encoding for different contexts
- Use context-appropriate escaping mechanisms
- Escape all untrusted data before rendering
- Implement XSS prevention libraries and frameworks

## Compliance Notes

- Regular testing for XSS vulnerabilities
- Monitor for XSS attack attempts
- Implement proper output encoding across all contexts
- Ensure escaping mechanisms cannot be bypassed

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Developer Guide: XSS Prevention

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
from flask import render_template_string

@app.route('/greet')
def greet(name):
    # Rendering unescaped user input directly into HTML
    return render_template_string(f"<h1>Hello, {name}</h1>")
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from flask import render_template_string
from markupsafe import escape

@app.route('/greet')
def greet(name):
    # Escaping input before rendering
    safe_name = escape(name)
    return render_template_string(f"<h1>Hello, {safe_name}</h1>")
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
    String name = req.getParameter("name");
    // Outputting untrusted data without encoding
    resp.getWriter().write("<h1>Hello " + name + "</h1>");
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.owasp.encoder.Encode;

protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
    String name = req.getParameter("name");
    // Using OWASP Java Encoder to safely encode for HTML context
    String safeName = Encode.forHtml(name);
    resp.getWriter().write("<h1>Hello " + safeName + "</h1>");
}
\`\`\`

---

### Developer Guide: API Security (OWASP API10)

#### Python (FastAPI)
**Bad Sample (Vulnerable)**
\`\`\`python
@app.get("/api/user_data")
def get_data(user_id: int):
    # No rate limiting; vulnerable to DoS or brute-force (API4: Unrestricted Resource Consumption)
    return db.fetch(user_id)
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

@app.get("/api/user_data")
@limiter.limit("10/minute")
def get_data(request: Request, user_id: int):
    # Rate limited API endpoint enforcing quotas
    return db.fetch(user_id)
\`\`\`

#### Java (Spring Boot)
**Bad Sample (Vulnerable)**
\`\`\`java
@GetMapping("/api/resource")
public Object getResource() {
    // Exposes unrestricted API endpoint
    return service.getData();
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import io.github.resilience4j.ratelimiter.annotation.RateLimiter;

@GetMapping("/api/resource")
@RateLimiter(name = "backendA", fallbackMethod = "fallback")
public Object getResource() {
    // Enforces rate limiting circuit breaker
    return service.getData();
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT183"]},{id:"T37",title:"DOM-Based XSS Prevention",priority:8,content:`# T37 - DOM-Based XSS Prevention

## Requirement Details

**Ref ID**: T37  
**Priority**: 8  

## Description

Avoid DOM-based Cross-Site Scripting (XSS).

## Implementation Details

- Implement secure DOM manipulation practices
- Avoid using dangerous JavaScript functions
- Use safe DOM APIs and frameworks
- Implement proper input validation for DOM operations

## Compliance Notes

- Regular testing for DOM-based XSS vulnerabilities
- Monitor for DOM manipulation attacks
- Implement secure JavaScript coding practices
- Ensure DOM security cannot be bypassed

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Developer Guide: XSS Prevention

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
from flask import render_template_string

@app.route('/greet')
def greet(name):
    # Rendering unescaped user input directly into HTML
    return render_template_string(f"<h1>Hello, {name}</h1>")
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from flask import render_template_string
from markupsafe import escape

@app.route('/greet')
def greet(name):
    # Escaping input before rendering
    safe_name = escape(name)
    return render_template_string(f"<h1>Hello, {safe_name}</h1>")
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
    String name = req.getParameter("name");
    // Outputting untrusted data without encoding
    resp.getWriter().write("<h1>Hello " + name + "</h1>");
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.owasp.encoder.Encode;

protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
    String name = req.getParameter("name");
    // Using OWASP Java Encoder to safely encode for HTML context
    String safeName = Encode.forHtml(name);
    resp.getWriter().write("<h1>Hello " + safeName + "</h1>");
}
\`\`\`

---

### Developer Guide: API Security (OWASP API10)

#### Python (FastAPI)
**Bad Sample (Vulnerable)**
\`\`\`python
@app.get("/api/user_data")
def get_data(user_id: int):
    # No rate limiting; vulnerable to DoS or brute-force (API4: Unrestricted Resource Consumption)
    return db.fetch(user_id)
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

@app.get("/api/user_data")
@limiter.limit("10/minute")
def get_data(request: Request, user_id: int):
    # Rate limited API endpoint enforcing quotas
    return db.fetch(user_id)
\`\`\`

#### Java (Spring Boot)
**Bad Sample (Vulnerable)**
\`\`\`java
@GetMapping("/api/resource")
public Object getResource() {
    // Exposes unrestricted API endpoint
    return service.getData();
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import io.github.resilience4j.ratelimiter.annotation.RateLimiter;

@GetMapping("/api/resource")
@RateLimiter(name = "backendA", fallbackMethod = "fallback")
public Object getResource() {
    // Enforces rate limiting circuit breaker
    return service.getData();
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT183"]},{id:"T378",title:"Data Object Authorization",priority:8,content:`# T378 - Data Object Authorization

## Requirement Details

**Ref ID**: T378  
**Priority**: 8  

## Description

Authorize every request for data objects.

## Implementation Details

- Implement authorization checks for all data object requests
- Use proper access control mechanisms for data access
- Implement object-level authorization controls
- Ensure data access follows security policies

## Compliance Notes

- Regular testing of data object authorization
- Monitor for unauthorized data access attempts
- Implement proper data access logging
- Ensure authorization cannot be bypassed

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Developer Guide: Access Control

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
def delete_user(user_id):
    # Missing authorization check to verify if current user is an admin
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from fastapi import Depends, HTTPException

def delete_user(user_id, current_user = Depends(get_current_user)):
    # Enforce role-based access control
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    // Missing annotation or manual check for role
    userService.delete(userId);
    return "Deleted";
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.access.prepost.PreAuthorize;

// Secure endpoint using method-level security
@PreAuthorize("hasRole('ADMIN')")
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    userService.delete(userId);
    return "Deleted";
}
\`\`\`

---

### Developer Guide: Secure Logging & Monitoring

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
import logging

def process_payment(credit_card, user_id):
    # Logging sensitive PII/PCI data in plain text (OWASP A09: Security Logging and Monitoring Failures)
    logging.info(f"Processing card {credit_card} for user {user_id}")
\`\`\`

**Good Sample (Secure)**
\`\`\`python
import logging

def process_payment(credit_card, user_id):
    # Masking PAN data before logging
    masked_card = f"****-****-****-{credit_card[-4:]}"
    logging.info(f"Processing card {masked_card} for user {user_id}")
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
public void login(String username, String password) {
    // Logging credentials is a severe compliance violation
    logger.debug("User " + username + " attempted login with password " + password);
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
public void login(String username, String password) {
    // Log security events without exposing credentials
    logger.info("Authentication attempt for user: {}", username);
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT50"]},{id:"T418",title:"AngularJS HTML Sanitization",priority:8,content:`# T418 - AngularJS HTML Sanitization

## Requirement Details

**Ref ID**: T418  
**Priority**: 8  

## Description

Enable sanitization module for AngularJS HTML user input.

## Implementation Details

- Enable AngularJS built-in sanitization module
- Implement proper input sanitization for AngularJS applications
- Use ngSanitize module for HTML content processing
- Secure AngularJS HTML binding mechanisms

## Compliance Notes

- Regular testing of AngularJS sanitization configuration
- Monitor for XSS vulnerabilities in AngularJS applications
- Implement proper AngularJS security best practices
- Ensure sanitization module is properly enabled

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: XSS Prevention

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
from flask import render_template_string

@app.route('/greet')
def greet(name):
    # Rendering unescaped user input directly into HTML
    return render_template_string(f"<h1>Hello, {name}</h1>")
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from flask import render_template_string
from markupsafe import escape

@app.route('/greet')
def greet(name):
    # Escaping input before rendering
    safe_name = escape(name)
    return render_template_string(f"<h1>Hello, {safe_name}</h1>")
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
    String name = req.getParameter("name");
    // Outputting untrusted data without encoding
    resp.getWriter().write("<h1>Hello " + name + "</h1>");
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.owasp.encoder.Encode;

protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
    String name = req.getParameter("name");
    // Using OWASP Java Encoder to safely encode for HTML context
    String safeName = Encode.forHtml(name);
    resp.getWriter().write("<h1>Hello " + safeName + "</h1>");
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT183"]},{id:"T419",title:"AngularJS Strict Contextual Escaping",priority:8,content:`# T419 - AngularJS Strict Contextual Escaping

## Requirement Details

**Ref ID**: T419  
**Priority**: 8  

## Description

Make sure strict contextual escaping (SCE) is enabled in AngularJS.

## Implementation Details

- Enable strict contextual escaping in AngularJS applications
- Implement proper SCE configuration
- Use secure AngularJS binding mechanisms
- Ensure automatic escaping of untrusted content

## Compliance Notes

- Regular testing of AngularJS SCE configuration
- Monitor for XSS vulnerabilities in AngularJS applications
- Implement proper AngularJS security configurations
- Ensure SCE is properly enabled and functioning

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: XSS Prevention

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
from flask import render_template_string

@app.route('/greet')
def greet(name):
    # Rendering unescaped user input directly into HTML
    return render_template_string(f"<h1>Hello, {name}</h1>")
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from flask import render_template_string
from markupsafe import escape

@app.route('/greet')
def greet(name):
    # Escaping input before rendering
    safe_name = escape(name)
    return render_template_string(f"<h1>Hello, {safe_name}</h1>")
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
    String name = req.getParameter("name");
    // Outputting untrusted data without encoding
    resp.getWriter().write("<h1>Hello " + name + "</h1>");
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.owasp.encoder.Encode;

protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
    String name = req.getParameter("name");
    // Using OWASP Java Encoder to safely encode for HTML context
    String safeName = Encode.forHtml(name);
    resp.getWriter().write("<h1>Hello " + safeName + "</h1>");
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT183"]},{id:"T42",title:"Untrusted Data Server-Side Selection",priority:10,content:`# T42 - Untrusted Data Server-Side Selection

## Requirement Details

**Ref ID**: T42  
**Priority**: 10  

## Description

Avoid relying on untrusted data for server-side selection.

## Implementation Details

- Validate all user input used for server-side selection
- Implement proper input sanitization mechanisms
- Use parameterized queries for database operations
- Avoid direct use of untrusted data in selection logic

## Compliance Notes

- Regular testing of input validation mechanisms
- Monitor for injection attacks and selection-based vulnerabilities
- Implement comprehensive input validation across all selection points
- Ensure validation logic cannot be bypassed

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls
`,status:"Implemented",linkedCapabilities:["CT103"]},{id:"T420",title:"Client-Side Template Injection Prevention",priority:8,content:`# T420 - Client-Side Template Injection Prevention

## Requirement Details

**Ref ID**: T420  
**Priority**: 8  

## Description

Prevent Client-Side Template Injection (CSTI).

## Implementation Details

- Implement secure client-side template rendering
- Avoid user input in template contexts
- Use sandboxed template engines where possible
- Implement proper input validation for templates

## Compliance Notes

- Regular testing for CSTI vulnerabilities
- Monitor for template injection attempts
- Implement secure template rendering practices
- Ensure template security cannot be bypassed

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls
`,status:"Implemented",linkedCapabilities:["CT103"]},{id:"T435",title:"MIME Sniffing Prevention",priority:4,content:`# T435 - MIME Sniffing Prevention

## Requirement Details

**Ref ID**: T435  
**Priority**: 4  

## Description

Prevent web browsers from MIME sniffing.

## Implementation Details

- Set X-Content-Type-Options: nosniff header
- Implement proper content type declarations
- Use explicit MIME type specifications
- Prevent browser MIME type sniffing attacks

## Compliance Notes

- Regular testing of MIME type headers
- Monitor for MIME sniffing vulnerabilities
- Implement proper content security headers
- Ensure MIME sniffing prevention is effective

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls
`,status:"In Progress",linkedCapabilities:["CT170"]},{id:"T44",title:"Standard HTML Encoding Format",priority:8,content:`# T44 - Standard HTML Encoding Format

## Requirement Details

**Ref ID**: T44  
**Priority**: 8  

## Description

Specify standard encoding format for all HTML content.

## Implementation Details

- Define and implement standard encoding for HTML content
- Use UTF-8 encoding as the standard format
- Ensure consistent encoding across all HTML pages
- Implement proper character set declarations

## Compliance Notes

- Regular testing of encoding implementation
- Verify proper character set declarations
- Monitor for encoding-related security issues
- Ensure browser compatibility with encoding standards

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist
`,status:"Implemented",linkedCapabilities:["CT182"]},{id:"T46",title:"Confidential Data Logging Prevention",priority:8,content:`# T46 - Confidential Data Logging Prevention

## Requirement Details

**Ref ID**: T46  
**Priority**: 8  

## Description

Do not log confidential data.

## Implementation Details

- Implement proper data classification for logging
- Avoid logging sensitive or confidential information
- Use data masking for sensitive log entries
- Implement secure logging practices

## Compliance Notes

- Regular audit of log contents for confidential data
- Monitor for accidental logging of sensitive information
- Implement proper logging policies and procedures
- Ensure logging practices comply with data protection requirements

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Developer Guide: Secure Logging & Monitoring

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
import logging

def process_payment(credit_card, user_id):
    # Logging sensitive PII/PCI data in plain text (OWASP A09: Security Logging and Monitoring Failures)
    logging.info(f"Processing card {credit_card} for user {user_id}")
\`\`\`

**Good Sample (Secure)**
\`\`\`python
import logging

def process_payment(credit_card, user_id):
    # Masking PAN data before logging
    masked_card = f"****-****-****-{credit_card[-4:]}"
    logging.info(f"Processing card {masked_card} for user {user_id}")
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
public void login(String username, String password) {
    // Logging credentials is a severe compliance violation
    logger.debug("User " + username + " attempted login with password " + password);
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
public void login(String username, String password) {
    // Log security events without exposing credentials
    logger.info("Authentication attempt for user: {}", username);
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT174"]},{id:"T517",title:"User Enumeration Protection",priority:4,content:`# T517 - User Enumeration Protection

## Requirement Details

**Ref ID**: T517  
**Priority**: 4  

## Description

Protect user registration and account modification pages against user enumeration.

## Implementation Details

- Implement consistent responses for user registration attempts
- Avoid revealing existing user information
- Use generic error messages for account operations
- Implement rate limiting for user enumeration attempts

## Compliance Notes

- Regular testing for user enumeration vulnerabilities
- Monitor for user enumeration attacks
- Implement proper error handling for user operations
- Ensure consistent responses across user management functions

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist
`,status:"In Progress",linkedCapabilities:["CT53"]},{id:"T557",title:"SameSite Cookie Attribute",priority:6,content:`# T557 - SameSite Cookie Attribute

## Requirement Details

**Ref ID**: T557  
**Priority**: 6  

## Description

Set SameSite attribute of cookies to Lax/Strict.

## Implementation Details

- Set SameSite attribute to Lax or Strict for session cookies
- Implement proper cookie security configurations
- Use appropriate SameSite settings for different cookie types
- Ensure SameSite attribute is properly configured

## Compliance Notes

- Regular testing of SameSite cookie configurations
- Monitor for cookie-based security vulnerabilities
- Implement proper cookie security best practices
- Ensure SameSite attribute is properly set

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Session Management

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
@app.route('/logout')
def logout():
    # Session remains active on server, only removed from client memory
    return redirect('/login')
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from flask import session

@app.route('/logout')
def logout():
    # Fully invalidate and destroy the session object
    session.clear()
    return redirect('/login')
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
public void logout(HttpServletRequest request) {
    // Fails to invalidate the underlying session
    request.removeAttribute("userSession");
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
public void logout(HttpServletRequest request) {
    HttpSession session = request.getSession(false);
    if (session != null) {
        // Properly invalidates session and unbinds objects
        session.invalidate();
    }
}
\`\`\``,status:"In Progress",linkedCapabilities:["CT46"]},{id:"T599",title:"HTTP Host Header Security",priority:10,content:`# T599 - HTTP Host Header Security

## Requirement Details

**Ref ID**: T599  
**Priority**: 10  

## Description

Do not rely on HTTP Host header.

## Implementation Details

- Avoid using HTTP Host header for security decisions
- Implement proper host header validation
- Use trusted methods for host identification
- Implement secure routing mechanisms

## Compliance Notes

- Regular testing of Host header usage
- Monitor for Host header-based attacks
- Implement proper input validation for host-related operations
- Ensure host header validation cannot be bypassed

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls
`,status:"Implemented",linkedCapabilities:["CT103"]},{id:"T6",title:"Account Lockout and Authentication Throttling",priority:6,content:`# T6 - Account Lockout and Authentication Throttling

## Requirement Details

**Ref ID**: T6  
**Priority**: 6  

## Description

Implement account lockout or authentication throttling.

## Implementation Details

- Implement account lockout after failed login attempts
- Configure authentication throttling mechanisms
- Set appropriate lockout thresholds and durations
- Implement secure account unlock procedures

## Compliance Notes

- Monitor for brute force authentication attacks
- Regular testing of account lockout mechanisms
- Implement account lockout monitoring and alerts
- Ensure lockout policies don't enable denial of service

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist


---

### Developer Guide: Access Control

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
def delete_user(user_id):
    # Missing authorization check to verify if current user is an admin
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from fastapi import Depends, HTTPException

def delete_user(user_id, current_user = Depends(get_current_user)):
    # Enforce role-based access control
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    // Missing annotation or manual check for role
    userService.delete(userId);
    return "Deleted";
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.access.prepost.PreAuthorize;

// Secure endpoint using method-level security
@PreAuthorize("hasRole('ADMIN')")
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    userService.delete(userId);
    return "Deleted";
}
\`\`\``,status:"In Progress",linkedCapabilities:["CT183"]},{id:"T60",title:"Approved Cryptographic Algorithms",priority:4,content:`# T60 - Approved Cryptographic Algorithms

## Requirement Details

**Ref ID**: T60  
**Priority**: 4  

## Description

Use correct and approved cryptographic algorithms, parameters, and key lengths.

## Implementation Details

- Use enterprise-approved cryptographic algorithms
- Implement appropriate key lengths and parameters
- Follow cryptographic best practices and standards
- Regularly review and update cryptographic implementations

## Compliance Notes

- Regular audit of cryptographic implementations
- Monitor for deprecated or weak cryptographic algorithms
- Ensure compliance with cryptographic standards
- Implement proper key management practices

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist
`,status:"In Progress",linkedCapabilities:["CT172"]},{id:"T61",title:"Default Account Management",priority:8,content:`# T61 - Default Account Management

## Requirement Details

**Ref ID**: T61  
**Priority**: 8  

## Description

Disable default accounts or change all default passwords.

## Implementation Details

- Disable all default system accounts
- Change default passwords for all accounts
- Implement proper account initialization procedures
- Remove unnecessary default configurations

## Compliance Notes

- Regular audit of default account configurations
- Monitor for active default accounts
- Implement proper account hardening procedures
- Ensure default accounts are properly secured

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Password Handling

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
import hashlib

# Using weak hash without salt
hashed = hashlib.md5(password.encode()).hexdigest()
\`\`\`

**Good Sample (Secure)**
\`\`\`python
import bcrypt

# Using strong hashing with auto-generated salt
hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
import java.security.MessageDigest;

// Using weak MD5
MessageDigest md = MessageDigest.getInstance("MD5");
byte[] hash = md.digest(password.getBytes());
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

// Using BCrypt
BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
String hashed = encoder.encode(password);
\`\`\``,status:"Implemented",linkedCapabilities:["CT97"]},{id:"T62",title:"Password Protection in Configuration Files",priority:8,content:`# T62 - Password Protection in Configuration Files

## Requirement Details

**Ref ID**: T62  
**Priority**: 8  

## Description

Protect passwords in property and configuration files.

## Implementation Details

- Encrypt passwords stored in configuration files
- Use secure key management for encryption keys
- Implement proper access controls on configuration files
- Avoid storing plain text passwords in any files

## Compliance Notes

- Regular audit of configuration files for plain text passwords
- Implement secure configuration management practices
- Use environment variables or secure vaults for sensitive data
- Monitor access to configuration files containing credentials

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Password Handling

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
import hashlib

# Using weak hash without salt
hashed = hashlib.md5(password.encode()).hexdigest()
\`\`\`

**Good Sample (Secure)**
\`\`\`python
import bcrypt

# Using strong hashing with auto-generated salt
hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
import java.security.MessageDigest;

// Using weak MD5
MessageDigest md = MessageDigest.getInstance("MD5");
byte[] hash = md.digest(password.getBytes());
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

// Using BCrypt
BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
String hashed = encoder.encode(password);
\`\`\``,status:"Implemented",linkedCapabilities:["CT101"]},{id:"T63",title:"Auto-Complete Disable for Confidential Fields",priority:6,content:`# T63 - Auto-Complete Disable for Confidential Fields

## Requirement Details

**Ref ID**: T63  
**Priority**: 6  

## Description

Disable auto-complete for confidential fields.

## Implementation Details

- Set autocomplete="off" for confidential form fields
- Implement proper field security configurations
- Use secure input field attributes
- Prevent browser auto-fill for sensitive information

## Compliance Notes

- Regular testing of auto-complete configurations
- Monitor for auto-completion of confidential fields
- Implement proper field security measures
- Ensure confidential fields are properly protected

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"In Progress",linkedCapabilities:["CT145"]},{id:"T64",title:"No-Cache for Confidential Pages",priority:4,content:`# T64 - No-Cache for Confidential Pages

## Requirement Details

**Ref ID**: T64  
**Priority**: 4  

## Description

Set no-cache for confidential web pages.

## Implementation Details

- Set cache control headers for confidential pages
- Implement proper caching policies for sensitive content
- Use no-cache directives for confidential information
- Prevent browser caching of sensitive pages

## Compliance Notes

- Regular testing of caching configurations
- Monitor for unauthorized caching of confidential content
- Implement proper cache control mechanisms
- Ensure confidential pages are not cached

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Access Control

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
def delete_user(user_id):
    # Missing authorization check to verify if current user is an admin
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from fastapi import Depends, HTTPException

def delete_user(user_id, current_user = Depends(get_current_user)):
    # Enforce role-based access control
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    // Missing annotation or manual check for role
    userService.delete(userId);
    return "Deleted";
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.access.prepost.PreAuthorize;

// Secure endpoint using method-level security
@PreAuthorize("hasRole('ADMIN')")
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    userService.delete(userId);
    return "Deleted";
}
\`\`\``,status:"In Progress",linkedCapabilities:["CT183"]},{id:"T66",title:"iFrame Prevention",priority:4,content:`# T66 - iFrame Prevention

## Requirement Details

**Ref ID**: T66  
**Priority**: 4  

## Description

Prevent web pages from being loaded inside iFrame.

## Implementation Details

- Implement frame-busting techniques
- Use X-Frame-Options headers
- Implement Content Security Policy frame-ancestors
- Prevent clickjacking attacks through iFrame protection

## Compliance Notes

- Regular testing of iFrame protection mechanisms
- Monitor for clickjacking attempts
- Implement proper frame protection headers
- Ensure iFrame prevention cannot be bypassed

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls
`,status:"In Progress",linkedCapabilities:["CT183"]},{id:"T69",title:"System Account Requirements",priority:6,content:`# T69 - System Account Requirements

## Requirement Details

**Ref ID**: T69  
**Priority**: 6  

## Description

Ensure that system accounts for server-to-server authentication meet minimum requirements.

## Implementation Details

- Implement secure system account management
- Meet minimum security requirements for service accounts
- Use strong credentials for system accounts
- Implement proper access controls for system accounts

## Compliance Notes

- Regular review of system account configurations
- Monitor system account usage and access patterns
- Implement proper credential rotation for system accounts
- Ensure compliance with enterprise account policies

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Access Control

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
def delete_user(user_id):
    # Missing authorization check to verify if current user is an admin
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from fastapi import Depends, HTTPException

def delete_user(user_id, current_user = Depends(get_current_user)):
    # Enforce role-based access control
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    // Missing annotation or manual check for role
    userService.delete(userId);
    return "Deleted";
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.access.prepost.PreAuthorize;

// Secure endpoint using method-level security
@PreAuthorize("hasRole('ADMIN')")
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    userService.delete(userId);
    return "Deleted";
}
\`\`\``,status:"In Progress",linkedCapabilities:["CT50"]},{id:"T7",title:"Password Hashing and Salting",priority:4,content:`# T7 - Password Hashing and Salting

## Requirement Details

**Ref ID**: T7  
**Priority**: 4  

## Description

Salt and hash stored passwords.

## Implementation Details

- Implement strong password hashing algorithms
- Use unique salt values for each password hash
- Store only salted password hashes, not plain text passwords
- Use modern, computationally expensive hashing functions

## Compliance Notes

- Regular review of password hashing implementation
- Monitor for password-related vulnerabilities
- Implement secure password reset mechanisms
- Ensure compliance with password security standards

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist


---

### Developer Guide: Password Handling

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
import hashlib

# Using weak hash without salt
hashed = hashlib.md5(password.encode()).hexdigest()
\`\`\`

**Good Sample (Secure)**
\`\`\`python
import bcrypt

# Using strong hashing with auto-generated salt
hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
import java.security.MessageDigest;

// Using weak MD5
MessageDigest md = MessageDigest.getInstance("MD5");
byte[] hash = md.digest(password.getBytes());
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

// Using BCrypt
BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
String hashed = encoder.encode(password);
\`\`\``,status:"In Progress",linkedCapabilities:["CT101"]},{id:"T71",title:"Transaction Audit Logging",priority:4,content:`# T71 - Transaction Audit Logging

## Requirement Details

**Ref ID**: T71  
**Priority**: 4  

## Description

Capture sufficient information for each transaction in audit logs.

## Implementation Details

- Implement comprehensive audit logging for all transactions
- Capture relevant transaction details and context
- Log user actions, timestamps, and outcomes
- Ensure audit trail completeness and integrity

## Compliance Notes

- Regular review of audit log completeness
- Monitor for missing or incomplete audit entries
- Implement proper audit log management
- Ensure audit logs meet compliance requirements

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Developer Guide: Secure Logging & Monitoring

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
import logging

def process_payment(credit_card, user_id):
    # Logging sensitive PII/PCI data in plain text (OWASP A09: Security Logging and Monitoring Failures)
    logging.info(f"Processing card {credit_card} for user {user_id}")
\`\`\`

**Good Sample (Secure)**
\`\`\`python
import logging

def process_payment(credit_card, user_id):
    # Masking PAN data before logging
    masked_card = f"****-****-****-{credit_card[-4:]}"
    logging.info(f"Processing card {masked_card} for user {user_id}")
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
public void login(String username, String password) {
    // Logging credentials is a severe compliance violation
    logger.debug("User " + username + " attempted login with password " + password);
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
public void login(String username, String password) {
    // Log security events without exposing credentials
    logger.info("Authentication attempt for user: {}", username);
}
\`\`\``,status:"In Progress",linkedCapabilities:["CT174"]},{id:"T76",title:"Password Hardcoding Prevention",priority:8,content:`# T76 - Password Hardcoding Prevention

## Requirement Details

**Ref ID**: T76  
**Priority**: 8  

## Description

Do not hard code passwords.

## Implementation Details

- Avoid embedding passwords in source code
- Use secure configuration management for credentials
- Implement proper credential storage mechanisms
- Use environment variables or secure vaults for passwords

## Compliance Notes

- Regular code reviews for hardcoded passwords
- Implement credential scanning in CI/CD pipelines
- Use secure credential management practices
- Ensure passwords are properly protected

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Development Controls


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Password Handling

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
import hashlib

# Using weak hash without salt
hashed = hashlib.md5(password.encode()).hexdigest()
\`\`\`

**Good Sample (Secure)**
\`\`\`python
import bcrypt

# Using strong hashing with auto-generated salt
hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
import java.security.MessageDigest;

// Using weak MD5
MessageDigest md = MessageDigest.getInstance("MD5");
byte[] hash = md.digest(password.getBytes());
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

// Using BCrypt
BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
String hashed = encoder.encode(password);
\`\`\``,status:"Implemented",linkedCapabilities:["CT101"]},{id:"T8",title:"Consistent Authentication Error Handling",priority:4,content:`# T8 - Consistent Authentication Error Handling

## Requirement Details

**Ref ID**: T8  
**Priority**: 4  

## Description

Use Consistent Error Handling for All Authentication Failures.

## Implementation Details

- Implement consistent error messages for authentication failures
- Avoid revealing sensitive information in error messages
- Use generic authentication failure responses
- Implement proper logging of authentication attempts

## Compliance Notes

- Regular testing of authentication error handling
- Monitor for authentication-related attacks
- Implement consistent error handling across all authentication points
- Ensure error messages don't aid attackers

## Source

Security Policy & Standards (Symphonize Secure SDLC) - Requirements Checklist


---

### Developer Guide: Access Control

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
def delete_user(user_id):
    # Missing authorization check to verify if current user is an admin
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from fastapi import Depends, HTTPException

def delete_user(user_id, current_user = Depends(get_current_user)):
    # Enforce role-based access control
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    // Missing annotation or manual check for role
    userService.delete(userId);
    return "Deleted";
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.access.prepost.PreAuthorize;

// Secure endpoint using method-level security
@PreAuthorize("hasRole('ADMIN')")
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    userService.delete(userId);
    return "Deleted";
}
\`\`\`

---

### Developer Guide: Secure Logging & Monitoring

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
import logging

def process_payment(credit_card, user_id):
    # Logging sensitive PII/PCI data in plain text (OWASP A09: Security Logging and Monitoring Failures)
    logging.info(f"Processing card {credit_card} for user {user_id}")
\`\`\`

**Good Sample (Secure)**
\`\`\`python
import logging

def process_payment(credit_card, user_id):
    # Masking PAN data before logging
    masked_card = f"****-****-****-{credit_card[-4:]}"
    logging.info(f"Processing card {masked_card} for user {user_id}")
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
public void login(String username, String password) {
    // Logging credentials is a severe compliance violation
    logger.debug("User " + username + " attempted login with password " + password);
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
public void login(String username, String password) {
    // Log security events without exposing credentials
    logger.info("Authentication attempt for user: {}", username);
}
\`\`\``,status:"In Progress",linkedCapabilities:["CT53"]},{id:"T9001000",title:"Initial and Temporary Password Expiration",priority:8,content:`# T9001000 - Initial and Temporary Password Expiration

**Parent**: CT100

## Description
This engineering task ensures the technical fulfillment and implementation of Initial and Temporary Password Expiration. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Password Handling

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
import hashlib

# Using weak hash without salt
hashed = hashlib.md5(password.encode()).hexdigest()
\`\`\`

**Good Sample (Secure)**
\`\`\`python
import bcrypt

# Using strong hashing with auto-generated salt
hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
import java.security.MessageDigest;

// Using weak MD5
MessageDigest md = MessageDigest.getInstance("MD5");
byte[] hash = md.digest(password.getBytes());
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

// Using BCrypt
BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
String hashed = encoder.encode(password);
\`\`\``,status:"Implemented",linkedCapabilities:["CT100"],explicitParent:"CT100"},{id:"T900151",title:"Immutable Audit Logs",priority:8,content:`# T900151 - Immutable Audit Logs

**Parent**: CT15

## Description
This engineering task ensures the technical fulfillment and implementation of Immutable Audit Logs. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT15"],explicitParent:"CT15"},{id:"T900162",title:"Secure Identity Propagation",priority:8,content:`# T900162 - Secure Identity Propagation

**Parent**: CT16

## Description
This engineering task ensures the technical fulfillment and implementation of Secure Identity Propagation. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT16"],explicitParent:"CT16"},{id:"T9001663",title:"Data In Motion - Full Stream",priority:8,content:`# T9001663 - Data In Motion - Full Stream

**Parent**: CT166

## Description
This engineering task ensures the technical fulfillment and implementation of Data In Motion - Full Stream. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT166"],explicitParent:"CT166"},{id:"T9001670",title:"Data In Motion - Restricted Data Elements",priority:8,content:`# T9001670 - Data In Motion - Restricted Data Elements

**Parent**: CT167

## Description
This engineering task ensures the technical fulfillment and implementation of Data In Motion - Restricted Data Elements. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT167"],explicitParent:"CT167"},{id:"T9001684",title:"Data at Rest",priority:8,content:`# T9001684 - Data at Rest

**Parent**: CT168

## Description
This engineering task ensures the technical fulfillment and implementation of Data at Rest. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT168"],explicitParent:"CT168"},{id:"T9001691",title:"Data Masking",priority:8,content:`# T9001691 - Data Masking

**Parent**: CT169

## Description
This engineering task ensures the technical fulfillment and implementation of Data Masking. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT169"],explicitParent:"CT169"},{id:"T9001712",title:"Certificate Management",priority:8,content:`# T9001712 - Certificate Management

**Parent**: CT171

## Description
This engineering task ensures the technical fulfillment and implementation of Certificate Management. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT171"],explicitParent:"CT171"},{id:"T9001735",title:"Data Storage and Backup",priority:8,content:`# T9001735 - Data Storage and Backup

**Parent**: CT173

## Description
This engineering task ensures the technical fulfillment and implementation of Data Storage and Backup. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.

## Developer Guide: Cloud Infrastructure Security
When provisioning cloud infrastructure, ensure you enforce platform-specific secure defaults:

### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.

### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).

### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.

### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT173"],explicitParent:"CT173"},{id:"T9001746",title:"Application Logging",priority:8,content:`# T9001746 - Application Logging

**Parent**: CT174

## Description
This engineering task ensures the technical fulfillment and implementation of Application Logging. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Secure Logging & Monitoring

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
import logging

def process_payment(credit_card, user_id):
    # Logging sensitive PII/PCI data in plain text (OWASP A09: Security Logging and Monitoring Failures)
    logging.info(f"Processing card {credit_card} for user {user_id}")
\`\`\`

**Good Sample (Secure)**
\`\`\`python
import logging

def process_payment(credit_card, user_id):
    # Masking PAN data before logging
    masked_card = f"****-****-****-{credit_card[-4:]}"
    logging.info(f"Processing card {masked_card} for user {user_id}")
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
public void login(String username, String password) {
    // Logging credentials is a severe compliance violation
    logger.debug("User " + username + " attempted login with password " + password);
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
public void login(String username, String password) {
    // Log security events without exposing credentials
    logger.info("Authentication attempt for user: {}", username);
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT174"],explicitParent:"CT174"},{id:"T9001757",title:"System Clock Synchronization",priority:8,content:`# T9001757 - System Clock Synchronization

**Parent**: CT175

## Description
This engineering task ensures the technical fulfillment and implementation of System Clock Synchronization. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT175"],explicitParent:"CT175"},{id:"T9001768",title:"Penetration Testing",priority:8,content:`# T9001768 - Penetration Testing

**Parent**: CT176

## Description
This engineering task ensures the technical fulfillment and implementation of Penetration Testing. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT176"],explicitParent:"CT176"},{id:"T9001779",title:"Vulnerability Remediation and Patching",priority:8,content:`# T9001779 - Vulnerability Remediation and Patching

**Parent**: CT177

## Description
This engineering task ensures the technical fulfillment and implementation of Vulnerability Remediation and Patching. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT177"],explicitParent:"CT177"},{id:"T9001783",title:"Account Provisioning",priority:8,content:`# T9001783 - Account Provisioning

**Parent**: CT178

## Description
This engineering task ensures the technical fulfillment and implementation of Account Provisioning. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT178"],explicitParent:"CT178"},{id:"T90017910",title:"Account De-Provisioning",priority:8,content:`# T90017910 - Account De-Provisioning

**Parent**: CT179

## Description
This engineering task ensures the technical fulfillment and implementation of Account De-Provisioning. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT179"],explicitParent:"CT179"},{id:"T90018011",title:"Access Controls - Certification",priority:8,content:`# T90018011 - Access Controls - Certification

**Parent**: CT180

## Description
This engineering task ensures the technical fulfillment and implementation of Access Controls - Certification. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT180"],explicitParent:"CT180"},{id:"T9001814",title:"Access Controls - Authentication/Authorization",priority:8,content:`# T9001814 - Access Controls - Authentication/Authorization

**Parent**: CT181

## Description
This engineering task ensures the technical fulfillment and implementation of Access Controls - Authentication/Authorization. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Access Control

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
def delete_user(user_id):
    # Missing authorization check to verify if current user is an admin
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from fastapi import Depends, HTTPException

def delete_user(user_id, current_user = Depends(get_current_user)):
    # Enforce role-based access control
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    // Missing annotation or manual check for role
    userService.delete(userId);
    return "Deleted";
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.access.prepost.PreAuthorize;

// Secure endpoint using method-level security
@PreAuthorize("hasRole('ADMIN')")
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    userService.delete(userId);
    return "Deleted";
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT181"],explicitParent:"CT181"},{id:"T9001855",title:"Inventory Management",priority:8,content:`# T9001855 - Inventory Management

**Parent**: CT185

## Description
This engineering task ensures the technical fulfillment and implementation of Inventory Management. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT185"],explicitParent:"CT185"},{id:"T90018612",title:"Configuration Management",priority:8,content:`# T90018612 - Configuration Management

**Parent**: CT186

## Description
This engineering task ensures the technical fulfillment and implementation of Configuration Management. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.

## Developer Guide: Cloud Infrastructure Security
When provisioning cloud infrastructure, ensure you enforce platform-specific secure defaults:

### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.

### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).

### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.

### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT186"],explicitParent:"CT186"},{id:"T90019013",title:"Approved Software Usage",priority:8,content:`# T90019013 - Approved Software Usage

**Parent**: CT190

## Description
This engineering task ensures the technical fulfillment and implementation of Approved Software Usage. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT190"],explicitParent:"CT190"},{id:"T900206",title:"Server-to-Server Authentication Design",priority:8,content:`# T900206 - Server-to-Server Authentication Design

**Parent**: CT20

## Description
This engineering task ensures the technical fulfillment and implementation of Server-to-Server Authentication Design. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Access Control

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
def delete_user(user_id):
    # Missing authorization check to verify if current user is an admin
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from fastapi import Depends, HTTPException

def delete_user(user_id, current_user = Depends(get_current_user)):
    # Enforce role-based access control
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    // Missing annotation or manual check for role
    userService.delete(userId);
    return "Deleted";
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.access.prepost.PreAuthorize;

// Secure endpoint using method-level security
@PreAuthorize("hasRole('ADMIN')")
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    userService.delete(userId);
    return "Deleted";
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT20"],explicitParent:"CT20"},{id:"T90020815",title:"Software Composition Analysis",priority:8,content:`# T90020815 - Software Composition Analysis

**Parent**: CT208

## Description
This engineering task ensures the technical fulfillment and implementation of Software Composition Analysis. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT208"],explicitParent:"CT208"},{id:"T90020916",title:"SCA Validation",priority:8,content:`# T90020916 - SCA Validation

**Parent**: CT209

## Description
This engineering task ensures the technical fulfillment and implementation of SCA Validation. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT209"],explicitParent:"CT209"},{id:"T9002117",title:"Data and Control Instruction Separation",priority:8,content:`# T9002117 - Data and Control Instruction Separation

**Parent**: CT21

## Description
This engineering task ensures the technical fulfillment and implementation of Data and Control Instruction Separation. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT21"],explicitParent:"CT21"},{id:"T900214",title:"Third-Party Software Risk Management",priority:8,content:`# T900214 - Third-Party Software Risk Management

**Parent**: CT2

## Description
This engineering task ensures the technical fulfillment and implementation of Third-Party Software Risk Management. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT2"],explicitParent:"CT2"},{id:"T9002418",title:"Logout Mechanism",priority:8,content:`# T9002418 - Logout Mechanism

**Parent**: CT24

## Description
This engineering task ensures the technical fulfillment and implementation of Logout Mechanism. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT24"],explicitParent:"CT24"},{id:"T900267",title:"Symmetric Key Usage",priority:8,content:`# T900267 - Symmetric Key Usage

**Parent**: CT26

## Description
This engineering task ensures the technical fulfillment and implementation of Symmetric Key Usage. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT26"],explicitParent:"CT26"},{id:"T900318",title:"Persisted Data Protection",priority:8,content:`# T900318 - Persisted Data Protection

**Parent**: CT31

## Description
This engineering task ensures the technical fulfillment and implementation of Persisted Data Protection. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT31"],explicitParent:"CT31"},{id:"T9004619",title:"Secure Session Data Transmission",priority:8,content:`# T9004619 - Secure Session Data Transmission

**Parent**: CT46

## Description
This engineering task ensures the technical fulfillment and implementation of Secure Session Data Transmission. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Session Management

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
@app.route('/logout')
def logout():
    # Session remains active on server, only removed from client memory
    return redirect('/login')
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from flask import session

@app.route('/logout')
def logout():
    # Fully invalidate and destroy the session object
    session.clear()
    return redirect('/login')
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
public void logout(HttpServletRequest request) {
    // Fails to invalidate the underlying session
    request.removeAttribute("userSession");
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
public void logout(HttpServletRequest request) {
    HttpSession session = request.getSession(false);
    if (session != null) {
        // Properly invalidates session and unbinds objects
        session.invalidate();
    }
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT46"],explicitParent:"CT46"},{id:"T900529",title:"Minimum Password Standards",priority:8,content:`# T900529 - Minimum Password Standards

**Parent**: CT52

## Description
This engineering task ensures the technical fulfillment and implementation of Minimum Password Standards. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Password Handling

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
import hashlib

# Using weak hash without salt
hashed = hashlib.md5(password.encode()).hexdigest()
\`\`\`

**Good Sample (Secure)**
\`\`\`python
import bcrypt

# Using strong hashing with auto-generated salt
hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
import java.security.MessageDigest;

// Using weak MD5
MessageDigest md = MessageDigest.getInstance("MD5");
byte[] hash = md.digest(password.getBytes());
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

// Using BCrypt
BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
String hashed = encoder.encode(password);
\`\`\``,status:"Implemented",linkedCapabilities:["CT52"],explicitParent:"CT52"},{id:"T9005810",title:"Session Destruction on Logout",priority:8,content:`# T9005810 - Session Destruction on Logout

**Parent**: CT58

## Description
This engineering task ensures the technical fulfillment and implementation of Session Destruction on Logout. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Session Management

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
@app.route('/logout')
def logout():
    # Session remains active on server, only removed from client memory
    return redirect('/login')
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from flask import session

@app.route('/logout')
def logout():
    # Fully invalidate and destroy the session object
    session.clear()
    return redirect('/login')
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
public void logout(HttpServletRequest request) {
    // Fails to invalidate the underlying session
    request.removeAttribute("userSession");
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
public void logout(HttpServletRequest request) {
    HttpSession session = request.getSession(false);
    if (session != null) {
        // Properly invalidates session and unbinds objects
        session.invalidate();
    }
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT58"],explicitParent:"CT58"},{id:"T900711",title:"External User Authentication Design",priority:8,content:`# T900711 - External User Authentication Design

**Parent**: CT7

## Description
This engineering task ensures the technical fulfillment and implementation of External User Authentication Design. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Access Control

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
def delete_user(user_id):
    # Missing authorization check to verify if current user is an admin
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from fastapi import Depends, HTTPException

def delete_user(user_id, current_user = Depends(get_current_user)):
    # Enforce role-based access control
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    // Missing annotation or manual check for role
    userService.delete(userId);
    return "Deleted";
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.access.prepost.PreAuthorize;

// Secure endpoint using method-level security
@PreAuthorize("hasRole('ADMIN')")
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    userService.delete(userId);
    return "Deleted";
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT7"],explicitParent:"CT7"},{id:"T9007420",title:"Security Requirements Documentation",priority:8,content:`# T9007420 - Security Requirements Documentation

**Parent**: CT74

## Description
This engineering task ensures the technical fulfillment and implementation of Security Requirements Documentation. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT74"],explicitParent:"CT74"},{id:"T9007621",title:"Static Analysis Security Testing",priority:8,content:`# T9007621 - Static Analysis Security Testing

**Parent**: CT76

## Description
This engineering task ensures the technical fulfillment and implementation of Static Analysis Security Testing. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT76"],explicitParent:"CT76"},{id:"T9007822",title:"Threat Modeling",priority:8,content:`# T9007822 - Threat Modeling

**Parent**: CT78

## Description
This engineering task ensures the technical fulfillment and implementation of Threat Modeling. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.

## Developer Guide: STRIDE Threat Modeling
When evaluating this component, actively apply the **STRIDE** methodology to systematically identify vulnerabilities early in the design phase:

*   **S (Spoofing):** Can an attacker assume another user's identity or impersonate a system?
*   **T (Tampering):** Can data be maliciously modified in transit or at rest without detection?
*   **R (Repudiation):** Can a user deny performing an action? Ensure non-repudiation via secure audit logs.
*   **I (Information Disclosure):** Is sensitive data exposed to unauthorized individuals?
*   **D (Denial of Service):** Can the system or application be brought down by an attacker exhausting resources?
*   **E (Elevation of Privilege):** Can an unprivileged user or process gain administrative rights?


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Access Control

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
def delete_user(user_id):
    # Missing authorization check to verify if current user is an admin
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from fastapi import Depends, HTTPException

def delete_user(user_id, current_user = Depends(get_current_user)):
    # Enforce role-based access control
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    // Missing annotation or manual check for role
    userService.delete(userId);
    return "Deleted";
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.access.prepost.PreAuthorize;

// Secure endpoint using method-level security
@PreAuthorize("hasRole('ADMIN')")
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    userService.delete(userId);
    return "Deleted";
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT78"],explicitParent:"CT78"},{id:"T9008023",title:"Security Design Solutions",priority:8,content:`# T9008023 - Security Design Solutions

**Parent**: CT80

## Description
This engineering task ensures the technical fulfillment and implementation of Security Design Solutions. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT80"],explicitParent:"CT80"},{id:"T9008424",title:"Security Peer Review",priority:8,content:`# T9008424 - Security Peer Review

**Parent**: CT84

## Description
This engineering task ensures the technical fulfillment and implementation of Security Peer Review. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT84"],explicitParent:"CT84"},{id:"T9009325",title:"Windows Service Account Authentication",priority:8,content:`# T9009325 - Windows Service Account Authentication

**Parent**: CT93

## Description
This engineering task ensures the technical fulfillment and implementation of Windows Service Account Authentication. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.

---

### Developer Guide: Access Control

#### Python
**Bad Sample (Vulnerable)**
\`\`\`python
def delete_user(user_id):
    # Missing authorization check to verify if current user is an admin
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

**Good Sample (Secure)**
\`\`\`python
from fastapi import Depends, HTTPException

def delete_user(user_id, current_user = Depends(get_current_user)):
    # Enforce role-based access control
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    db.delete_user(user_id)
    return "Deleted"
\`\`\`

#### Java
**Bad Sample (Vulnerable)**
\`\`\`java
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    // Missing annotation or manual check for role
    userService.delete(userId);
    return "Deleted";
}
\`\`\`

**Good Sample (Secure)**
\`\`\`java
import org.springframework.security.access.prepost.PreAuthorize;

// Secure endpoint using method-level security
@PreAuthorize("hasRole('ADMIN')")
@PostMapping("/admin/delete")
public String deleteUser(@RequestParam String userId) {
    userService.delete(userId);
    return "Deleted";
}
\`\`\``,status:"Implemented",linkedCapabilities:["CT93"],explicitParent:"CT93"},{id:"T9009426",title:"Sensitive Data Encryption Design",priority:8,content:`# T9009426 - Sensitive Data Encryption Design

**Parent**: CT94

## Description
This engineering task ensures the technical fulfillment and implementation of Sensitive Data Encryption Design. It requires developers and infrastructure teams to deploy the necessary controls to achieve compliance with Symphonize Secure SDLC enterprise policies and industry standards (e.g., OWASP, CIS Benchmarks).

**Priority**: 8

## Implementation Checklist
- [ ] Review the parent Capability requirements.
- [ ] Integrate required security libraries or infrastructure configurations (Terraform/CloudFormation).
- [ ] Validate implementation via automated CI/CD security gates (SAST/DAST).
- [ ] Document deviations or formally process risk acceptances.

## Developer Guide: Cloud Infrastructure Security
When provisioning cloud infrastructure, ensure you enforce platform-specific secure defaults:

### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.

### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).

### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.

### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.


---

### Cloud Infrastructure Security Guidelines

When provisioning cloud infrastructure for this capability or task, ensure you enforce platform-specific secure defaults:

#### On-Premises to Cloud Migration Best Practices
*   **Hybrid Networking:** Establish secure, dedicated connectivity (e.g., AWS Direct Connect, Azure ExpressRoute, GCP Cloud Interconnect) rather than routing sensitive traffic over the public internet.
*   **Identity Federation:** Extend your on-premise Active Directory/IdP to the cloud using secure federation (SAML/OIDC) rather than creating isolated identity silos.
*   **Zero Trust Architecture:** Do not implicitly trust traffic simply because it originates from the on-premise network. Enforce micro-segmentation at the cloud edge.

#### Microsoft Azure
*   Use **Azure Key Vault** for centralized secret and certificate management.
*   Enable **Microsoft Defender for Cloud** (Advanced Threat Protection) for Azure Storage and Databases.
*   Enforce **Network Security Groups (NSGs)** for all subnets, ensuring implicit deny rules.
*   **Database Connectivity:** Use **Azure Private Link** and Azure VPN Gateway to securely route traffic to on-premise databases without public IP exposure.

#### Amazon Web Services (AWS)
*   Ensure S3 buckets have \`BlockPublicAccess\` set to true globally.
*   Use **AWS KMS (Key Management Service)** for encrypting EBS volumes and RDS instances.
*   Apply Security Groups with strict least privilege ingress/egress rules (never allow \`0.0.0.0/0\` unnecessarily).
*   **Database Connectivity:** Leverage **AWS Transit Gateway** and Site-to-Site VPN to securely query on-premise relational databases from private subnets.

#### Google Cloud Platform (GCP)
*   Enable **Uniform Bucket-Level Access** on Cloud Storage to prevent ACL circumvention.
*   Use Google Cloud KMS for Customer-Managed Encryption Keys (CMEK).
*   Configure **VPC Service Controls** to establish secure perimeters and prevent data exfiltration.
*   **Database Connectivity:** Use **Cloud VPN** or **Cloud Interconnect** paired with Private Google Access to reach on-premise database servers.

#### PCF (Pivotal Cloud Foundry) / Tanzu
*   Bind applications securely to **CredHub** for centralized credential generation and injection.
*   Enforce **App Security Groups (ASGs)** to strictly control egress traffic from application containers.
*   Leverage \`cf bind-service\` securely and ensure BOSH automates credential rotation.
*   **Database Connectivity:** Configure **IPSec** in BOSH to secure the network tunnel between Tanzu Application Service (TAS) and on-premise legacy databases.`,status:"Implemented",linkedCapabilities:["CT94"],explicitParent:"CT94"}]};function yE(){const[e,n]=N.useState("matrix"),[t,r]=N.useState(null),[i,o]=N.useState(!1),s=l=>{r(l),n("docs")},a=()=>{setTimeout(()=>{window.print()},100)};return w.jsx("div",{className:`min-h-screen ${i?"bg-white text-slate-900":"bg-slate-900 text-slate-200"}`,children:i?w.jsxs("div",{className:"p-8 max-w-4xl mx-auto",children:[w.jsxs("div",{className:"flex space-x-4 mb-8 print:hidden",children:[w.jsx("button",{onClick:()=>o(!1),className:"px-4 py-2 bg-slate-200 text-slate-800 rounded hover:bg-slate-300",children:"Exit Print Preview"}),w.jsxs("button",{onClick:a,className:"px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center",children:[w.jsxs("svg",{xmlns:"http://www.w3.org/2000/svg",className:"w-4 h-4 mr-2",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[w.jsx("polyline",{points:"6 9 6 2 18 2 18 9"}),w.jsx("path",{d:"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"}),w.jsx("rect",{x:"6",y:"14",width:"12",height:"8"})]}),"Print / Save as PDF"]})]}),w.jsxs("div",{className:"bg-white p-4",children:[w.jsx("h1",{className:"text-4xl font-bold mb-8 text-slate-900",children:"Symphonize Secure SDLC Quick Guide"}),w.jsx(jm,{data:ii,onOpenDoc:()=>{},isExportMode:!0})]})]}):w.jsxs(DD,{currentView:e,onNavigate:n,onExportToggle:()=>o(!0),data:ii,onOpenDoc:s,children:[e==="matrix"&&w.jsx(TD,{data:ii,onOpenDoc:s}),e==="docs"&&w.jsx(gE,{data:ii,selectedDocId:t,onSelectDoc:r}),e==="traceability"&&w.jsx(jm,{data:ii,onOpenDoc:s})]})})}ry(document.getElementById("root")).render(w.jsx(N.StrictMode,{children:w.jsx(yE,{})}));
