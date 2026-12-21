(()=>{var rn,ae,Da,Pi,Ve,Sa,Ia,Ra,Nn,en,Dt,Ea,Bn,Ln,Pn,ja,an={},sn=[],qi=/acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i,ln=Array.isArray;function Le(e,n){for(var a in n)e[a]=n[a];return e}function Fn(e){e&&e.parentNode&&e.parentNode.removeChild(e)}function ot(e,n,a){var s,i,r,u={};for(r in n)r=="key"?s=n[r]:r=="ref"?i=n[r]:u[r]=n[r];if(arguments.length>2&&(u.children=arguments.length>3?rn.call(arguments,2):a),typeof e=="function"&&e.defaultProps!=null)for(r in e.defaultProps)u[r]===void 0&&(u[r]=e.defaultProps[r]);return tn(e,u,s,i,null)}function tn(e,n,a,s,i){var r={type:e,props:n,key:a,ref:s,__k:null,__:null,__b:0,__e:null,__c:null,constructor:void 0,__v:i??++Da,__i:-1,__u:0};return i==null&&ae.vnode!=null&&ae.vnode(r),r}function It(e){return e.children}function nn(e,n){this.props=e,this.context=n}function it(e,n){if(n==null)return e.__?it(e.__,e.__i+1):null;for(var a;n<e.__k.length;n++)if((a=e.__k[n])!=null&&a.__e!=null)return a.__e;return typeof e.type=="function"?it(e):null}function Bi(e){if(e.__P&&e.__d){var n=e.__v,a=n.__e,s=[],i=[],r=Le({},n);r.__v=n.__v+1,ae.vnode&&ae.vnode(r),On(e.__P,r,n,e.__n,e.__P.namespaceURI,32&n.__u?[a]:null,s,a??it(n),!!(32&n.__u),i),r.__v=n.__v,r.__.__k[r.__i]=r,Ba(s,r,i),n.__e=n.__=null,r.__e!=a&&Na(r)}}function Na(e){if((e=e.__)!=null&&e.__c!=null)return e.__e=e.__c.base=null,e.__k.some(function(n){if(n!=null&&n.__e!=null)return e.__e=e.__c.base=n.__e}),Na(e)}function qn(e){(!e.__d&&(e.__d=!0)&&Ve.push(e)&&!on.__r++||Sa!=ae.debounceRendering)&&((Sa=ae.debounceRendering)||Ia)(on)}function on(){try{for(var e,n=1;Ve.length;)Ve.length>n&&Ve.sort(Ra),e=Ve.shift(),n=Ve.length,Bi(e)}finally{Ve.length=on.__r=0}}function La(e,n,a,s,i,r,u,c,$,l,o){var v,d,m,g,y,_,T=s&&s.__k||sn,C=n.length;for($=Fi(a,n,T,$,C),v=0;v<C;v++)(m=a.__k[v])!=null&&(d=m.__i!=-1&&T[m.__i]||an,m.__i=v,_=On(e,m,d,i,r,u,c,$,l,o),g=m.__e,m.ref&&d.ref!=m.ref&&(d.ref&&Vn(d.ref,null,m),o.push(m.ref,m.__c||g,m)),y==null&&g!=null&&(y=g),4&m.__u?($=Pa(m,$,e),d.__e&&(d.__e=null)):typeof m.type=="function"&&_!==void 0?$=_:g&&($=g.nextSibling),m.__u&=-7);return a.__e=y,$}function Fi(e,n,a,s,i){var r,u,c,$,l,o=a.length,v=o,d=0;for(e.__k=new Array(i),r=0;r<i;r++)(u=n[r])!=null&&typeof u!="boolean"&&typeof u!="function"?(typeof u=="string"||typeof u=="number"||typeof u=="bigint"||u.constructor==String?u=e.__k[r]=tn(null,u,null,null,null):ln(u)?u=e.__k[r]=tn(It,{children:u},null,null,null):u.constructor===void 0&&u.__b>0?u=e.__k[r]=tn(u.type,u.props,u.key,u.ref?u.ref:null,u.__v):e.__k[r]=u,$=r+d,u.__=e,u.__b=e.__b+1,c=null,(l=u.__i=Oi(u,a,$,v))!=-1&&(v--,(c=a[l])&&(c.__u|=2)),c==null||c.__v==null?(l==-1&&(i>o?d--:i<o&&d++),typeof u.type!="function"&&(u.__u|=4)):l!=$&&(l==$-1?d--:l==$+1?d++:(l>$?d--:d++,u.__u|=4))):e.__k[r]=null;if(v)for(r=0;r<o;r++)(c=a[r])!=null&&!(2&c.__u)&&(c.__e==s&&(s=it(c)),Oa(c,c));return s}function Pa(e,n,a){var s,i;if(typeof e.type=="function"){for(s=e.__k,i=0;s&&i<s.length;i++)s[i]&&(s[i].__=e,n=Pa(s[i],n,a));return n}e.__e!=n&&(n&&e.type&&!n.parentNode&&(n=it(e)),n=a.insertBefore(e.__e,n||null));do n=n&&n.nextSibling;while(n!=null&&n.nodeType==8);return n}function Oi(e,n,a,s){var i,r,u,c=e.key,$=e.type,l=n[a],o=l!=null&&(2&l.__u)==0;if(l===null&&c==null||o&&c==l.key&&$==l.type)return a;if(s>(o?1:0)){for(i=a-1,r=a+1;i>=0||r<n.length;)if((l=n[u=i>=0?i--:r++])!=null&&!(2&l.__u)&&c==l.key&&$==l.type)return u}return-1}function Ma(e,n,a){n[0]=="-"?e.setProperty(n,a??""):e[n]=a==null?"":typeof a!="number"||qi.test(n)?a:a+"px"}function Zt(e,n,a,s,i){var r,u;e:if(n=="style")if(typeof a=="string")e.style.cssText=a;else{if(typeof s=="string"&&(e.style.cssText=s=""),s)for(n in s)a&&n in a||Ma(e.style,n,"");if(a)for(n in a)s&&a[n]==s[n]||Ma(e.style,n,a[n])}else if(n[0]=="o"&&n[1]=="n")r=n!=(n=n.replace(Ea,"$1")),u=n.toLowerCase(),n=u in e||n=="onFocusOut"||n=="onFocusIn"?u.slice(2):n.slice(2),e.l||(e.l={}),e.l[n+r]=a,a?s?a[Dt]=s[Dt]:(a[Dt]=Bn,e.addEventListener(n,r?Pn:Ln,r)):e.removeEventListener(n,r?Pn:Ln,r);else{if(i=="http://www.w3.org/2000/svg")n=n.replace(/xlink(H|:h)/,"h").replace(/sName$/,"s");else if(n!="width"&&n!="height"&&n!="href"&&n!="list"&&n!="form"&&n!="tabIndex"&&n!="download"&&n!="rowSpan"&&n!="colSpan"&&n!="role"&&n!="popover"&&n in e)try{e[n]=a??"";break e}catch{}typeof a=="function"||(a==null||a===!1&&n[4]!="-"?e.removeAttribute(n):e.setAttribute(n,n=="popover"&&a==1?"":a))}}function za(e){return function(n){if(this.l){var a=this.l[n.type+e];if(n[en]==null)n[en]=Bn++;else if(n[en]<a[Dt])return;return a(ae.event?ae.event(n):n)}}}function On(e,n,a,s,i,r,u,c,$,l){var o,v,d,m,g,y,_,T,C,j,M,q,J,K,ge,oe,Q=n.type;if(n.constructor!==void 0)return null;128&a.__u&&($=!!(32&a.__u),r=[c=n.__e=a.__e]),(o=ae.__b)&&o(n);e:if(typeof Q=="function"){v=u.length;try{if(C=n.props,j=Q.prototype&&Q.prototype.render,M=(o=Q.contextType)&&s[o.__c],q=o?M?M.props.value:o.__:s,a.__c?T=(d=n.__c=a.__c).__=d.__E:(j?n.__c=d=new Q(C,q):(n.__c=d=new nn(C,q),d.constructor=Q,d.render=Ui),M&&M.sub(d),d.state||(d.state={}),d.__n=s,m=d.__d=!0,d.__h=[],d._sb=[]),j&&d.__s==null&&(d.__s=d.state),j&&Q.getDerivedStateFromProps!=null&&(d.__s==d.state&&(d.__s=Le({},d.__s)),Le(d.__s,Q.getDerivedStateFromProps(C,d.__s))),g=d.props,y=d.state,d.__v=n,m)j&&Q.getDerivedStateFromProps==null&&d.componentWillMount!=null&&d.componentWillMount(),j&&d.componentDidMount!=null&&d.__h.push(d.componentDidMount);else{if(j&&Q.getDerivedStateFromProps==null&&C!==g&&d.componentWillReceiveProps!=null&&d.componentWillReceiveProps(C,q),n.__v==a.__v||!d.__e&&d.shouldComponentUpdate!=null&&d.shouldComponentUpdate(C,d.__s,q)===!1){n.__v!=a.__v&&(d.props=C,d.state=d.__s,d.__d=!1),n.__e=a.__e,n.__k=a.__k,n.__k.some(function(ve){ve&&(ve.__=n)}),sn.push.apply(d.__h,d._sb),d._sb=[],d.__h.length&&u.push(d),c=it(a);break e}d.componentWillUpdate!=null&&d.componentWillUpdate(C,d.__s,q),j&&d.componentDidUpdate!=null&&d.__h.push(function(){d.componentDidUpdate(g,y,_)})}if(d.context=q,d.props=C,d.__P=e,d.__e=!1,J=ae.__r,K=0,j)d.state=d.__s,d.__d=!1,J&&J(n),o=d.render(d.props,d.state,d.context),sn.push.apply(d.__h,d._sb),d._sb=[];else do d.__d=!1,J&&J(n),o=d.render(d.props,d.state,d.context),d.state=d.__s;while(d.__d&&++K<25);d.state=d.__s,d.getChildContext!=null&&(s=Le(Le({},s),d.getChildContext())),j&&!m&&d.getSnapshotBeforeUpdate!=null&&(_=d.getSnapshotBeforeUpdate(g,y)),ge=o!=null&&o.type===It&&o.key==null?Fa(o.props.children):o,c=La(e,ln(ge)?ge:[ge],n,a,s,i,r,u,c,$,l),d.base=n.__e,n.__u&=-161,d.__h.length&&u.push(d),T&&(d.__E=d.__=null)}catch(ve){if(u.length=v,n.__v=null,$||r!=null){if(ve.then){for(n.__u|=$?160:128;c&&c.nodeType==8&&c.nextSibling;)c=c.nextSibling;r!=null&&(r[r.indexOf(c)]=null),n.__e=c}else if(r!=null)for(oe=r.length;oe--;)Fn(r[oe])}else n.__e=a.__e;n.__k==null&&(n.__k=a.__k||[]),ve.then||qa(n),ae.__e(ve,n,a)}}else r==null&&n.__v==a.__v?(n.__k=a.__k,n.__e=a.__e):c=n.__e=Vi(a.__e,n,a,s,i,r,u,$,l);return(o=ae.diffed)&&o(n),128&n.__u?void 0:c}function qa(e){e&&(e.__c&&(e.__c.__e=!0),e.__k&&e.__k.some(qa))}function Ba(e,n,a){for(var s=0;s<a.length;s++)Vn(a[s],a[++s],a[++s]);ae.__c&&ae.__c(n,e),e.some(function(i){try{e=i.__h,i.__h=[],e.some(function(r){r.call(i)})}catch(r){ae.__e(r,i.__v)}})}function Fa(e){return typeof e!="object"||e==null||e.__b>0?e:ln(e)?e.map(Fa):e.constructor!==void 0?null:Le({},e)}function Vi(e,n,a,s,i,r,u,c,$){var l,o,v,d,m,g,y,_=a.props||an,T=n.props,C=n.type;if(C=="svg"?i="http://www.w3.org/2000/svg":C=="math"?i="http://www.w3.org/1998/Math/MathML":i||(i="http://www.w3.org/1999/xhtml"),r!=null){for(l=0;l<r.length;l++)if((m=r[l])&&"setAttribute"in m==!!C&&(C?m.localName==C:m.nodeType==3)){e=m,r[l]=null;break}}if(e==null){if(C==null)return document.createTextNode(T);e=document.createElementNS(i,C,T.is&&T),c&&(ae.__m&&ae.__m(n,r),c=!1),r=null}if(C==null)_===T||c&&e.data==T||(e.data=T);else{if(r=C=="textarea"&&T.defaultValue!=null?null:r&&rn.call(e.childNodes),!c&&r!=null)for(_={},l=0;l<e.attributes.length;l++)_[(m=e.attributes[l]).name]=m.value;for(l in _)m=_[l],l=="dangerouslySetInnerHTML"?v=m:l=="children"||l in T||l=="value"&&"defaultValue"in T||l=="checked"&&"defaultChecked"in T||Zt(e,l,null,m,i);for(l in T)m=T[l],l=="children"?d=m:l=="dangerouslySetInnerHTML"?o=m:l=="value"?g=m:l=="checked"?y=m:c&&typeof m!="function"||_[l]===m||Zt(e,l,m,_[l],i);if(o)c||v&&(o.__html==v.__html||o.__html==e.innerHTML)||(e.innerHTML=o.__html),n.__k=[];else if(v&&(e.innerHTML=""),La(n.type=="template"?e.content:e,ln(d)?d:[d],n,a,s,C=="foreignObject"?"http://www.w3.org/1999/xhtml":i,r,u,r?r[0]:a.__k&&it(a,0),c,$),r!=null)for(l=r.length;l--;)Fn(r[l]);c&&C!="textarea"||(l="value",C=="progress"&&g==null?e.removeAttribute("value"):g!=null&&(g!==e[l]||C=="progress"&&!g||C=="option"&&g!=_[l])&&Zt(e,l,g,_[l],i),l="checked",y!=null&&y!=e[l]&&Zt(e,l,y,_[l],i))}return e}function Vn(e,n,a){try{if(typeof e=="function"){var s=typeof e.__u=="function";s&&e.__u(),s&&n==null||(e.__u=e(n))}else e.current=n}catch(i){ae.__e(i,a)}}function Oa(e,n,a){var s,i;if(ae.unmount&&ae.unmount(e),(s=e.ref)&&(s.current&&s.current!=e.__e||Vn(s,null,n)),(s=e.__c)!=null){if(s.componentWillUnmount)try{s.componentWillUnmount()}catch(r){ae.__e(r,n)}s.base=s.__P=s.__n=null}if(s=e.__k)for(i=0;i<s.length;i++)s[i]&&Oa(s[i],n,a||typeof e.type!="function");a||Fn(e.__e),e.__c=e.__=e.__e=void 0}function Ui(e,n,a){return this.constructor(e,a)}function rt(e,n,a){var s,i,r,u;n==document&&(n=document.documentElement),ae.__&&ae.__(e,n),i=(s=typeof a=="function")?null:a&&a.__k||n.__k,r=[],u=[],On(n,e=(!s&&a||n).__k=ot(It,null,[e]),i||an,an,n.namespaceURI,!s&&a?[a]:i?null:n.firstChild?rn.call(n.childNodes):null,r,!s&&a?a:i?i.__e:n.firstChild,s,u),Ba(r,e,u),e.props.children=null}function Va(e){function n(a){var s,i;return this.getChildContext||(s=new Set,(i={})[n.__c]=this,this.getChildContext=function(){return i},this.componentWillUnmount=function(){s=null},this.shouldComponentUpdate=function(r){this.props.value!=r.value&&s.forEach(function(u){u.__e=!0,qn(u)})},this.sub=function(r){s.add(r);var u=r.componentWillUnmount;r.componentWillUnmount=function(){s&&s.delete(r),u&&u.call(r)}}),a.children}return n.__c="__cC"+ja++,n.__=e,n.Provider=n.__l=(n.Consumer=function(a,s){return a.children(s)}).contextType=n,n}rn=sn.slice,ae={__e:function(e,n,a,s){for(var i,r,u;n=n.__;)if((i=n.__c)&&!i.__)try{if((r=i.constructor)&&r.getDerivedStateFromError!=null&&(i.setState(r.getDerivedStateFromError(e)),u=i.__d),i.componentDidCatch!=null&&(i.componentDidCatch(e,s||{}),u=i.__d),u)return i.__E=i}catch(c){e=c}throw e}},Da=0,Pi=function(e){return e!=null&&e.constructor===void 0},nn.prototype.setState=function(e,n){var a;a=this.__s!=null&&this.__s!=this.state?this.__s:this.__s=Le({},this.state),typeof e=="function"&&(e=e(Le({},a),this.props)),e&&Le(a,e),e!=null&&this.__v&&(n&&this._sb.push(n),qn(this))},nn.prototype.forceUpdate=function(e){this.__v&&(this.__e=!0,e&&this.__h.push(e),qn(this))},nn.prototype.render=It,Ve=[],Ia=typeof Promise=="function"?Promise.prototype.then.bind(Promise.resolve()):setTimeout,Ra=function(e,n){return e.__v.__b-n.__v.__b},on.__r=0,Nn=Math.random().toString(8),en="__d"+Nn,Dt="__a"+Nn,Ea=/(PointerCapture)$|Capture$/i,Bn=0,Ln=za(!1),Pn=za(!0),ja=0;var $t,re,Un,Ua,Rt=0,Xa=[],ue=ae,Ha=ue.__b,Ga=ue.__r,Ja=ue.diffed,Wa=ue.__c,Ka=ue.unmount,Qa=ue.__;function un(e,n){ue.__h&&ue.__h(re,e,Rt||n),Rt=0;var a=re.__H||(re.__H={__:[],__h:[]});return e>=a.__.length&&a.__.push({}),a.__[e]}function h(e){return Rt=1,Hi(ts,e)}function Hi(e,n,a){var s=un($t++,2);if(s.t=e,!s.__c&&(s.__=[a?a(n):ts(void 0,n),function(c){var $=s.__N?s.__N[0]:s.__[0],l=s.t($,c);$!==l&&(s.__N=[l,s.__[1]],s.__c.setState({}))}],s.__c=re,!re.__f)){var i=function(c,$,l){if(!s.__c.__H)return!0;var o=!1,v=s.__c.props!==c;if(s.__c.__H.__.some(function(m){if(m.__N){o=!0;var g=m.__[0];m.__=m.__N,m.__N=void 0,g!==m.__[0]&&(v=!0)}}),r){var d=r.call(this,c,$,l);return o?d||v:d}return!o||v};re.__f=!0;var r=re.shouldComponentUpdate,u=re.componentWillUpdate;re.componentWillUpdate=function(c,$,l){if(this.__e){var o=r;r=void 0,i(c,$,l),r=o}u&&u.call(this,c,$,l)},re.shouldComponentUpdate=i}return s.__N||s.__}function H(e,n){var a=un($t++,3);!ue.__s&&es(a.__H,n)&&(a.__=e,a.u=n,re.__H.__h.push(a))}function xe(e){return Rt=5,lt(function(){return{current:e}},[])}function lt(e,n){var a=un($t++,7);return es(a.__H,n)&&(a.__=e(),a.__H=n,a.__h=e),a.__}function Gn(e,n){return Rt=8,lt(function(){return e},n)}function Za(e){var n=re.context[e.__c],a=un($t++,9);return a.c=e,n?(a.__==null&&(a.__=!0,n.sub(re)),n.props.value):e.__}function Gi(){for(var e;e=Xa.shift();){var n=e.__H;if(e.__P&&n)try{n.__h.some(cn),n.__h.some(Hn),n.__h=[]}catch(a){n.__h=[],ue.__e(a,e.__v)}}}ue.__b=function(e){re=null,Ha&&Ha(e)},ue.__=function(e,n){e&&n.__k&&n.__k.__m&&(e.__m=n.__k.__m),Qa&&Qa(e,n)},ue.__r=function(e){Ga&&Ga(e),$t=0;var n=(re=e.__c).__H;n&&(Un===re?(n.__h=[],re.__h=[],n.__.some(function(a){a.__N&&(a.__=a.__N),a.u=a.__N=void 0})):(n.__h.some(cn),n.__h.some(Hn),n.__h=[],$t=0)),Un=re},ue.diffed=function(e){Ja&&Ja(e);var n=e.__c;n&&n.__H&&(n.__H.__h.length&&(Xa.push(n)!==1&&Ua===ue.requestAnimationFrame||((Ua=ue.requestAnimationFrame)||Ji)(Gi)),n.__H.__.some(function(a){a.u&&(a.__H=a.u,a.u=void 0)})),Un=re=null},ue.__c=function(e,n){n.some(function(a){try{a.__h.some(cn),a.__h=a.__h.filter(function(s){return!s.__||Hn(s)})}catch(s){n.some(function(i){i.__h&&(i.__h=[])}),n=[],ue.__e(s,a.__v)}}),Wa&&Wa(e,n)},ue.unmount=function(e){Ka&&Ka(e);var n,a=e.__c;a&&a.__H&&(a.__H.__.some(function(s){try{cn(s)}catch(i){n=i}}),a.__H=void 0,n&&ue.__e(n,a.__v))};var Ya=typeof requestAnimationFrame=="function";function Ji(e){var n,a=function(){clearTimeout(s),Ya&&cancelAnimationFrame(n),setTimeout(e)},s=setTimeout(a,35);Ya&&(n=requestAnimationFrame(a))}function cn(e){var n=re,a=e.__c;typeof a=="function"&&(e.__c=void 0,a()),re=n}function Hn(e){var n=re;e.__c=e.__(),re=n}function es(e,n){return!e||e.length!==n.length||n.some(function(a,s){return a!==e[s]})}function ts(e,n){return typeof n=="function"?n(e):n}var as=function(e,n,a,s){var i;n[0]=0;for(var r=1;r<n.length;r++){var u=n[r++],c=n[r]?(n[0]|=u?1:2,a[n[r++]]):n[++r];u===3?s[0]=c:u===4?s[1]=Object.assign(s[1]||{},c):u===5?(s[1]=s[1]||{})[n[++r]]=c:u===6?s[1][n[++r]]+=c+"":u?(i=e.apply(c,as(e,c,a,["",null])),s.push(i),c[0]?n[0]|=2:(n[r-2]=0,n[r]=i)):s.push(c)}return s},ns=new Map;function pt(e){var n=ns.get(this);return n||(n=new Map,ns.set(this,n)),(n=as(this,n.get(e)||(n.set(e,n=function(a){for(var s,i,r=1,u="",c="",$=[0],l=function(d){r===1&&(d||(u=u.replace(/^\s*\n\s*|\s*\n\s*$/g,"")))?$.push(0,d,u):r===3&&(d||u)?($.push(3,d,u),r=2):r===2&&u==="..."&&d?$.push(4,d,0):r===2&&u&&!d?$.push(5,0,!0,u):r>=5&&((u||!d&&r===5)&&($.push(r,0,u,i),r=6),d&&($.push(r,d,0,i),r=6)),u=""},o=0;o<a.length;o++){o&&(r===1&&l(),l(o));for(var v=0;v<a[o].length;v++)s=a[o][v],r===1?s==="<"?(l(),$=[$],r=3):u+=s:r===4?u==="--"&&s===">"?(r=1,u=""):u=s+u[0]:c?s===c?c="":u+=s:s==='"'||s==="'"?c=s:s===">"?(l(),r=1):r&&(s==="="?(r=5,i=u,u=""):s==="/"&&(r<5||a[o][v+1]===">")?(l(),r===3&&($=$[0]),r=$,($=$[0]).push(2,0,r),r=0):s===" "||s==="	"||s===`
`||s==="\r"?(l(),r=2):u+=s),r===3&&u==="!--"&&(r=4,$=$[0])}return l(),$}(e)),n),arguments,[])).length>1?n:n[0]}var ss=typeof location<"u"&&String(location.hostname||"").startsWith("cfx-nui-")?location.hostname.slice(8):null,Ue=typeof window<"u"&&(typeof window.GetParentResourceName=="function"||!!ss),is=ss||(Ue?window.GetParentResourceName():"orion_irs"),Jn="orion.token",mt={get token(){try{return sessionStorage.getItem(Jn)||""}catch{return""}},set token(e){try{e?sessionStorage.setItem(Jn,e):sessionStorage.removeItem(Jn)}catch{}}},os=Ue?"":location.pathname.replace(/\/[^/]*$/,"").replace(/\/$/,""),Pe=class extends Error{constructor(n,a){super(n),this.code=a}},dn=new Set,rs=e=>(dn.add(e),()=>dn.delete(e));async function A(e,n={}){let a;try{if(Ue)a=await(await fetch(`https://${is}/rpc`,{method:"POST",headers:{"Content-Type":"application/json; charset=UTF-8"},body:JSON.stringify({method:e,params:n})})).json();else{let s=await fetch(`${os}/api/orion/rpc`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${mt.token}`},body:JSON.stringify({method:e,params:n})});if(s.status===401)throw mt.token="",dn.forEach(i=>i()),new Pe("Session expirée, reconnectez-vous.","auth");a=await s.json()}}catch(s){throw s instanceof Pe?s:new Pe(Ue?"Pas de réponse du serveur.":"Serveur injoignable.","network")}if(!a)throw new Pe("Pas de réponse du serveur.","network");if(a.error)throw new Pe(a.error,a.code);return a.data}async function Et(e,n={}){if(!Ue)return null;try{return await(await fetch(`https://${is}/${e}`,{method:"POST",headers:{"Content-Type":"application/json; charset=UTF-8"},body:JSON.stringify(n)})).json()}catch{return null}}async function ls(e,n){let a=await fetch(`${os}/api/orion/auth/login`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({handle:e,password:n})}),s=await a.json().catch(()=>({}));if(!a.ok||!s.token)throw new Pe(s.error||"Identifiants incorrects.","auth");return mt.token=s.token,s}function cs(){mt.token="",dn.forEach(e=>e())}var Wn=pt.bind(ot),Kn={x:"M6 6l12 12M18 6 6 18",check:"m5 12 5 5 9-10",plus:"M12 5v14M5 12h14",minus:"M5 12h14",search:"M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM20 20l-4-4",inbox:"M4 13l2-8h12l2 8M4 13v6h16v-6M4 13h5l1 2h4l1-2h5",folder:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",file:"M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6",doc:"M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5",pen:"M4 20h4L19 9l-4-4L4 16zM13 7l4 4",user:"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6",users:"M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.5a3 3 0 0 1 0 6M18 14.5c2 .6 3.5 2.3 3.5 5",building:"M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5M9 10h.01M15 10h.01M9 13h.01M15 13h.01",bank:"M3 10h18L12 4zM5 10v8M9 10v8M15 10v8M19 10v8M3 20h18",chart:"M4 20V10M10 20V4M16 20v-7M22 20H2",trend:"M3 17l6-6 4 4 8-8M15 7h6v6",shield:"M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",seal:"M12 2l2.4 2.1 3.2-.4.9 3.1 2.8 1.6-1.2 3 1.2 3-2.8 1.6-.9 3.1-3.2-.4L12 22l-2.4-2.1-3.2.4-.9-3.1-2.8-1.6 1.2-3-1.2-3 2.8-1.6.9-3.1 3.2.4z",scale:"M12 3v18M5 21h14M4 8h16M7 8l-3 7h6zM17 8l-3 7h6z",coins:"M9 8c3.9 0 7-1.3 7-3s-3.1-3-7-3-7 1.3-7 3 3.1 3 7 3zM2 5v4c0 1.7 3.1 3 7 3M2 9v4c0 1.7 3.1 3 7 3M2 13v4c0 1.7 3.1 3 7 3M15 12c3.9 0 7-1.3 7-3M22 9v10c0 1.7-3.1 3-7 3s-7-1.3-7-3v-6",receipt:"M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3",calendar:"M4 6h16v15H4zM4 10h16M8 3v5M16 3v5",clock:"M12 7v5l3 2M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z",bell:"M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0",mail:"M3 6h18v12H3zM3 7l9 7 9-7",chat:"M4 4h16v12H7l-3 3z",note:"M5 3h10l4 4v14H5zM15 3v4h4M8 12h8M8 16h6",pin:"M12 21s-7-6.2-7-12a7 7 0 1 1 14 0c0 5.8-7 12-7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",lock:"M6 11h12v10H6zM8 11V7a4 4 0 1 1 8 0v4",unlock:"M6 11h12v10H6zM8 11V7a4 4 0 0 1 7.5-2",eye:"M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",eyeOff:"M3 3l18 18M10.6 10.6a3 3 0 0 0 4.2 4.2M9.9 5.2A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7c1.6 0 3-.4 4.3-1",monitor:"M3 4h18v12H3zM8 20h8M12 16v4",tablet:"M6 2h12a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2",settings:"M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",power:"M12 3v9M6.3 6.3a8 8 0 1 0 11.4 0",logout:"M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11",home:"M3 11 12 4l9 7v9H3zM9 20v-6h6v6",grid:"M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",menu:"M4 6h16M4 12h16M4 18h16",back:"M15 6l-6 6 6 6",next:"M9 6l6 6-6 6",down:"M6 9l6 6 6-6",up:"M6 15l6-6 6 6",max:"M5 5h14v14H5z",min:"M5 18h14",restore:"M8 8h11v11H8zM5 16V5h11",alert:"M12 3 2 21h20zM12 10v4M12 17h.01",info:"M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 11v5M12 8h.01",flag:"M5 21V4M5 4h11l-2 4 2 4H5",link:"M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1",download:"M12 3v12M7 10l5 5 5-5M4 21h16",upload:"M12 21V9M7 14l5-5 5 5M4 3h16",print:"M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z",trash:"M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14",refresh:"M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7",send:"M4 12 20 4l-6 16-3-7z",star:"M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",target:"M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zM12 12h.01",magnifier:"M10 4a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM21 21l-6.5-6.5M8 10h4M10 8v4",briefcase:"M3 8h18v12H3zM8 8V5h8v3M3 13h18",wifi:"M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01",wifiOff:"M3 3l18 18M8.5 16a5 5 0 0 1 7 0M5 12.5a10 10 0 0 1 5-2.7M2 9a15 15 0 0 1 5.5-3.3M14 9.6a10 10 0 0 1 5 2.9M17.5 6.2A15 15 0 0 1 22 9M12 19.5h.01",network:"M12 3v6M5 21v-4h14v4M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 15v2",cast:"M3 8V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6M3 12a8 8 0 0 1 8 8M3 16a4 4 0 0 1 4 4M3 20h.01",megaphone:"M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1zM17 9a4 4 0 0 1 0 6",hand:"M8 13V5a1.5 1.5 0 0 1 3 0v6M11 10V4a1.5 1.5 0 0 1 3 0v6M14 10V5.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7 6 6 0 0 1-5-3l-2.6-4.4a1.5 1.5 0 0 1 2.6-1.5L8 15",gavel:"M14 4l6 6M4 20l8-8M11 7l6 6M9 9l6-6 6 6-6 6zM3 21h8",tasks:"M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"};function ne({name:e,size:n=18,stroke:a=1.8,style:s,title:i}){let r=Kn[e]||Kn.info;return Wn`<svg viewBox="0 0 24 24" width=${n} height=${n} fill="none" stroke="currentColor" stroke-width=${a}
    stroke-linecap="round" stroke-linejoin="round" style=${s} aria-hidden=${i?void 0:"true"}>${i?Wn`<title>${i}</title>`:null}<path d=${r} /></svg>`}var fl=Object.keys(Kn);function ye({size:e=34,text:n="GOVERNMENT OF SAN ANDREAS"}){let a="sealpath"+e;return Wn`<svg class="seal" viewBox="0 0 100 100" width=${e} height=${e} aria-hidden="true">
    <circle cx="50" cy="50" r="48" fill="#0B1628" stroke="#D4AF37" stroke-width="2.5" />
    <circle cx="50" cy="50" r="38" fill="none" stroke="#D4AF37" stroke-width="1" />
    <defs><path id=${a} d="M50,50 m-42,0 a42,42 0 1,1 84,0 a42,42 0 1,1 -84,0" /></defs>
    <text font-size="7.2" fill="#D4AF37" font-family="Georgia,serif" letter-spacing="1.6"><textPath href=${"#"+a}>${n} • DEPT. OF FINANCE •</textPath></text>
    <path d="M50 24 l5 10 11 1.6-8 7.8 1.9 11L50 49.2 40.1 54.4 42 43.4l-8-7.8L45 34z" fill="#D4AF37" />
    <path d="M30 62h40M33 67h34M36 72h28" stroke="#D4AF37" stroke-width="2.2" stroke-linecap="round" />
  </svg>`}var le=pt.bind(ot),vt=["var(--c1)","var(--c2)","var(--c3)","var(--c4)","var(--c5)","var(--c6)"],Qn=new Intl.NumberFormat("fr-FR",{maximumFractionDigits:1}),$n=e=>{let n=Math.abs(e);return n>=1e6?Qn.format(e/1e6)+" M":n>=1e3?Qn.format(e/1e3)+" k":Qn.format(e)};function Wi(e,n,a=4){e===n&&(n=e+1);let s=n-e,i=s/a,r=10**Math.floor(Math.log10(i)),u=[1,2,2.5,5,10].map(o=>o*r).find(o=>s/o<=a)||10*r,c=Math.floor(e/u)*u,$=Math.ceil(n/u)*u,l=[];for(let o=c;o<=$+u/2;o+=u)l.push(+o.toFixed(10));return l}function de({labels:e=[],series:n=[],height:a=220,format:s=$n,zero:i=!0}){let[r,u]=h(null),c=640,$=a,l=52,o=12,v=12,d=26,m=n.flatMap(M=>M.values).filter(Number.isFinite);if(!m.length||e.length<1)return le`<div class="empty">Pas encore de données.</div>`;let g=Wi(i?Math.min(0,...m):Math.min(...m),Math.max(...m)),y=g[0],_=g[g.length-1],T=M=>l+(e.length===1?(c-l-o)/2:M/(e.length-1)*(c-l-o)),C=M=>v+(1-(M-y)/(_-y||1))*($-v-d),j=Math.ceil(e.length/8);return le`<div style="position:relative">
    <svg viewBox=${`0 0 ${c} ${$}`} width="100%" style="display:block" onMouseLeave=${()=>u(null)}>
      ${g.map(M=>le`<g><line x1=${l} x2=${c-o} y1=${C(M)} y2=${C(M)} stroke="var(--line)" /><text x=${l-6} y=${C(M)+4} text-anchor="end" font-size="10.5" fill="var(--faint)">${$n(M)}</text></g>`)}
      ${e.map((M,q)=>q%j===0?le`<text x=${T(q)} y=${$-7} text-anchor="middle" font-size="10.5" fill="var(--faint)">${M}</text>`:null)}
      ${n.map((M,q)=>{let J=M.values.map((K,ge)=>Number.isFinite(K)?`${T(ge)},${C(K)}`:null).filter(Boolean).join(" ");return le`<polyline points=${J} fill="none" stroke=${M.color||vt[q%6]} stroke-width="2" stroke-dasharray=${M.dashed?"5 4":""} stroke-linejoin="round" />`})}
      ${r!==null?le`<line x1=${T(r)} x2=${T(r)} y1=${v} y2=${$-d} stroke="var(--line-strong)" />`:null}
      ${r!==null?n.map((M,q)=>Number.isFinite(M.values[r])?le`<circle cx=${T(r)} cy=${C(M.values[r])} r="3.5" fill=${M.color||vt[q%6]} />`:null):null}
      ${e.map((M,q)=>le`<rect x=${T(q)-(c-l-o)/Math.max(1,e.length-1)/2} y=${v} width=${(c-l-o)/Math.max(1,e.length-1)} height=${$-v-d} fill="transparent" onMouseEnter=${()=>u(q)} />`)}
    </svg>
    ${n.length>1?le`<div class="row wrap" style="gap:14px;font-size:12px;margin-top:4px">${n.map((M,q)=>le`<span class="row" style="gap:6px"><i style=${`width:12px;height:3px;background:${M.color||vt[q%6]};display:inline-block`}></i>${M.label}</span>`)}</div>`:null}
    ${r!==null?le`<div class="card" style=${"position:absolute;top:0;right:0;padding:6px 10px;font-size:12px;pointer-events:none"}>
      <div class="faint">${e[r]}</div>${n.map(M=>le`<div>${M.label} : <b class="num">${Number.isFinite(M.values[r])?s(M.values[r]):"—"}</b></div>`)}</div>`:null}
  </div>`}function He({items:e=[],format:n=$n,max:a}){if(!e.length)return le`<div class="empty">Pas encore de données.</div>`;let s=a||Math.max(...e.map(i=>Math.abs(i.value)||0))||1;return le`<div class="col" style="gap:7px">${e.map((i,r)=>le`<div>
    <div class="row between" style="font-size:12.5px"><span class="ellipsis">${i.label}</span><span class="num">${n(i.value)}${i.note?le` <span class="faint">${i.note}</span>`:null}</span></div>
    <div style="height:7px;background:var(--bg-2);border-radius:4px;overflow:hidden"><div style=${`height:100%;width:${Math.max(1,Math.abs(i.value)/s*100)}%;background:${i.color||(i.value<0?"var(--bad)":vt[r%6])}`}></div></div>
  </div>`)}</div>`}function jt({items:e=[],size:n=150,format:a=$n}){let s=e.reduce((u,c)=>u+Math.max(0,c.value||0),0);if(!s)return le`<div class="empty">Pas encore de données.</div>`;let i=0,r=15.915;return le`<div class="row" style="gap:16px;align-items:center">
    <svg viewBox="0 0 42 42" width=${n} height=${n}>${e.map((u,c)=>{let $=Math.max(0,u.value)/s*100,l=25-i;return i+=$,le`<circle cx="21" cy="21" r=${r} fill="none" stroke=${vt[c%6]} stroke-width="6" stroke-dasharray=${`${$} ${100-$}`} stroke-dashoffset=${l}><title>${u.label} : ${a(u.value)}</title></circle>`})}</svg>
    <div class="col" style="gap:4px;font-size:12.5px">${e.map((u,c)=>le`<span class="row" style="gap:7px"><i style=${`width:10px;height:10px;border-radius:2px;background:${vt[c%6]};display:inline-block`}></i>${u.label} <b class="num">${Math.round(u.value/s*100)} %</b></span>`)}</div>
  </div>`}function Nt({value:e=0,label:n="",invert:a=!1,size:s=120}){let i=Math.max(0,Math.min(100,Number(e)||0)),r=a?100-i:i,u=r>=75?"var(--ok)":r>=50?"var(--warn)":"var(--bad)",c=i/100*Math.PI,$=40,l=50-$*Math.cos(c),o=50-$*Math.sin(c);return le`<svg viewBox="0 0 100 60" width=${s} height=${s*.6}>
    <path d="M10 50 A40 40 0 0 1 90 50" fill="none" stroke="var(--bg-2)" stroke-width="9" stroke-linecap="round" />
    <path d=${`M10 50 A40 40 0 0 1 ${l.toFixed(2)} ${o.toFixed(2)}`} fill="none" stroke=${u} stroke-width="9" stroke-linecap="round" />
    <text x="50" y="47" text-anchor="middle" font-size="17" font-weight="700" fill="var(--text)">${Math.round(i)}</text>
    ${n?le`<text x="50" y="58" text-anchor="middle" font-size="7.5" fill="var(--faint)">${n}</text>`:null}
  </svg>`}var t=pt.bind(ot);var Ki=new Intl.NumberFormat("fr-FR"),x=e=>e==null||Number.isNaN(Number(e))?"—":`${Ki.format(Math.round(Number(e)))} $`,Se=(e,n=0)=>e==null||Number.isNaN(Number(e))?"—":new Intl.NumberFormat("fr-FR",{maximumFractionDigits:n,minimumFractionDigits:n}).format(Number(e)),me=(e,n=1)=>e==null||!Number.isFinite(Number(e))?"—":`${Se(Number(e)*100,n)} %`,O=e=>e?new Date(typeof e=="string"&&/^\d{4}-\d{2}-\d{2}$/.test(e)?e+"T12:00:00":Number(e)||e).toLocaleDateString("fr-FR"):"—",L=e=>e?new Date(Number(e)||e).toLocaleString("fr-FR",{dateStyle:"short",timeStyle:"short"}):"—";function ce(e){if(!e)return"—";let n=Math.round((Date.now()-Number(e))/1e3);return n<60?"à l'instant":n<3600?`il y a ${Math.floor(n/60)} min`:n<86400?`il y a ${Math.floor(n/3600)} h`:n<7*86400?`il y a ${Math.floor(n/86400)} j`:O(e)}var se=(...e)=>e.filter(Boolean).join(" "),ze=Va(null),ee=()=>Za(ze);function te(e,n){return e?!n||n==="any"||n==="citizen"?!0:Array.isArray(n)?n.some(a=>te(e,a)):n==="boss"?!!e.boss:n==="gov"?!!e.service||e.governor:n==="mcca"?e.mcca||e.governor:n.startsWith("mcca.")?e.governor||e.mcca&&!!(e.perms||{})[n.slice(5)]:n.startsWith("service.")?e.governor||!!e.service&&!!(e.service.perms||{})[n.slice(8)]:n==="staff"?e.mcca||e.judge||e.governor:!!e[n]:!1}function S(e,n={},a=[]){let[s,i]=h({data:null,error:null,loading:!!e}),r=xe(0),u=Gn(async()=>{if(!e){i({data:null,error:null,loading:!1});return}let c=++r.current;i($=>({...$,loading:!0,error:null}));try{let $=await A(e,n);c===r.current&&i({data:$,error:null,loading:!1})}catch($){c===r.current&&i({data:null,error:$.message||String($),loading:!1})}},[e,JSON.stringify(n)]);return H(()=>{u()},[u,...a]),{...s,reload:u,setData:c=>i($=>({...$,data:typeof c=="function"?c($.data):c}))}}function E(){let[e,n]=h(!1);return[Gn(async(s,i)=>{n(!0);try{let r=await s();return i&&$e(i,"ok"),r}catch(r){$e(r.message||String(r),"bad");return}finally{n(!1)}},[]),e]}var pn=null;function $e(e,n=""){pn&&pn({text:e,kind:n,id:Math.random()})}function bt(){let[e,n]=h([]);return H(()=>(pn=a=>{n(s=>[...s.slice(-4),a]),setTimeout(()=>n(s=>s.filter(i=>i.id!==a.id)),4200)},()=>{pn=null}),[]),t`<div class="toasts">${e.map(a=>t`<div key=${a.id} class=${se("toast",a.kind)}>${a.text}</div>`)}</div>`}function p({kind:e="",size:n="",icon:a,children:s,busy:i,...r}){return t`<button type="button" class=${se("btn",e,n)} disabled=${i||r.disabled} ...${r}>
    ${i?t`<span class="spinner" style="width:13px;height:13px"></span>`:a?t`<${ne} name=${a} />`:null}${s}</button>`}function f({label:e,hint:n,error:a,children:s,style:i}){return t`<div class="field" style=${i}>${e?t`<label>${e}</label>`:null}${s}${a?t`<div class="err">${a}</div>`:n?t`<div class="hint">${n}</div>`:null}</div>`}var z=e=>t`<input class="input" ...${e} />`,U=e=>t`<textarea class="textarea" ...${e}></textarea>`;function R({options:e=[],placeholder:n,...a}){return t`<select class="select" ...${a}>
    ${n!==void 0?t`<option value="">${n}</option>`:null}
    ${e.map(s=>typeof s=="object"?t`<option value=${s.value}>${s.label}</option>`:t`<option value=${s}>${s}</option>`)}
  </select>`}var X=({label:e,checked:n,onChange:a})=>t`<label class="check"><input type="checkbox" checked=${n} onChange=${s=>a(s.currentTarget.checked)} />${e}</label>`;function b({title:e,actions:n,children:a,class:s,flush:i,style:r}){return t`<section class=${se("card",i&&"flush",s)} style=${r}>
    ${e||n?t`<div class="row between" style=${i?"padding:12px 14px 0":""}><h3 class="card-title" style="margin:0">${e}</h3>${n?t`<div class="row">${n}</div>`:null}</div>`:null}
    ${e||n?t`<div style="height:10px"></div>`:null}
    ${a}
  </section>`}function D({title:e,sub:n,actions:a,children:s}){return t`<div class="page">
    <div class="page-head"><div><h1>${e}</h1>${n?t`<div class="sub">${n}</div>`:null}</div>${a?t`<div class="row wrap">${a}</div>`:null}</div>
    ${s}
  </div>`}function N({label:e,value:n,delta:a,tone:s,hint:i}){return t`<div class="card stat"><div class="l">${e}</div><div class=${se("v",s)}>${n}</div>${a?t`<div class=${se("d",a.tone)}>${a.text}</div>`:null}${i?t`<div class="d faint">${i}</div>`:null}</div>`}var k=({tone:e="",children:n})=>t`<span class=${se("badge",e)}>${n}</span>`;function P({columns:e,rows:n,onRow:a,selected:s,empty:i="Aucun élément.",rowKey:r="id",maxHeight:u}){return!n||!n.length?t`<${B} text=${i} />`:t`<div class="table-wrap" style=${u?`max-height:${u}px`:""}><table class="table">
    <thead><tr>${e.map(c=>t`<th class=${c.num?"num":""} style=${c.width?`width:${c.width}`:""}>${c.label}</th>`)}</tr></thead>
    <tbody>${n.map((c,$)=>t`<tr key=${c[r]??$} class=${se(a&&"click",s&&c[r]===s&&"sel")} onClick=${a?()=>a(c):void 0}>
      ${e.map(l=>t`<td class=${l.num?"num":""}>${l.render?l.render(c):c[l.key]??"—"}</td>`)}
    </tr>`)}</tbody>
  </table></div>`}var B=({text:e="Rien à afficher.",icon:n="inbox"})=>t`<div class="empty"><${ne} name=${n} />${e}</div>`,Ce=({text:e="Chargement…"})=>t`<div class="loading"><span class="spinner"></span>${e}</div>`,Ge=({error:e,onRetry:n})=>t`<div class="alert bad row between"><span>${e}</span>${n?t`<${p} size="sm" onClick=${n}>Réessayer</${p}>`:null}</div>`;function w({state:e,children:n,empty:a}){return e.loading&&!e.data?t`<${Ce} />`:e.error?t`<${Ge} error=${e.error} onRetry=${e.reload} />`:a&&(!e.data||Array.isArray(e.data)&&!e.data.length)?t`<${B} text=${a} />`:n(e.data)}function W({tabs:e,value:n,onChange:a}){return t`<div class="tabs">${e.map(s=>t`<button class=${s.id===n?"on":""} onClick=${()=>a(s.id)}>${s.label}${s.count?t` <span class="badge gold">${s.count}</span>`:null}</button>`)}</div>`}function I({title:e,onClose:n,children:a,footer:s,wide:i}){return H(()=>{let r=u=>{u.key==="Escape"&&n&&n()};return window.addEventListener("keydown",r),()=>window.removeEventListener("keydown",r)},[n]),t`<div class="modal-bg" onMouseDown=${r=>{r.target===r.currentTarget&&n&&n()}}>
    <div class=${se("modal",i&&"wide")}>
      <div class="modal-head"><h2>${e}</h2>${n?t`<${p} kind="ghost" size="sm" icon="x" onClick=${n} />`:null}</div>
      <div class="modal-body">${a}</div>
      ${s?t`<div class="modal-foot">${s}</div>`:null}
    </div></div>`}var mn=null;function F(e,n="",{danger:a=!1,okLabel:s="Confirmer",input:i=null}={}){return new Promise(r=>{mn?mn({title:e,text:n,danger:a,okLabel:s,input:i,resolve:r}):r(window.confirm(e))})}function ft(){let[e,n]=h(null),[a,s]=h("");if(H(()=>(mn=u=>{s(""),n(u)},()=>{mn=null}),[]),!e)return null;let i=u=>{e.resolve(u),n(null)},r=!!e.input;return t`<${I} title=${e.title} onClose=${()=>i(r?null:!1)} footer=${t`
    <${p} onClick=${()=>i(r?null:!1)}>Annuler</${p}>
    <${p} kind=${e.danger?"danger":"primary"} disabled=${r&&e.input.required&&!a.trim()} onClick=${()=>i(r?a.trim():!0)}>${e.okLabel}</${p}>`}>
    ${e.text?t`<div>${e.text}</div>`:null}
    ${r?t`<${f} label=${e.input.label}><${U} value=${a} onInput=${u=>s(u.currentTarget.value)} placeholder=${e.input.placeholder||""} /></${f}>`:null}
  </${I}>`}var Y=({items:e})=>t`<dl class="kv">${e.filter(Boolean).map(([n,a])=>t`<dt>${n}</dt><dd>${a??"—"}</dd>`)}</dl>`;function Z({value:e,onInput:n,placeholder:a="Rechercher…",style:s}){return t`<div style=${`position:relative;${s||""}`}><span style="position:absolute;left:9px;top:8px;opacity:.6"><${ne} name="search" size=${16} /></span>
    <input class="input" style="padding-left:32px" value=${e} onInput=${i=>n(i.currentTarget.value)} placeholder=${a} /></div>`}function V({status:e,map:n}){let s=(n||Qi)[e]||[e,""];return t`<${k} tone=${s[1]}>${s[0]}</${k}>`}var Qi={draft:["Brouillon",""],submitted:["Déposé","info"],review:["En instruction","gold"],missing:["Pièces manquantes","warn"],accepted:["Accepté","ok"],refused:["Refusé","bad"],closed:["Clos",""],pending:["En attente","warn"],paid:["Payé","ok"],active:["Actif","ok"],expired:["Expiré",""],revoked:["Révoqué","bad"],open:["Ouvert","info"],done:["Terminé","ok"],failed:["Échec","bad"],signed:["Signé","ok"],validated:["Validé","ok"],cancelled:["Annulé",""]};function ie({href:e,children:n}){return e?t`<a href=${e} onClick=${s=>{s.preventDefault(),typeof window.invokeNative=="function"?window.invokeNative("openUrl",e):window.open(e,"_blank","noopener")}} rel="noopener noreferrer">${n||e.replace(/^https:\/\//,"").slice(0,48)}</a>`:"—"}var vn=new Map;function G(e){if(vn.has(e.id))throw new Error(`app déjà enregistrée : ${e.id}`);vn.set(e.id,{devices:["pc","tablet","web"],group:"system",order:50,need:"any",...e})}var _e=e=>vn.get(e),gt={citizen:"Mon espace citoyen",business:"Espace entreprise",service:"Mon service",mcca:"M.C.C.A — Pôle finance",justice:"Justice",gov:"Gouvernement",system:"Système"};function yt(e){return e?[...vn.values()].filter(n=>n.devices.includes(e.device)&&te(e.role,n.need)).sort((n,a)=>n.order-a.order||n.title.localeCompare(a.title)):[]}var us="Le mot de passe du site se change en jeu (tablette ou poste) : votre personnage y est authentifié par le serveur.";function Yi(){let e=ee(),[n,a]=h(""),[s,i]=h(""),[r,u]=E(),c=e.device!=="web",$=async()=>{if(n!==s)return r(async()=>{throw new Error("Les deux mots de passe ne correspondent pas.")});let o=await r(()=>A("account.setWebPassword",{password:n}),"Accès au site activé.");return o&&(a(""),i(""),e.refresh&&e.refresh()),o},l=e.role;return t`<${D} title="Mon compte" sub="Compte lié à votre personnage, créé automatiquement.">
    <div class="grid c2">
      <${b} title="Identité">
        <${Y} items=${[["Nom",l.name],["Identifiant du site",t`<code class="mono gold">${e.account.handle}</code>`],["Métier",l.job||"—"],["Grade",l.gradeLabel||"—"],["Habilitations",t`<span class="row wrap" style="gap:5px">${[t`<${k}>Citoyen</${k}>`,l.boss&&t`<${k} tone="info">Direction · ${l.boss.label}</${k}>`,l.service&&t`<${k} tone="gold">${l.service.label}</${k}>`,l.governor&&t`<${k} tone="gold">Gouverneur</${k}>`,l.judge&&t`<${k} tone="info">Magistrat</${k}>`].filter(Boolean)}</span>`]]} />
      </${b}>
      <${b} title="Accès au site web">
        <div class="col">
          <div class=${e.account.webAccess?"alert ok":"alert info"}>${e.account.webAccess?"Accès au site actif.":"L'accès au site n'est pas encore activé."}
            ${" "}Connectez-vous avec l'identifiant <b class="mono">${e.account.handle}</b>.</div>
          ${c?t`
            <${f} label="Nouveau mot de passe" hint="8 caractères minimum. Il remplace l'ancien et déconnecte les autres sessions."><${z} type="password" value=${n} onInput=${o=>a(o.currentTarget.value)} /></${f}>
            <${f} label="Confirmer"><${z} type="password" value=${s} onInput=${o=>i(o.currentTarget.value)} /></${f}>
            <div class="row end">
              ${e.account.webAccess?t`<${p} kind="danger" busy=${u} onClick=${()=>r(()=>A("account.revokeWeb"),"Accès au site révoqué.").then(()=>e.refresh&&e.refresh())}>Révoquer l'accès</${p}>`:null}
              <${p} kind="primary" busy=${u} disabled=${n.length<8} onClick=${$}>${e.account.webAccess?"Changer le mot de passe":"Activer l'accès"}</${p}>
            </div>`:t`<div class="muted">${us}</div>`}
        </div>
      </${b}>
    </div>
  </${D}>`}function Xi(){let[e,n]=h(""),a=S("audit.list",{q:e},[e]);return t`<${D} title="Journal d'audit" sub="Toutes les actions sensibles, horodatées." actions=${t`<${Z} value=${e} onInput=${n} />`}>
    <${b} flush><${w} state=${a}>${s=>t`<${P} maxHeight=${640} rows=${s} columns=${[{key:"created_at",label:"Date",render:i=>L(i.created_at),width:"130px"},{key:"actor_name",label:"Agent",render:i=>t`<div>${i.actor_name}</div><div class="faint" style="font-size:11.5px">${i.actor_grade} · ${i.device}</div>`},{key:"action",label:"Action",render:i=>t`<code class="mono">${i.action}</code>`},{key:"target",label:"Cible"},{key:"details",label:"Détails",render:i=>t`<span class="muted" style="font-size:12.5px">${i.details}</span>`}]} />`}</${w}></${b}>
  </${D}>`}G({id:"base.account",title:"Mon compte",icon:"user",group:"system",need:"any",order:900,component:Yi,size:[760,520]});G({id:"base.audit",title:"Journal d'audit",icon:"clock",group:"system",need:"mcca.logs",devices:["pc","web"],order:910,component:Xi});var De=["","lundi","mardi","mercredi","jeudi","vendredi","samedi","dimanche"];var he=(e,n=0)=>Number.isFinite(Number(e))&&e!==null&&e!==""?Number(e):n;function Zi(e,n){e=Math.max(0,Math.floor(he(e)));let a=0,s=0;for(let i of n||[]){let r=i&&i.upto!==null&&i.upto!==void 0&&i.upto!==""?Number(i.upto):null,u=r===null?e:Math.min(e,r);if(u>s&&(a+=(u-s)*he(i&&i.rate)/100),r===null||e<=r)break;s=r}return Math.floor(a+.5)}function ht(e,n={},{donationCap:a=.6,linked:s=!1}={}){let i=Math.floor(he(e.revenue)),r=Math.floor(he(e.charges)),u=Math.floor(he(e.nondeductible)),c=Math.floor(he(e.donation)),$=r-u,l=i-$,o=Math.floor(Math.max(0,l)*he(a,.6)),v=s?0:Math.max(0,Math.min(c,o)),d=Math.max(0,l-v),m=n.mode==="progressive"?"progressive":"flat",g,y;return m==="progressive"?(g=Zi(d,n.brackets),y=d>0?g/d:0):(y=he(n.rate,.5),g=Math.floor(d*y+.5)),{deductible:$,before:l,cap:o,kept:v,excess:c-v,taxable:d,tax:g,mode:m,rate:Math.round(y*1e6)/1e6,linked:!!s}}function $s(e){if(!e)return 0;let n=e.base_paid?0:Math.max(0,he(e.tax)+he(e.surcharge)-he(e.plan_paid));return Math.max(0,n+he(e.redress_due))}function ds(e,n){if(e)return Array.isArray(e)?e[n-1]:e[n]??e[String(n)]}function ps({evaded:e,level:n,levels:a,grace:s=!1,recidive:i=!1}){let r=he(ds(a,n));s&&n<=2&&(r=he(ds(a,1)));let u=Math.floor(Math.max(0,e)*r+.5)*(i?2:1);return{rate:r,penalty:u}}function ms(e){let n=0;return(e||[]).map(a=>{let s=a.upto===null||a.upto===void 0||a.upto===""?null:Number(a.upto),i={from:n,to:s,rate:he(a.rate)};return s!==null&&(n=s),i})}function be(e){let n=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(e||""));return n?`semaine du ${n[3]}/${n[2]}/${n[1]}`:String(e||"—")}var vs={declared:["À payer","warn"],paying:["Paiement en cours","info"],paid:["Payé","ok"],reset:["Remis à zéro",""],missing:["Non déclaré","bad"]};function bs(e){return e?e.missing&&e.status!=="reset"?e.status==="paid"?"missing_paid":"missing":e.status:"none"}function Ae({kind:e,refId:n,label:a="Projeter",size:s="sm"}){let i=ee(),[r,u]=E();return!i||i.device!=="pc"||!e||!n?null:t`<${p} size=${s} icon="cast" busy=${u} title="Afficher sur l'écran visiteur"
    onClick=${()=>r(()=>A("devices.mirror.project",{kind:e,refId:String(n)}),"Affiché sur l'écran visiteur.")}>${a}</${p}>`}var we=(e,n=2)=>`${(Math.round((Number(e)||0)*100*10**n)/10**n).toLocaleString("fr-FR")} %`,bn=e=>/^\d+$/.test(String(e??"").trim()),ct=e=>e?`${e.slice(8,10)}/${e.slice(5,7)}`:"—";function ut({d:e}){if(!e)return t`<${k} tone="bad">Non déclaré</${k}>`;let n=bs(e);if(n==="missing")return t`<${k} tone="bad">Non déclaré${Number(e.surcharge)?` · ${x(e.surcharge)}`:""}</${k}>`;if(n==="missing_paid")return t`<${k} tone="warn">Amende payée, à déclarer</${k}>`;let[a,s]=vs[e.status]||[e.status,""];return t`<span class="row" style="gap:5px">
    <${k} tone=${s}>${e.status==="declared"&&e.base_paid?"Redressement à payer":a}</${k}>
    ${e.procedure_flag?t`<${k} tone="bad">Procédure</${k}>`:null}
    ${e.late?t`<${k} tone="warn">Tardive</${k}>`:null}
  </span>`}function Je({s:e,compact:n}){return e?e.mode!=="progressive"?t`<div class="row between"><span>Taux unique sur le bénéfice imposable</span><b class="num gold">${we(e.rate)}</b></div>`:t`<div class="col" style="gap:6px">
    <${P} rows=${ms(e.brackets).map((a,s)=>({id:s,...a}))} columns=${[{key:"from",label:"Tranche de bénéfice",render:a=>a.to===null?`Au-delà de ${x(a.from)}`:`${x(a.from)} à ${x(a.to)}`},{key:"rate",label:"Taux",num:!0,render:a=>`${a.rate} %`}]} />
    ${n?null:t`<div class="faint" style="font-size:12px">Barème progressif : chaque tranche de bénéfice imposable est taxée à son propre taux.</div>`}
  </div>`:null}function We({s:e}){if(!e)return null;let n=e.lateFee,a=e.missingFine;return t`<${Y} items=${[["Jour de déclaration",t`Chaque <b>${De[e.day]}</b>, pour la semaine écoulée`],n?["Retard de paiement",`+${n.firstRate} % le lendemain, puis +${n.dailyRate} % par jour (plafond ${n.maxRate} %)`]:["Retard de paiement","Aucune majoration"],a&&a.enabled!==!1?["Défaut de déclaration",`${x(a.perDay)} par jour de retard${a.maxDays?` (${a.maxDays} jours max.)`:""}, procédure après ${a.procedureAfter} jours`]:["Défaut de déclaration","Pas d'amende"],["Dons aux associations",`Déductibles dans la limite de ${we(e.donationCap??.6,0)} du bénéfice avant don ; jamais si l'association est dirigée par la direction de l'entreprise`]]} />`}function fn({value:e,onChange:n,associations:a=[],terms:s,donationCap:i,disabled:r}){let u=l=>o=>n({...e,[l]:o.currentTarget.value}),c=bn(e.nondeductible)&&bn(e.charges)&&Number(e.nondeductible)>Number(e.charges)?"Ne peut pas dépasser le total des charges.":null,$=l=>e[l]!==""&&e[l]!==void 0&&!bn(e[l])?"Nombre entier positif uniquement.":null;return t`<div class="col" style="gap:10px">
    <div class="grid c3">
      <${f} label="Chiffre d'affaires ($)" error=${$("revenue")}><${z} inputmode="numeric" value=${e.revenue} onInput=${u("revenue")} placeholder="0" disabled=${r} /></${f}>
      <${f} label="Total des charges ($)" error=${$("charges")}><${z} inputmode="numeric" value=${e.charges} onInput=${u("charges")} placeholder="0" disabled=${r} /></${f}>
      <${f} label="Dont non déductibles ($)" error=${$("nondeductible")||c}><${z} inputmode="numeric" value=${e.nondeductible} onInput=${u("nondeductible")} placeholder="0" disabled=${r} /></${f}>
    </div>
    <div class="grid c2">
      <${f} label="Don à une association (facultatif)">
        <${R} value=${e.assoc||""} onChange=${u("assoc")} disabled=${r||!a.length} placeholder=${a.length?"Aucun don":"Aucune association disponible"}
          options=${a.map(l=>({value:l.id,label:`${l.name}${l.active===!1?" (inactive)":""}${l.linked?" — don non déductible":""}`}))} />
      </${f}>
      <${f} label="Montant du don ($)" error=${$("donation")} hint=${`Déductible jusqu'à ${we(i??.6,0)} du bénéfice avant don.`}>
        <${z} inputmode="numeric" value=${e.donation} onInput=${u("donation")} placeholder="0" disabled=${r||!e.assoc} />
      </${f}>
    </div>
  </div>`}function gn(e,n=[]){let a={revenue:String(e.revenue??"").trim(),charges:String(e.charges??"").trim(),nondeductible:String(e.nondeductible??"").trim()||"0",donation:String(e.donation??"").trim()||"0"};if(!a.revenue||!a.charges)return{error:"Renseignez le chiffre d'affaires et le total des charges."};if(![a.revenue,a.charges,a.nondeductible,a.donation].every(bn))return{error:"Montants invalides : nombres entiers positifs uniquement."};let s={revenue:Number(a.revenue),charges:Number(a.charges),nondeductible:Number(a.nondeductible),donation:Number(a.donation),assoc:e.assoc||null};if(s.nondeductible>s.charges)return{error:"Les charges non déductibles ne peuvent pas dépasser le total des charges."};if(s.donation>0&&!s.assoc)return{error:"Choisissez l'association bénéficiaire du don."};s.assoc||(s.donation=0);let i=n.find(r=>r.id===s.assoc);return{a:s,linked:!!(i&&i.linked),assocName:i?i.name:null}}function Yn({a:e,r:n,assocName:a}){let s=[["Chiffre d'affaires",x(e.revenue)],["Charges déductibles",`− ${x(n.deductible)}`,`${x(e.charges)} de charges dont ${x(e.nondeductible)} non déductibles`],["Bénéfice avant don",x(n.before)],e.donation?["Don retenu",`− ${x(n.kept)}`,n.linked?`Don de ${x(e.donation)} à ${a||"l'association"} non déductible (association liée à la direction)`:n.excess>0?`Don de ${x(e.donation)} plafonné`:a||""]:null,["Bénéfice imposable",x(n.taxable)],["Impôt",x(n.tax),n.mode==="flat"?`Taux unique ${we(n.rate)}`:`Barème progressif (taux effectif ${we(n.rate)})`]].filter(Boolean);return t`<div class="col" style="gap:4px">${s.map(([i,r,u])=>t`<div class="row between" style="border-bottom:1px dashed var(--line);padding:4px 0">
    <span>${i}${u?t`<div class="faint" style="font-size:11.5px">${u}</div>`:null}</span><b class="num">${r}</b></div>`)}</div>`}function eo({d:e,settlements:n=[]}){let a=e.missing,s={revenue:e.revenue,charges:e.charges,nondeductible:e.nondeductible,donation:e.donation},i={deductible:e.deductible,before:e.before_donation,kept:e.donation_kept,excess:e.donation-e.donation_kept,taxable:e.taxable,tax:e.tax,mode:e.mode,rate:e.rate,linked:e.assoc_linked},r=e.due??$s(e);return t`<div class="col" style="gap:10px">
    <div class="row between wrap"><div><b>${e.job_label}</b> · ${be(e.week)}</div><${ut} d=${e} /></div>
    ${a?t`<div class="alert bad">Aucune déclaration n'a été envoyée pour cette semaine : une amende de ${x(e.surcharge)} court par jour de retard.</div>`:t`<${Yn} a=${s} r=${i} assocName=${e.assoc_name} />`}
    <div class="col" style="gap:4px">
      ${!a&&Number(e.surcharge)?t`<div class="row between"><span>Majoration de retard</span><b class="num warn">+ ${x(e.surcharge)}</b></div>`:null}
      ${Number(e.surcharge_waived)?t`<div class="row between"><span>Majoration retirée${e.waive_reason?t` <span class="faint">(${e.waive_reason})</span>`:null}</span><b class="num ok">− ${x(e.surcharge_waived)}</b></div>`:null}
      ${Number(e.redress_due)?t`<div class="row between"><span>Redressement fiscal à payer</span><b class="num bad">+ ${x(e.redress_due)}</b></div>`:null}
      ${Number(e.redress_paid)?t`<div class="row between"><span>Redressement / amende déjà réglés</span><b class="num">${x(e.redress_paid)}</b></div>`:null}
      ${Number(e.paid_total)?t`<div class="row between"><span>Total déjà versé</span><b class="num ok">${x(e.paid_total)}</b></div>`:null}
      <div class="row between" style="font-size:15px;border-top:1px solid var(--line-strong);padding-top:6px"><b>Reste à payer</b><b class="num gold">${x(e.status==="declared"?r:0)}</b></div>
    </div>
    ${e.pay_error&&e.status==="declared"?t`<div class="alert bad">Dernier paiement refusé : ${e.pay_error}</div>`:null}
    ${e.status==="paying"?t`<div class="alert info">Paiement de ${x(e.pay_amount)} en cours d'exécution en jeu.</div>`:null}
    <div class="faint" style="font-size:12px">
      ${a?"Défaut constaté automatiquement":`Déclarée par ${e.declared_name} le ${L(e.declared_at)}`}${e.paid_at&&e.status==="paid"?` · payée le ${L(e.paid_at)}`:""}
      ${e.sheet_url?t` · Comptabilité : <${ie} href=${e.sheet_url}>ouvrir</${ie}>`:null}
    </div>
    ${n.length?t`<div><div class="card-title">Redressements</div><${P} rows=${n} columns=${[{key:"created_at",label:"Date",render:u=>O(u.created_at)},{key:"evaded",label:"Éludé",num:!0,render:u=>x(u.evaded)},{key:"level",label:"Niveau",render:u=>`N${u.level}${u.doubled?" ×2":""}`},{key:"penalty",label:"Amende",num:!0,render:u=>x(u.penalty)},{key:"reason",label:"Motif",render:u=>t`<span class="muted" style="font-size:12px">${u.reason}</span>`}]} /></div>`:null}
  </div>`}function Lt({id:e,onClose:n,footer:a,onChanged:s}){let i=S("tax.declaration",{id:e},[e]);return t`<${I} title="Déclaration fiscale" wide onClose=${n} footer=${t`
      ${i.data?t`<${Ae} kind="tax_summary" refId=${e} />`:null}
      ${i.data&&a?a(i.data.declaration,()=>{i.reload(),s&&s()}):null}
      <${p} onClick=${n}>Fermer</${p}>`}>
    <${w} state=${i}>${r=>t`<${eo} d=${r.declaration} settlements=${r.settlements} />`}</${w}>
  </${I}>`}var Xn=({body:e})=>e?t`<div class="doc-body" style="line-height:1.55" dangerouslySetInnerHTML=${{__html:e}}></div>`:null;var fs={revenue:"",charges:"",nondeductible:"",assoc:"",donation:""},to=/^https:\/\/docs\.google\.com\/spreadsheets\/d\/[\w-]+/;function no({d:e,target:n,lateW:a,onDone:s}){let[i,r]=h(fs),[u,c]=h("form"),[$,l]=E();H(()=>{r(fs),c("form")},[n]);let o=e.associations||[],v=gn(i,o),d=v.a?ht(v.a,e,{donationCap:e.donationCap,linked:v.linked}):null,m=ht({revenue:Number(i.revenue)||0,charges:Number(i.charges)||0,nondeductible:Number(i.nondeductible)||0,donation:i.assoc&&Number(i.donation)||0},e,{donationCap:e.donationCap,linked:v.linked}),g=a&&!a.paid?a.fine:0,y=async()=>{await $(()=>A("tax.boss.declare",{week:n,...v.a}),"Déclaration envoyée.")&&s()};return t`<${b} title=${`Déclarer — ${be(n)}`} actions=${a?t`<${k} tone="bad">En retard</${k}>`:t`<${k} tone="ok">Ouvert aujourd'hui</${k}>`}>
    ${a?t`<div class="alert bad" style="margin-bottom:10px">Cette semaine n'a pas été déclarée à temps. ${a.paid?`L'amende de ${x(a.fine)} est déjà payée : il reste l'impôt à régler.`:`L'amende de ${x(a.fine)} est conservée (elle ne grimpe plus une fois la déclaration envoyée) et s'ajoute à l'impôt.`}</div>`:null}
    ${e.donationBan?t`<div class="alert bad" style="margin-bottom:10px">Dons bloqués jusqu'au ${O(e.donationBan)} (sanction fiscale).</div>`:null}
    ${u==="form"?t`
      <${fn} value=${i} onChange=${r} associations=${o} donationCap=${e.donationCap} />
      <div class="grid c2" style="margin-top:12px">
        <${N} label="Bénéfice imposable" value=${x(m.taxable)} />
        <${N} label=${g?"Impôt + amende":"Impôt à payer"} value=${x(m.tax+g)} tone="gold" hint=${e.mode==="flat"?`Taux unique ${we(e.rate)}`:"Barème progressif"} />
      </div>
      ${v.linked?t`<div class="alert" style="margin-top:10px">L'association choisie est dirigée par la direction de votre entreprise : le don ne sera pas déductible.</div>`:null}
      <div class="row between wrap" style="margin-top:12px">
        <span class="faint" style="font-size:12px">Une seule déclaration par semaine : elle ne pourra plus être modifiée.</span>
        <${p} kind="primary" icon="check" disabled=${!!v.error} title=${v.error||""} onClick=${()=>c("recap")}>Vérifier la déclaration</${p}>
      </div>
      ${v.error&&(i.revenue||i.charges)?t`<div class="faint" style="font-size:12px;margin-top:4px">${v.error}</div>`:null}`:t`
      <div class="card-title">Récapitulatif avant envoi</div>
      <${Yn} a=${v.a} r=${d} assocName=${v.assocName} />
      ${a?t`<div class="row between" style="padding:6px 0"><span>Amende pour défaut de déclaration${a.paid?" (déjà payée)":""}</span><b class="num">${a.paid?"":"+ "}${x(a.fine)}</b></div>`:null}
      <div class="row between" style="font-size:15px;padding-top:6px"><b>Total à payer</b><b class="num gold">${x(d.tax+g)}</b></div>
      <div class="row end" style="margin-top:12px"><${p} onClick=${()=>c("form")}>Modifier</${p}><${p} kind="primary" icon="send" busy=${l} onClick=${y}>Valider et envoyer</${p}></div>`}
  </${b}>`}function ao({d:e,onDone:n}){let[a,s]=h(e.book?e.book.url:""),[i,r]=h(e.book&&e.book.login||""),[u,c]=h(e.book&&e.book.password||""),[$,l]=E(),o=to.test(a.trim()),v=async()=>{await $(()=>A("tax.boss.setBook",{url:a.trim(),login:o?"":i,password:o?"":u}),a.trim()?"Lien de comptabilité enregistré.":"Lien retiré.")&&n()};return t`<${b} title="Comptabilité de l'entreprise" actions=${e.book?t`<${k} tone="ok">Lien enregistré</${k}>`:t`<${k}>Facultatif</${k}>`}>
    <div class="col" style="gap:8px">
      <${f} label="Google Sheets ou site de comptabilité (https)"><${z} value=${a} maxlength="300" placeholder="https://docs.google.com/spreadsheets/d/…" onInput=${d=>s(d.currentTarget.value)} /></${f}>
      ${a.trim()&&!o?t`<div class="grid c2">
        <${f} label="Identifiant du site"><${z} value=${i} maxlength="100" autocomplete="off" onInput=${d=>r(d.currentTarget.value)} /></${f}>
        <${f} label="Mot de passe du site"><${z} value=${u} maxlength="100" autocomplete="off" onInput=${d=>c(d.currentTarget.value)} /></${f}>
      </div>`:null}
      <div class="row between wrap">
        <span class="faint" style="font-size:12px">${e.book?`Modifié le ${O(e.book.set_at)} par ${e.book.set_name}. `:""}Recommandé : il facilite les contrôles. Partagez la feuille en lecture « à toute personne disposant du lien ».</span>
        <div class="row">${e.book?t`<${ie} href=${e.book.url}>Ouvrir</${ie}>`:null}<${p} kind="primary" busy=${l} onClick=${v}>Enregistrer</${p}></div>
      </div>
    </div>
  </${b}>`}function gs({params:e={}}){let n=S("tax.boss.overview",{},[]),[a,s]=h("week"),[i,r]=h(e.id||null),[u,c]=E();H(()=>{e.id&&r(e.id)},[e.id]),H(()=>{if(!n.data||!n.data.paying)return;let l=setTimeout(n.reload,4e3);return()=>clearTimeout(l)},[n.data]);let $=async(l,o)=>{if(!await F("Payer cet impôt ?",`${x(l.due)} seront prélevés sur le compte société et versés à la trésorerie de l'État.`,{okLabel:"Payer"}))return;await u(()=>A("tax.boss.pay",{id:l.id}),"Paiement lancé : il est exécuté en jeu dans quelques instants.")&&(n.reload(),o&&o())};return t`<${D} title="Impôts" sub=${n.data?`${n.data.company} — déclaration hebdomadaire, chaque ${De[n.data.day]}`:"Déclaration hebdomadaire"}
    actions=${t`<${p} size="sm" icon="refresh" onClick=${n.reload}>Actualiser</${p}>`}>
    <${w} state=${n}>${l=>{if(!l.taxable)return t`<${B} text="Votre entreprise n'est pas soumise à l'impôt." />`;let o=l.lateWeeks[0]||null,v=o?o.week:!l.current&&l.open?l.week:null,d=[{key:"week",label:"Semaine",render:m=>be(m.week)},{key:"taxable",label:"Bénéfice imposable",num:!0,render:m=>m.missing?"—":x(m.taxable)},{key:"tax",label:"Impôt",num:!0,render:m=>x(m.tax)},{key:"due",label:"Reste dû",num:!0,render:m=>m.status==="declared"&&m.due?t`<b class="warn">${x(m.due)}</b>`:"—"},{key:"status",label:"État",render:m=>t`<${ut} d=${m} />`},{key:"act",label:"",render:m=>m.status==="declared"&&m.due>0?t`<${p} size="sm" kind="primary" busy=${c} onClick=${g=>{g.stopPropagation(),$(m)}}>Payer</${p}>`:null}];return t`<div class="col" style="gap:12px">
        <div class="grid c4">
          <${N} label="Semaine à déclarer" value=${be(l.week).replace("semaine du ","")} hint=${l.open?"Déclarations ouvertes":`Ouvertes le ${De[l.day]}`} />
          <${N} label="Reste à payer" value=${x(l.dueTotal)} tone=${l.dueTotal?"warn":"ok"} hint=${`${l.unpaid.length} semaine(s)`} />
          <${N} label="Semaines non déclarées" value=${l.lateWeeks.length} tone=${l.lateWeeks.length?"bad":""} />
          <${N} label="Comptabilité" value=${l.book?"Déposée":"Non déposée"} tone=${l.book?"ok":""} />
        </div>
        <${W} value=${a} onChange=${s} tabs=${[{id:"week",label:"Semaine en cours"},{id:"unpaid",label:"À payer",count:l.unpaid.length},{id:"history",label:"Historique"},{id:"books",label:"Comptabilité"},{id:"subsidies",label:"Subventions",count:l.subsidies.filter(m=>m.status==="active").length}]} />
        ${a==="week"?t`<div class="grid c2" style="align-items:start">
          ${v?t`<${no} d=${l} target=${v} lateW=${o} onDone=${n.reload} />`:l.current?t`<${b} title=${`Déclaration — ${be(l.current.week)}`}>
                <div class="col" style="gap:10px"><div class="row between"><${ut} d=${l.current} /><b class="num gold">${x(l.current.status==="declared"?l.current.due:0)}</b></div>
                <div class="row end"><${p} onClick=${()=>r(l.current.id)}>Voir le reçu</${p}>${l.current.status==="declared"&&l.current.due>0?t`<${p} kind="primary" busy=${c} onClick=${()=>$(l.current)}>Payer</${p}>`:null}</div></div>
              </${b}>`:t`<${b} title="Déclarations fermées"><div class="muted">Les déclarations sont ouvertes uniquement le <b>${De[l.day]}</b>, pour la semaine écoulée. Revenez ce jour-là.</div></${b}>`}
          <${b} title="Barème en vigueur"><div class="col" style="gap:10px"><${Je} s=${l} /><${We} s=${l} /></div></${b}>
        </div>`:null}
        ${a==="unpaid"?t`<${b} flush><${P} rows=${l.unpaid} columns=${d} onRow=${m=>r(m.id)} empty="Rien à payer : votre entreprise est à jour." /></${b}>`:null}
        ${a==="history"?t`<${b} flush><${P} rows=${l.history} columns=${d} onRow=${m=>r(m.id)} empty="Aucune déclaration." /></${b}>`:null}
        ${a==="books"?t`<${ao} d=${l} onDone=${n.reload} />`:null}
        ${a==="subsidies"?t`<${b} flush><${P} rows=${l.subsidies} empty="Aucune subvention." columns=${[{key:"number",label:"N°"},{key:"amount",label:"Par semaine",num:!0,render:m=>x(m.amount)},{key:"paid_weeks",label:"Versements",render:m=>`${m.paid_weeks}${m.weeks?` / ${m.weeks}`:""}`},{key:"total_paid",label:"Total reçu",num:!0,render:m=>x(m.total_paid)},{key:"status",label:"État",render:m=>t`<${k} tone=${m.status==="active"?"ok":""}>${m.status==="active"?"En cours":m.status==="done"?"Terminée":"Arrêtée"}</${k}>`}]} /></${b}>`:null}
        ${i?t`<${Lt} id=${i} onClose=${()=>r(null)} onChanged=${n.reload}
          footer=${(m,g)=>m.status==="declared"&&m.due>0?t`<${p} kind="primary" busy=${c} onClick=${()=>$(m,g)}>Payer ${x(m.due)}</${p}>`:null} />`:null}
      </div>`}}</${w}>
  </${D}>`}function ys(){let e=S("tax.rules",{},[]);return t`<${D} title="Règles en vigueur" sub="Barème fiscal et textes publiés par le M.C.C.A">
    <${w} state=${e}>${n=>t`<div class="grid c2" style="align-items:start">
      <${b} title=${n.doc?`${n.doc.title} (version ${n.doc.version})`:"Texte des règles"}>
        ${n.doc?t`<div class="col" style="gap:10px">
          ${n.doc.url?t`<div class="row"><${ie} href=${n.doc.url}>Ouvrir le document PDF</${ie}></div>`:null}
          <${Xn} body=${n.doc.body} />
          <div class="faint" style="font-size:12px">Publié le ${L(n.doc.at)} par ${n.doc.published_name}.</div>
        </div>`:t`<${B} text="Aucun texte publié pour le moment." icon="doc" />`}
      </${b}>
      <div class="col" style="gap:12px">
        <${b} title="Barème en vigueur"><${Je} s=${n} /></${b}>
        <${b} title="Échéances et sanctions"><${We} s=${n} /></${b}>
      </div>
    </div>`}</${w}>
  </${D}>`}function hs({params:e={}}){let n=S("fiscal.docs.inbox",{},[]),[a,s]=h(e.id||null),[i,r]=h("all");H(()=>{e.id&&s(e.id)},[e.id]);let u=async c=>{if(s(c.id),!c.read_at)try{await A("fiscal.docs.read",{id:c.id}),n.setData($=>({...$,unread:Math.max(0,$.unread-1),list:$.list.map(l=>l.id===c.id?{...l,read_at:Date.now()}:l)}))}catch{}};return H(()=>{if(n.data&&a){let c=n.data.list.find($=>$.id===a);c&&!c.read_at&&u(c)}},[n.data&&n.data.list.length,a]),t`<${D} title="Courriers reçus" sub="Documents transmis par le gouvernement à votre entreprise">
    <${w} state=${n}>${c=>{let $=c.list.filter(o=>i==="all"||(i==="unread"?!o.read_at:o.kind===i)),l=c.list.find(o=>o.id===a);return t`<div class="split">
        <${b} flush>
          <div style="padding:10px"><${W} value=${i} onChange=${r} tabs=${[{id:"all",label:"Tous"},{id:"unread",label:"Non lus",count:c.unread}]} /></div>
          ${$.length?t`<div class="list scroll" style="max-height:520px">${$.map(o=>t`<div class=${se("item",o.id===a&&"on")} onClick=${()=>u(o)}>
            <div class="row between"><b class="ellipsis" style=${o.read_at?"font-weight:500":""}>${o.title}</b>${o.read_at?null:t`<${k} tone="gold">Nouveau</${k}>`}</div>
            <div class="faint" style="font-size:12px">${c.kinds[o.kind]||o.kind} · ${O(o.created_at)}</div></div>`)}</div>`:t`<${B} text="Aucun courrier." icon="mail" />`}
        </${b}>
        <${b}>${l?t`<div class="col" style="gap:10px">
          <div class="row between wrap"><h2 style="margin:0">${l.title}</h2><${k} tone=${l.kind==="formal_notice"||l.kind==="warrant"?"bad":"info"}>${c.kinds[l.kind]||l.kind}</${k}></div>
          <div class="faint" style="font-size:12px">Envoyé le ${L(l.created_at)} par ${l.sent_name}${l.sent_service?` — ${l.sent_service}`:""}${l.read_at?` · lu le ${L(l.read_at)}${l.read_name?` par ${l.read_name}`:""}`:""}</div>
          ${l.url?t`<div class="alert info"><${ie} href=${l.url}>Ouvrir le document joint (PDF)</${ie}></div>`:null}
          <div class="paper" style="padding:24px 28px"><${Xn} body=${l.body} /></div>
        </div>`:t`<${B} text="Sélectionnez un courrier." icon="mail" />`}</${b}>
      </div>`}}</${w}>
  </${D}>`}var Zn={pending:["En attente du Gouverneur","warn"],accepted:["Validé","ok"],refused:["Refusé","bad"],cancelled:["Retiré",""]},ks=e=>({day:e.day,mode:e.mode,rate:e.rate,brackets:e.brackets||[],lateFee:e.late_fee,missingFine:e.missing_fine});function so({current:e,onClose:n,onDone:a}){let[s,i]=h({day:String(e.day),mode:e.mode,rate:String(Math.round(e.rate*1e4)/100),brackets:(e.brackets||[]).map(o=>({upto:o.upto===null||o.upto===void 0?"":String(o.upto),rate:String(o.rate)})),late:e.lateFee?{firstRate:String(e.lateFee.firstRate),dailyRate:String(e.lateFee.dailyRate),maxRate:String(e.lateFee.maxRate)}:{firstRate:"5",dailyRate:"7",maxRate:"30"},miss:{enabled:e.missingFine?e.missingFine.enabled!==!1:!0,perDay:String((e.missingFine||{}).perDay??5e3),maxDays:(e.missingFine||{}).maxDays?String(e.missingFine.maxDays):"",procedureAfter:String((e.missingFine||{}).procedureAfter??7)},reason:""}),[r,u]=E(),c=(o,v)=>i({...s,[o]:v}),$=(o,v,d)=>c("brackets",s.brackets.map((m,g)=>g===o?{...m,[v]:d}:m)),l=async()=>{let o={day:Number(s.day),mode:s.mode,rate:s.rate,reason:s.reason,brackets:s.brackets.map((v,d)=>({upto:d===s.brackets.length-1?null:v.upto,rate:v.rate})),lateFee:s.late,missingFine:s.miss};await r(()=>A("tax.scale.propose",o),"Proposition transmise au Gouverneur.")&&(a(),n())};return t`<${I} title="Proposer un nouveau barème" wide onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}><${p} kind="primary" busy=${u} disabled=${s.reason.trim().length<10} onClick=${l}>Transmettre au Gouverneur</${p}>`}>
    <div class="col" style="gap:12px">
      <div class="grid c3">
        <${f} label="Jour de déclaration"><${R} value=${s.day} onChange=${o=>c("day",o.currentTarget.value)} options=${[1,2,3,4,5,6,7].map(o=>({value:String(o),label:De[o]}))} /></${f}>
        <${f} label="Mode de calcul"><${R} value=${s.mode} onChange=${o=>c("mode",o.currentTarget.value)} options=${[{value:"flat",label:"Taux unique"},{value:"progressive",label:"Barème progressif"}]} /></${f}>
        <${f} label="Taux unique (%)"><${z} value=${s.rate} inputmode="decimal" onInput=${o=>c("rate",o.currentTarget.value)} /></${f}>
      </div>
      <${f} label="Tranches du barème progressif (taux en %)" hint="Chaque tranche est taxée à son taux ; la dernière n'a pas de plafond.">
        <div class="col" style="gap:6px">${s.brackets.map((o,v)=>t`<div class="row">
          <span class="faint" style="width:70px">Tranche ${v+1}</span>
          ${v<s.brackets.length-1?t`<${z} style="max-width:180px" placeholder="Plafond ($)" value=${o.upto} onInput=${d=>$(v,"upto",d.currentTarget.value)} />`:t`<span style="width:180px" class="muted">Au-delà</span>`}
          <${z} style="max-width:110px" placeholder="Taux %" value=${o.rate} onInput=${d=>$(v,"rate",d.currentTarget.value)} />
          ${s.brackets.length>1?t`<${p} size="sm" kind="ghost" icon="trash" onClick=${()=>c("brackets",s.brackets.filter((d,m)=>m!==v))} />`:null}
        </div>`)}
        ${s.brackets.length<10?t`<div><${p} size="sm" icon="plus" onClick=${()=>c("brackets",[...s.brackets.slice(0,-1),{upto:"",rate:""},s.brackets[s.brackets.length-1]||{upto:"",rate:"0"}])}>Ajouter une tranche</${p}></div>`:null}</div>
      </${f}>
      <div class="grid c3">
        <${f} label="Majoration J+1 (%)"><${z} value=${s.late.firstRate} onInput=${o=>c("late",{...s.late,firstRate:o.currentTarget.value})} /></${f}>
        <${f} label="Puis par jour (%)"><${z} value=${s.late.dailyRate} onInput=${o=>c("late",{...s.late,dailyRate:o.currentTarget.value})} /></${f}>
        <${f} label="Plafond (%)"><${z} value=${s.late.maxRate} onInput=${o=>c("late",{...s.late,maxRate:o.currentTarget.value})} /></${f}>
      </div>
      <div class="grid c3">
        <${f} label="Amende de non-déclaration ($/jour)"><${z} value=${s.miss.perDay} onInput=${o=>c("miss",{...s.miss,perDay:o.currentTarget.value})} /></${f}>
        <${f} label="Plafond (jours, vide = aucun)"><${z} value=${s.miss.maxDays} onInput=${o=>c("miss",{...s.miss,maxDays:o.currentTarget.value})} /></${f}>
        <${f} label="Procédure après (jours)"><${z} value=${s.miss.procedureAfter} onInput=${o=>c("miss",{...s.miss,procedureAfter:o.currentTarget.value})} /></${f}>
      </div>
      <${X} label="Amende de non-déclaration active" checked=${s.miss.enabled} onChange=${o=>c("miss",{...s.miss,enabled:o})} />
      <${f} label="Motif de la proposition (transmis au Gouverneur)"><${U} rows="3" value=${s.reason} onInput=${o=>c("reason",o.currentTarget.value)} /></${f}>
    </div>
  </${I}>`}function xs({r:e}){return t`<div class="grid c2" style="align-items:start">
    <div><div class="card-title">Barème actuel (au dépôt)</div>${e.previous?t`<div class="col" style="gap:8px"><${Je} s=${e.previous} compact /><${We} s=${e.previous} /></div>`:t`<span class="faint">—</span>`}</div>
    <div><div class="card-title gold">Barème proposé</div><div class="col" style="gap:8px"><${Je} s=${ks(e)} compact /><${We} s=${ks(e)} /></div></div>
  </div>`}function ea({governor:e}){let n=S("tax.scale.list",{},[]),[a,s]=h(!1),[i,r]=h(null),[u,c]=E(),$=async(o,v)=>{let d=await F(v?`Valider le barème ${o.number} ?`:`Refuser le barème ${o.number} ?`,v?"Il s'appliquera immédiatement aux prochaines déclarations.":"",{danger:!v,okLabel:v?"Valider":"Refuser",input:{label:v?"Observation (facultatif)":"Motif du refus",required:!v}});d===null||d===!1||await u(()=>A("tax.scale.decide",{id:o.id,accept:v,decision:d||""}),v?"Barème validé et en vigueur.":"Proposition refusée.")&&(r(null),n.reload())},l=async o=>{await F("Retirer cette proposition ?")&&await u(()=>A("tax.scale.cancel",{id:o.id}),"Proposition retirée.")&&(r(null),n.reload())};return t`<${w} state=${n}>${o=>{let v={...o.current,donationCap:o.donationCap},d=o.requests.filter(m=>m.status==="pending");return t`<div class="col" style="gap:12px">
      ${e&&!d.length?t`<div class="alert ok">Aucune proposition de barème en attente de votre validation.</div>`:null}
      ${d.map(m=>t`<${b} title=${`${m.number} — en attente de validation`} actions=${t`<${k} tone="warn">À valider</${k}>`}>
        <div class="col" style="gap:10px">
          <div class="muted">Proposé par <b>${m.requested_name}</b> le ${L(m.created_at)}. Motif : ${m.reason}</div>
          <${xs} r=${m} />
          <div class="row end">
            ${o.can.propose&&!o.can.decide?t`<${p} onClick=${()=>l(m)}>Retirer</${p}>`:null}
            ${o.can.decide?t`<${p} kind="danger" busy=${c} onClick=${()=>$(m,!1)}>Refuser</${p}><${p} kind="primary" busy=${c} onClick=${()=>$(m,!0)}>Valider</${p}>`:null}
          </div>
        </div>
      </${b}>`)}
      <div class="grid c2" style="align-items:start">
        <${b} title="Barème en vigueur" actions=${o.can.propose&&!d.length?t`<${p} size="sm" kind="primary" icon="pen" onClick=${()=>s(!0)}>Proposer un changement</${p}>`:null}>
          <div class="col" style="gap:10px"><${Je} s=${v} /><${We} s=${v} /></div>
        </${b}>
        <${b} title="Historique des propositions" flush><${P} rows=${o.requests} onRow=${r} empty="Aucune proposition." columns=${[{key:"number",label:"N°"},{key:"created_at",label:"Date",render:m=>L(m.created_at)},{key:"mode",label:"Proposition",render:m=>m.mode==="flat"?`Taux unique ${we(m.rate)}`:"Barème progressif"},{key:"status",label:"Décision",render:m=>t`<${k} tone=${(Zn[m.status]||[])[1]}>${(Zn[m.status]||[m.status])[0]}</${k}>`}]} /></${b}>
      </div>
      ${a?t`<${so} current=${o.current} onClose=${()=>s(!1)} onDone=${n.reload} />`:null}
      ${i?t`<${I} title=${`Proposition ${i.number}`} wide onClose=${()=>r(null)}>
        <div class="col" style="gap:10px">
          <div class="muted">Proposée par ${i.requested_name} le ${L(i.created_at)} — ${i.reason}</div>
          ${i.decided_name?t`<div class="alert">${(Zn[i.status]||[i.status])[0]} par ${i.decided_name} le ${L(i.decided_at)}${i.decision?` : ${i.decision}`:""}</div>`:null}
          <${xs} r=${i} />
        </div>
      </${I}>`:null}
    </div>`}}</${w}>`}function ws(){return t`<${D} title="Barème fiscal" sub="Validation des propositions du M.C.C.A — Pôle finance"><${ea} governor /></${D}>`}function _s({id:e,onClose:n,onDone:a}){let s=S("tax.admin.redressInfo",{id:e},[e]),[i,r]=h(null),[u,c]=h("1"),[$,l]=h(""),[o,v]=E();return H(()=>{if(s.data&&!i){let d=s.data.declaration;r({revenue:String(d.revenue),charges:String(d.charges),nondeductible:String(d.nondeductible),assoc:d.assoc_id||"",donation:d.donation?String(d.donation):""})}},[s.data]),t`<${I} title="Redressement fiscal" wide onClose=${n}>
    <${w} state=${s}>${d=>{if(!i)return null;let m=d.declaration,g=gn(i,d.associations),y=g.a?ht(g.a,d.terms,{donationCap:d.donationCap,linked:g.linked}):null,_=y?y.tax-d.baseTax:0,T=Number(u),{rate:C,penalty:j}=ps({evaded:_,level:T,levels:Object.fromEntries(Object.entries(d.levels).map(([q,J])=>[q,J.rate])),grace:d.grace,recidive:d.recidive}),M=async()=>{if(g.error)return $e(g.error,"bad");if(!await F("Appliquer le redressement ?",`${x(_+j)} seront à payer par ${m.job_label}. Un avis lui sera envoyé.`,{danger:!0,okLabel:"Appliquer"}))return;await o(()=>A("tax.admin.redress",{id:e,...g.a,level:T,reason:$}),"Redressement appliqué.")&&(a&&a(),n())};return t`<div class="col" style="gap:12px">
        <div class="alert">${m.job_label} · ${be(m.week)} — impôt déjà établi : <b>${x(d.baseTax)}</b>. Recalcul ${d.terms.mode==="flat"?`au taux unique de ${we(d.terms.rate)}`:"au barème progressif"} appliqué à cette déclaration.
          ${d.recidive?t` <${k} tone="bad">Récidive : amende doublée</${k}>`:null}${d.grace?t` <${k} tone="warn">Période d'adaptation</${k}>`:null}</div>
        <${fn} value=${i} onChange=${r} associations=${d.associations} donationCap=${d.donationCap} />
        <div class="grid c2">
          <${f} label="Niveau de sanction"><${R} value=${u} onChange=${q=>c(q.currentTarget.value)}
            options=${[1,2,3,4].map(q=>({value:String(q),label:`Niveau ${q} — ${we(d.levels[q].rate,0)} de l'impôt éludé${d.levels[q].banWeeks?`, dons bloqués ${d.levels[q].banWeeks} sem.`:""}`}))} /></${f}>
          <${f} label="Motif (journalisé et communiqué à l'entreprise)"><${U} rows="2" maxlength="500" value=${$} onInput=${q=>l(q.currentTarget.value)} /></${f}>
        </div>
        ${y?t`<${b} title="Résultat">
          <div class="row between"><span>Impôt recalculé</span><b class="num">${x(y.tax)}</b></div>
          <div class="row between"><span>Impôt éludé</span><b class=${_>0?"num bad":"num"}>${x(_)}</b></div>
          <div class="row between"><span>Amende (${we(C,0)}${d.recidive?", doublée":""})</span><b class="num">${x(_>0?j:0)}</b></div>
          <div class="row between" style="font-size:15px;border-top:1px solid var(--line-strong);padding-top:6px"><b>À payer par l'entreprise</b><b class="num gold">${_>0?x(_+j):"Aucun impôt éludé"}</b></div>
        </${b}>`:t`<div class="faint">${g.error}</div>`}
        ${d.settlements.length?t`<${P} rows=${d.settlements} columns=${[{key:"created_at",label:"Date",render:q=>O(q.created_at)},{key:"agent_name",label:"Agent"},{key:"evaded",label:"Éludé",num:!0,render:q=>x(q.evaded)},{key:"level",label:"Niveau",render:q=>`N${q.level}${q.doubled?" ×2":""}`},{key:"penalty",label:"Amende",num:!0,render:q=>x(q.penalty)}]} />`:null}
        <div class="row end"><${p} onClick=${n}>Annuler</${p}><${p} kind="danger" busy=${v} disabled=${!y||_<=0||$.trim().length<10} onClick=${M}>Appliquer le redressement</${p}></div>
      </div>`}}</${w}>
  </${I}>`}function io({job:e,label:n,week:a,onClose:s,onDone:i}){let[r,u]=h(""),[c,$]=h(""),[l,o]=E(),v=Number(r)>=1&&c.trim().length>=10,d=async()=>{await l(()=>A("tax.admin.fine",{job:e,week:a,amount:Number(r),reason:c}),"Amende infligée.")&&(i&&i(),s())};return t`<${I} title=${`Infliger une amende — ${n}`} onClose=${s} footer=${t`<${p} onClick=${s}>Annuler</${p}>
    <${p} kind="danger" busy=${o} disabled=${!v} onClick=${d}>Infliger l'amende</${p}>`}>
    <div class="alert">${be(a)} — l'amende s'ajoute à ce que l'entreprise doit payer depuis son espace Impôts. Les patrons sont prévenus.</div>
    <${f} label="Montant ($)"><${z} type="number" min="1" value=${r} onInput=${m=>u(m.currentTarget.value)} /></${f}>
    <${f} label="Motif (communiqué à l'entreprise, 10 caractères minimum)"><${U} rows="3" maxlength="500" value=${c} onInput=${m=>$(m.currentTarget.value)} /></${f}>
  </${I}>`}function Cs(e,n,a){return(s,i)=>{let r=async()=>{let c=Number(s.paid_total)||0,$=await F("Annuler la déclaration",`${be(s.week)} — ${s.job_label} : impôt, majorations, amendes et redressement de la semaine sont effacés${c?`, ${x(c)} déjà payés sont remboursés depuis la trésorerie`:""}. L'entreprise pourra refaire sa déclaration.`,{danger:!0,okLabel:c?"Annuler et rembourser":"Annuler la déclaration",input:{label:"Justification (10 caractères minimum)",required:!0}});if($)try{let l=await A("tax.admin.reopen",{id:s.id,reason:$,refund:!0});$e(l.refunded?`Déclaration annulée, ${x(l.refunded)} remboursés.`:"Déclaration annulée.","ok"),i()}catch(l){$e(l.message,"bad")}},u=async()=>{let c=await F(s.missing?"Retirer l'amende":"Retirer la majoration",`${x(s.surcharge)} seront retirés. Elle ne reprendra plus ensuite.`,{okLabel:"Retirer",input:{label:"Justification (10 caractères minimum)",required:!0}});if(c)try{await A("tax.admin.waive",{id:s.id,reason:c}),$e("Majoration retirée.","ok"),i()}catch($){$e($.message,"bad")}};return t`
      ${e.waive&&s.status==="declared"&&!s.base_paid&&Number(s.surcharge)>0?t`<${p} onClick=${u}>Retirer la majoration</${p}>`:null}
      ${e.redress&&!s.missing&&(s.status==="declared"||s.status==="paid")?t`<${p} kind="danger" onClick=${()=>n(s.id)}>Redressement</${p}>`:null}
      ${e.waive&&a&&s.status!=="paying"?t`<${p} kind="danger" onClick=${()=>a({job:s.job,label:s.job_label,week:s.week})}>Amende</${p}>`:null}
      ${e.waive&&s.status!=="paying"&&!s.reopened?t`<${p} kind="danger" onClick=${r}>${Number(s.paid_total)?"Annuler et rembourser":"Annuler la déclaration"}</${p}>`:null}`}}function oo({week:e,setWeek:n,onCompany:a}){let s=S("tax.admin.week",{week:e},[e]),[i,r]=h("all"),[u,c]=h(""),[$,l]=h(null),[o,v]=h(null),[d,m]=h(null),[g,y]=E();return t`<${w} state=${s}>${_=>{let T=M=>{if(u&&!`${M.label} ${M.job}`.toLowerCase().includes(u.toLowerCase()))return!1;let q=!M.decl||M.decl.missing?"none":M.decl.status==="paid"||M.decl.status==="reset"?"paid":"pending";return i==="all"||i===q},C=_.list.filter(T),j=async M=>{let q=await F(`Remettre à zéro — ${M.label}`,`La ${be(_.selected)} sera réglée à 0 $, sans débit ni amende (entreprise sans patron, paiement bloqué...).`,{danger:!0,okLabel:"Remettre à zéro",input:{label:"Justification (10 caractères minimum)",required:!0}});q&&await g(()=>A("tax.admin.reset",{job:M.job,week:_.selected,reason:q}),"Semaine remise à zéro.")&&s.reload()};return t`<div class="col" style="gap:12px">
      <div class="row wrap between">
        <div class="row wrap">
          <${R} value=${_.selected} onChange=${M=>n(M.currentTarget.value)} options=${_.weeks.map(M=>({value:M,label:`${be(M)}${M===_.week?" (à déclarer)":""}`}))} />
          <${Z} value=${u} onInput=${c} placeholder="Entreprise…" />
        </div>
        <span class="faint" style="font-size:12px">Échéance : ${L(_.deadline)} · déclaration chaque ${De[_.day]}</span>
      </div>
      <div class="grid c4">
        <${N} label="Déclarées" value=${`${_.stats.declared} / ${_.stats.companies}`} />
        <${N} label="Non déclarées" value=${_.stats.missing} tone=${_.stats.missing?"bad":""} />
        <${N} label="Impôt établi" value=${x(_.stats.tax)} hint=${`dont ${x(_.stats.surcharge)} de majorations / amendes`} />
        <${N} label="Encaissé / reste dû" value=${x(_.stats.collected)} hint=${`${x(_.stats.due)} restent dus`} tone="gold" />
      </div>
      <${W} value=${i} onChange=${r} tabs=${[{id:"all",label:"Toutes"},{id:"none",label:"Non déclarées"},{id:"pending",label:"À payer"},{id:"paid",label:"Réglées"}]} />
      <${b} flush><${P} rows=${C} rowKey="job" maxHeight=${460} empty="Aucune entreprise." onRow=${M=>M.decl?l(M.decl.id):a(M.job)} columns=${[{key:"label",label:"Entreprise",render:M=>t`<div>${M.label}</div><div class="faint mono" style="font-size:11px">${M.job}</div>`},{key:"st",label:"État",render:M=>t`<${ut} d=${M.decl} />`},{key:"revenue",label:"CA",num:!0,render:M=>M.decl&&!M.decl.missing?x(M.decl.revenue):"—"},{key:"taxable",label:"Imposable",num:!0,render:M=>M.decl&&!M.decl.missing?x(M.decl.taxable):"—"},{key:"tax",label:"Impôt",num:!0,render:M=>M.decl?t`${x(M.decl.tax)}${Number(M.decl.surcharge)?t`<div class="warn" style="font-size:11px">+ ${x(M.decl.surcharge)}</div>`:null}`:"—"},{key:"due",label:"Reste dû",num:!0,render:M=>M.decl&&M.decl.status==="declared"?x(M.decl.due):"—"},{key:"book",label:"Compta",render:M=>M.book?t`<${k} tone="ok">Oui</${k}>`:t`<${k}>Non</${k}>`},{key:"act",label:"",render:M=>t`<div class="row" style="gap:4px" onClick=${q=>q.stopPropagation()}>
          <${p} size="sm" kind="ghost" icon="building" title="Historique de l'entreprise" onClick=${()=>a(M.job)} />
          ${_.can.waive&&!(M.decl&&M.decl.status==="paying")?t`<${p} size="sm" kind="ghost" icon="gavel" title="Infliger une amende" onClick=${()=>m({job:M.job,label:M.label,week:_.selected})} />`:null}
          ${_.can.waive&&(!M.decl||M.decl.missing||M.decl.status==="declared")&&!(M.decl&&M.decl.redress_due)?t`<${p} size="sm" kind="ghost" icon="refresh" title="Remettre à zéro" busy=${y} onClick=${()=>j(M)} />`:null}
        </div>`}]} /></${b}>
      ${$?t`<${Lt} id=${$} onClose=${()=>l(null)} onChanged=${s.reload} footer=${Cs(_.can,M=>{l(null),v(M)},M=>{l(null),m(M)})} />`:null}
      ${o?t`<${_s} id=${o} onClose=${()=>v(null)} onDone=${s.reload} />`:null}
      ${d?t`<${io} ...${d} onClose=${()=>m(null)} onDone=${s.reload} />`:null}
    </div>`}}</${w}>`}function ro({job:e,setJob:n}){let a=S("tax.admin.books",{},[]),s=S(e?"tax.admin.company":null,{job:e},[e]),i=ee(),r={waive:te(i.role,"mcca.taxWaive"),redress:te(i.role,"mcca.redress")},[u,c]=h(null),[$,l]=h(null);return t`<div class="col" style="gap:12px">
    <${R} value=${e||""} placeholder="Choisir une entreprise…" onChange=${o=>n(o.currentTarget.value)}
      options=${(a.data&&a.data.list||[]).map(o=>({value:o.job,label:o.label}))} />
    ${e?t`<${w} state=${s}>${o=>{let v=o.history.slice().reverse();return t`<div class="col" style="gap:12px">
        <div class="grid c4">
          <${N} label="Impôt établi (52 sem.)" value=${x(o.totals.tax)} />
          <${N} label="Versé" value=${x(o.totals.paid)} tone="ok" />
          <${N} label="Reste dû" value=${x(o.totals.due)} tone=${o.totals.due?"warn":""} />
          <${N} label="Semaines non déclarées" value=${o.totals.missing} tone=${o.totals.missing?"bad":""} hint=${o.recidive?"Récidive en cours":o.donationBan?`Dons bloqués jusqu'au ${O(o.donationBan)}`:""} />
        </div>
        <${b} title="Chiffre d'affaires, bénéfice imposable et impôt"><${de} labels=${v.map(d=>ct(d.week))} format=${x} series=${[{label:"Chiffre d'affaires",values:v.map(d=>d.missing?null:Number(d.revenue))},{label:"Bénéfice imposable",values:v.map(d=>d.missing?null:Number(d.taxable))},{label:"Impôt",values:v.map(d=>Number(d.tax))}]} /></${b}>
        ${o.book?t`<${b} title="Comptabilité"><${Y} items=${[["Lien",t`<${ie} href=${o.book.url} />`],o.book.login?["Identifiant",t`<code class="mono">${o.book.login}</code>`]:null,o.book.login?["Mot de passe",t`<code class="mono">${o.book.password}</code>`]:null,["Déposé",`${O(o.book.set_at)} par ${o.book.set_name}`]]} /></${b}>`:null}
        <${b} flush><${P} rows=${o.history} onRow=${d=>c(d.id)} empty="Aucune déclaration." columns=${[{key:"week",label:"Semaine",render:d=>be(d.week)},{key:"revenue",label:"CA",num:!0,render:d=>d.missing?"—":x(d.revenue)},{key:"charges",label:"Charges",num:!0,render:d=>d.missing?"—":x(d.charges)},{key:"margin",label:"Bénéfice / CA",num:!0,render:d=>!d.missing&&Number(d.revenue)?we(d.before_donation/d.revenue,1):"—"},{key:"tax",label:"Impôt",num:!0,render:d=>x(d.tax)},{key:"due",label:"Reste dû",num:!0,render:d=>d.status==="declared"?x(d.due):"—"},{key:"st",label:"État",render:d=>t`<${ut} d=${d} />`}]} /></${b}>
        ${o.settlements.length?t`<${b} title="Redressements"><${P} rows=${o.settlements} columns=${[{key:"created_at",label:"Date",render:d=>O(d.created_at)},{key:"week",label:"Semaine",render:d=>ct(d.week)},{key:"agent_name",label:"Agent"},{key:"evaded",label:"Éludé",num:!0,render:d=>x(d.evaded)},{key:"level",label:"Niveau",render:d=>`N${d.level}${d.doubled?" ×2":""}`},{key:"penalty",label:"Amende",num:!0,render:d=>x(d.penalty)},{key:"reason",label:"Motif"}]} /></${b}>`:null}
        ${u?t`<${Lt} id=${u} onClose=${()=>c(null)} onChanged=${s.reload} footer=${Cs(r,d=>{c(null),l(d)})} />`:null}
        ${$?t`<${_s} id=${$} onClose=${()=>l(null)} onDone=${s.reload} />`:null}
      </div>`}}</${w}>`:t`<${B} text="Sélectionnez une entreprise pour voir son historique fiscal." icon="building" />`}
  </div>`}function lo(){let e=S("tax.admin.books",{},[]),[n,a]=h("all"),s=i=>{try{navigator.clipboard.writeText(i),$e("Copié.","ok")}catch{$e(i)}};return t`<${w} state=${e}>${i=>t`<div class="col" style="gap:12px">
    <div class="grid c2"><${N} label="Comptabilités déposées" value=${`${i.deposited} / ${i.total}`} /><${N} label="Non déposées" value=${i.total-i.deposited} /></div>
    <${W} value=${n} onChange=${a} tabs=${[{id:"all",label:"Toutes"},{id:"yes",label:"Déposées"},{id:"no",label:"Manquantes"}]} />
    <${b} flush><${P} rowKey="job" rows=${i.list.filter(r=>n==="all"||n==="yes"==!!r.book)} columns=${[{key:"label",label:"Entreprise"},{key:"by",label:"Déposée par",render:r=>r.book?t`${r.book.set_name}<div class="faint" style="font-size:11px">${O(r.book.set_at)}</div>`:t`<${k}>Non déposée</${k}>`},{key:"url",label:"Lien et identifiants",render:r=>r.book?t`<${ie} href=${r.book.url} />${r.book.login?t`<div style="font-size:12px">Identifiant <code class="mono">${r.book.login}</code> <${p} size="sm" kind="ghost" onClick=${()=>s(r.book.login)}>Copier</${p}> · Mot de passe <code class="mono">${r.book.password}</code> <${p} size="sm" kind="ghost" onClick=${()=>s(r.book.password)}>Copier</${p}></div>`:t`<div class="faint" style="font-size:11px">Google Sheets</div>`}`:"—"}]} /></${b}>
  </div>`}</${w}>`}function co(){let e=ee(),n=S("fiscal.docs.sent",{},[]),[a,s]=h({job:"",kind:"reminder",title:"",url:"",body:""}),[i,r]=h(!1),[u,c]=E(),$=te(e.role,"mcca.docs"),l=v=>d=>s({...a,[v]:d.currentTarget.value}),o=async()=>{if(a.job==="__all__"&&!await F("Envoyer à toutes les entreprises ?","Le document sera déposé dans la boîte de chaque entreprise imposable."))return;await u(()=>A("fiscal.docs.send",a),"Document envoyé.")&&(r(!1),s({job:"",kind:"reminder",title:"",url:"",body:""}),n.reload())};return t`<${w} state=${n}>${v=>t`<div class="col" style="gap:12px">
    <div class="row between"><span class="muted">${v.list.length} document(s) envoyé(s) · ${v.list.filter(d=>!d.read_at).length} non lu(s)</span>
      ${$?t`<${p} kind="primary" icon="send" onClick=${()=>r(!0)}>Nouveau document</${p}>`:null}</div>
    <${b} flush><${P} rows=${v.list} maxHeight=${480} columns=${[{key:"created_at",label:"Date",render:d=>L(d.created_at)},{key:"job_label",label:"Entreprise"},{key:"kind",label:"Type",render:d=>v.kinds[d.kind]||d.kind},{key:"title",label:"Titre"},{key:"sent_name",label:"Expéditeur",render:d=>t`${d.sent_name}<div class="faint" style="font-size:11px">${d.sent_service}</div>`},{key:"read",label:"Lu",render:d=>d.read_at?t`<${k} tone="ok">Lu ${O(d.read_at)}</${k}>`:t`<${k} tone="warn">Non lu</${k}>`}]} /></${b}>
    ${i?t`<${I} title="Envoyer un document à une entreprise" onClose=${()=>r(!1)} footer=${t`<${p} onClick=${()=>r(!1)}>Annuler</${p}><${p} kind="primary" busy=${c} onClick=${o}>Envoyer</${p}>`}>
      <div class="col" style="gap:10px">
        <div class="grid c2">
          <${f} label="Destinataire"><${R} value=${a.job} onChange=${l("job")} placeholder="Choisir…" options=${[{value:"__all__",label:"Toutes les entreprises"},...v.companies.map(d=>({value:d.job,label:d.label}))]} /></${f}>
          <${f} label="Type"><${R} value=${a.kind} onChange=${l("kind")} options=${Object.entries(v.kinds).filter(([d])=>d!=="warrant").map(([d,m])=>({value:d,label:m}))} /></${f}>
        </div>
        <${f} label="Titre"><${z} value=${a.title} maxlength="150" onInput=${l("title")} /></${f}>
        <${f} label="Lien PDF (https, facultatif)" hint=${v.allowedHosts?`Hébergeurs autorisés : ${v.allowedHosts.join(", ")}`:"Tout lien https."}><${z} value=${a.url} onInput=${l("url")} placeholder="https://…" /></${f}>
        <${f} label="Message"><${U} rows="6" value=${a.body} onInput=${l("body")} /></${f}>
      </div>
    </${I}>`:null}
  </div>`}</${w}>`}function uo(){let e=S("tax.rules",{},[]),[n,a]=h({title:"",url:"",body:"",notify:!1}),[s,i]=E(),r=async()=>{await s(()=>A("tax.rules.publish",n),"Règles publiées.")&&(a({title:"",url:"",body:"",notify:!1}),e.reload())},u=async()=>{await F("Retirer les règles publiées ?","",{danger:!0})&&await s(()=>A("tax.rules.withdraw"),"Règles retirées.")&&e.reload()};return t`<${w} state=${e}>${c=>t`<div class="grid c2" style="align-items:start">
    <${b} title="Publier une nouvelle version">
      <div class="col" style="gap:10px">
        <${f} label="Titre"><${z} value=${n.title} maxlength="150" onInput=${$=>a({...n,title:$.currentTarget.value})} /></${f}>
        <${f} label="Lien PDF (https)"><${z} value=${n.url} onInput=${$=>a({...n,url:$.currentTarget.value})} placeholder="https://…" /></${f}>
        <${f} label="Texte des règles"><${U} rows="8" value=${n.body} onInput=${$=>a({...n,body:$.currentTarget.value})} /></${f}>
        <${X} label="Prévenir toutes les entreprises (courrier « Notification »)" checked=${n.notify} onChange=${$=>a({...n,notify:$})} />
        <div class="row end">${c.doc?t`<${p} kind="danger" onClick=${u}>Retirer la version en vigueur</${p}>`:null}<${p} kind="primary" busy=${i} onClick=${r}>Publier</${p}></div>
      </div>
    </${b}>
    <${b} title="Versions" flush><${P} rows=${c.versions} empty="Aucune version publiée." columns=${[{key:"version",label:"V."},{key:"title",label:"Titre",render:$=>t`${$.title}${$.url?t` · <${ie} href=${$.url}>PDF</${ie}>`:null}`},{key:"at",label:"Publiée",render:$=>t`${O($.at)}<div class="faint" style="font-size:11px">${$.published_name}</div>`},{key:"active",label:"",render:$=>$.active?t`<${k} tone="ok">En vigueur</${k}>`:t`<${k}>Archivée</${k}>`}]} /></${b}>
  </div>`}</${w}>`}function As({params:e={}}){let n=ee(),[a,s]=h(e.tab||"week"),[i,r]=h(e.week||null),[u,c]=h(e.job||null);H(()=>{e.tab&&s(e.tab),e.job&&(c(e.job),s("company"))},[e.tab,e.job]);let $=[{id:"week",label:"Par semaine"},{id:"company",label:"Par entreprise"},{id:"books",label:"Comptabilités"},te(n.role,["mcca.docs","mcca.view"])&&{id:"docs",label:"Courriers"},te(n.role,"mcca.docs")&&{id:"rules",label:"Règles en vigueur"},{id:"scale",label:"Barème"}].filter(Boolean);return t`<${D} title="Fiscalité" sub="Déclarations, paiements, majorations et redressements des entreprises">
    <${W} tabs=${$} value=${a} onChange=${s} />
    <div style="height:12px"></div>
    ${a==="week"?t`<${oo} week=${i} setWeek=${r} onCompany=${l=>{c(l),s("company")}} />`:null}
    ${a==="company"?t`<${ro} job=${u} setJob=${c} />`:null}
    ${a==="books"?t`<${lo} />`:null}
    ${a==="docs"?t`<${co} />`:null}
    ${a==="rules"?t`<${uo} />`:null}
    ${a==="scale"?t`<${ea} />`:null}
  </${D}>`}function $o({a:e,roles:n,onClose:a,onDone:s}){let[i,r]=h(e?e.name:""),[u,c]=h(e?e.description:""),[$,l]=h(e?e.leaders||[]:[]),[o,v]=h(""),d=S(o.length>=2?"people.search":null,{q:o},[o]),[m,g]=E(),y=async()=>{await m(()=>A("fiscal.assoc.save",{id:e?e.id:void 0,name:i,description:u,leaders:$.map(_=>({identifier:_.identifier,role:_.role}))}),"Association enregistrée.")&&(s(),a())};return t`<${I} title=${e?`Modifier — ${e.name}`:"Nouvelle association"} onClose=${a} footer=${t`<${p} onClick=${a}>Annuler</${p}><${p} kind="primary" busy=${g} onClick=${y}>Enregistrer</${p}>`}>
    <div class="col" style="gap:10px">
      <${f} label="Nom"><${z} value=${i} maxlength="100" onInput=${_=>r(_.currentTarget.value)} /></${f}>
      <${f} label="Objet (facultatif)"><${U} rows="2" maxlength="500" value=${u} onInput=${_=>c(_.currentTarget.value)} /></${f}>
      <${f} label="Dirigeants" hint="Un don d'une entreprise dont la direction dirige l'association n'est pas déductible.">
        <div class="col" style="gap:6px">
          ${$.map((_,T)=>t`<div class="row"><span class="grow">${_.name}</span>
            <${R} value=${_.role} style="width:180px" onChange=${C=>l($.map((j,M)=>M===T?{...j,role:C.currentTarget.value}:j))} options=${n} />
            <${p} size="sm" kind="ghost" icon="trash" onClick=${()=>l($.filter((C,j)=>j!==T))} /></div>`)}
          <${Z} value=${o} onInput=${v} placeholder="Ajouter un citoyen (nom)…" />
          ${o.length>=2&&d.data?t`<div class="list">${d.data.filter(_=>!$.some(T=>T.identifier===_.identifier)).slice(0,6).map(_=>t`<div class="item" onClick=${()=>{l([...$,{identifier:_.identifier,name:_.name,role:n[0]}]),v("")}}>${_.name} <span class="faint">${_.dob||""}</span></div>`)}</div>`:null}
        </div>
      </${f}>
    </div>
  </${I}>`}function Ts(){let e=S("fiscal.assoc.list",{},[]),[n,a]=h(null),[s,i]=h(null),r=S(s?"fiscal.assoc.donations":null,{id:s},[s]),[u]=E();return t`<${D} title="Associations" sub="Bénéficiaires de dons déductibles et leurs dirigeants"
    actions=${e.data&&e.data.canEdit?t`<${p} kind="primary" icon="plus" onClick=${()=>a({})}>Nouvelle association</${p}>`:null}>
    <${w} state=${e}>${c=>t`<div class="col" style="gap:12px">
      <${b} flush><${P} rows=${c.list} selected=${s} onRow=${$=>i($.id)} empty="Aucune association." columns=${[{key:"name",label:"Association",render:$=>t`<b>${$.name}</b>${$.description?t`<div class="faint" style="font-size:11.5px">${$.description}</div>`:null}`},{key:"leaders",label:"Dirigeants",render:$=>($.leaders||[]).length?$.leaders.map(l=>`${l.name} (${l.role})`).join(", "):"—"},{key:"total",label:"Dons reçus",num:!0,render:$=>t`${x($.stats.total)}<div class="faint" style="font-size:11px">${$.stats.donors} entreprise(s)</div>`},{key:"kept",label:"Déduits",num:!0,render:$=>x($.stats.kept)},{key:"active",label:"État",render:$=>$.active?t`<${k} tone="ok">Active</${k}>`:t`<${k}>Inactive</${k}>`},{key:"act",label:"",render:$=>c.canEdit?t`<div class="row" style="gap:4px" onClick=${l=>l.stopPropagation()}>
          <${p} size="sm" kind="ghost" icon="pen" onClick=${()=>a($)} />
          <${p} size="sm" kind="ghost" onClick=${()=>u(()=>A("fiscal.assoc.setActive",{id:$.id,active:!$.active}),$.active?"Association désactivée.":"Association activée.").then(e.reload)}>${$.active?"Désactiver":"Activer"}</${p}>
          <${p} size="sm" kind="ghost" icon="trash" onClick=${async()=>{await F(`Supprimer « ${$.name} » ?`,"Les déclarations passées gardent le nom de l'association.",{danger:!0})&&u(()=>A("fiscal.assoc.remove",{id:$.id}),"Association supprimée.").then(e.reload)}} />
        </div>`:null}]} /></${b}>
      ${s?t`<${b} title="Dons reçus"><${w} state=${r} empty="Aucun don déclaré.">${$=>t`<${P} rows=${$} columns=${[{key:"week",label:"Semaine",render:l=>be(l.week)},{key:"job_label",label:"Entreprise"},{key:"donation",label:"Don",num:!0,render:l=>x(l.donation)},{key:"kept",label:"Déduit",num:!0,render:l=>x(l.kept)},{key:"linked",label:"",render:l=>l.linked?t`<${k} tone="warn">Lié à la direction</${k}>`:null}]} />`}</${w}></${b}>`:null}
      ${n?t`<${$o} a=${n.id?n:null} roles=${c.roles} onClose=${()=>a(null)} onDone=${e.reload} />`:null}
    </div>`}</${w}>
  </${D}>`}function po(){let e=S("fiscal.treasury.overview",{},[]);return t`<${w} state=${e}>${n=>t`<div class="col" style="gap:12px">
    <div class="grid c4">
      <${N} label="Solde de la trésorerie" value=${n.balance===null?"—":x(n.balance)} tone="gold" hint=${`Compte « ${n.treasury} »`} />
      <${N} label="Recettes fiscales (60 j)" value=${x(n.totals.taxIn)} tone="ok" />
      <${N} label="Impôts restant dus" value=${x(n.open.due)} hint=${`${n.open.count} déclaration(s)`} tone=${n.open.due?"warn":""} />
      <${N} label="Subventions versées (60 j)" value=${x(n.totals.subsidies)} hint=${`${n.subsidies.active} en cours · ${x(n.subsidies.weekly)}/sem.`} />
    </div>
    <${b} title="Flux par semaine"><${de} labels=${n.weeks.map(a=>ct(a.week))} format=${x} series=${[{label:"Impôts encaissés",values:n.weeks.map(a=>a.taxIn)},{label:"Amendes",values:n.weeks.map(a=>a.fines)},{label:"Subventions versées",values:n.weeks.map(a=>a.subsidies)},{label:"Recettes de la ville",values:n.weeks.map(a=>a.externalIn),dashed:!0}]} /></${b}>
    <div class="grid c2" style="align-items:start">
      <${b} title="Répartition (60 jours)"><${He} format=${x} items=${[{label:"Impôts",value:n.totals.taxIn},{label:"Amendes",value:n.totals.fines},{label:"Autres encaissements",value:n.totals.otherIn},{label:"Recettes de la ville",value:n.totals.externalIn},{label:"Subventions",value:-n.totals.subsidies},{label:"Autres décaissements",value:-(n.totals.otherOut+n.totals.externalOut)}]} /></${b}>
      <${b} title=${`Retards et procédures (${n.lateCount})`} flush><${P} rows=${n.late} empty="Aucun retard." columns=${[{key:"job_label",label:"Entreprise"},{key:"week",label:"Semaine",render:a=>ct(a.week)},{key:"due",label:"Dû",num:!0,render:a=>x(a.due)},{key:"f",label:"",render:a=>t`${a.missing?t`<${k} tone="bad">Non déclaré</${k}>`:null}${a.procedure?t` <${k} tone="bad">Procédure</${k}>`:null}${Number(a.redress)?t` <${k} tone="warn">Redressement</${k}>`:null}`}]} /></${b}>
    </div>
    <${b} title="Déclarations par semaine" flush><${P} rowKey="week" rows=${n.weeks.slice().reverse()} columns=${[{key:"week",label:"Semaine",render:a=>be(a.week)},{key:"declared",label:"Déclarées",num:!0},{key:"missing",label:"Défauts",num:!0},{key:"paid",label:"Réglées",num:!0},{key:"taxDue",label:"Impôt établi",num:!0,render:a=>x(a.taxDue)},{key:"open",label:"Reste dû",num:!0,render:a=>x(a.open)},{key:"taxIn",label:"Encaissé",num:!0,render:a=>x(a.taxIn)}]} /></${b}>
  </div>`}</${w}>`}function mo(){let[e,n]=h("60"),[a,s]=h(""),i=S("fiscal.treasury.ledger",{days:Number(e)},[e]);return t`<${w} state=${i}>${r=>{let u=r.list.filter($=>!a||$.kind===a),c=[...new Map(r.list.map($=>[$.kind,$.kindLabel])).entries()];return t`<div class="col" style="gap:12px">
      <div class="row wrap">
        <${R} value=${e} onChange=${$=>n($.currentTarget.value)} options=${[{value:"7",label:"7 jours"},{value:"30",label:"30 jours"},{value:"60",label:"60 jours"},{value:"180",label:"180 jours"}]} />
        <${R} value=${a} onChange=${$=>s($.currentTarget.value)} placeholder="Tous les mouvements" options=${c.map(([$,l])=>({value:$,label:l}))} />
        <span class="muted">Entrées ${x(u.filter($=>$.amount>0).reduce(($,l)=>$+l.amount,0))} · Sorties ${x(u.filter($=>$.amount<0).reduce(($,l)=>$-l.amount,0))}</span>
      </div>
      <${b} flush><${P} rows=${u} maxHeight=${520} empty="Aucun mouvement sur la période." columns=${[{key:"at",label:"Date",render:$=>L($.at)},{key:"kindLabel",label:"Type",render:$=>t`<${k} tone=${$.amount>0?"ok":"warn"}>${$.kindLabel}</${k}>`},{key:"label",label:"Contrepartie"},{key:"detail",label:"Détail",render:$=>t`<span class="muted" style="font-size:12px">${$.detail}</span>`},{key:"amount",label:"Montant",num:!0,render:$=>t`<b class=${$.amount>0?"ok":"bad"}>${$.amount>0?"+":"−"} ${x(Math.abs($.amount))}</b>`}]} /></${b}>
    </div>`}}</${w}>`}function vo(){let e=S("fiscal.subsidies.list",{},[]),[n,a]=E(),s=async r=>{let u=await F(`Arrêter la subvention ${r.number} ?`,`${r.job_label} ne recevra plus de versement.`,{danger:!0,okLabel:"Arrêter",input:{label:"Motif",required:!0}});u&&await n(()=>A("fiscal.subsidies.stop",{id:r.id,reason:u}),"Subvention arrêtée.")&&e.reload()},i={active:["En cours","ok"],done:["Terminée",""],stopped:["Arrêtée","bad"]};return t`<${w} state=${e}>${r=>t`<div class="col" style="gap:12px">
    <div class="alert">Les subventions sont instruites par le M.C.C.A et <b>validées par le Gouverneur</b> (application Subventions) ; elles sont ensuite versées ici chaque semaine depuis la trésorerie${r.balance!==null?` (solde actuel ${x(r.balance)})`:""}.</div>
    <${b} flush><${P} rows=${r.list} empty="Aucune subvention." columns=${[{key:"number",label:"N°"},{key:"job_label",label:"Entreprise"},{key:"amount",label:"Par semaine",num:!0,render:u=>x(u.amount)},{key:"paid",label:"Versements",render:u=>`${u.paid_weeks}${u.weeks?` / ${u.weeks}`:""}`},{key:"total_paid",label:"Total versé",num:!0,render:u=>x(u.total_paid)},{key:"next",label:"Prochain",render:u=>u.status==="active"?ct(u.next_week):"—"},{key:"status",label:"État",render:u=>t`<${k} tone=${(i[u.status]||[])[1]}>${(i[u.status]||[u.status])[0]}</${k}>${u.last_error&&u.status==="active"?t`<div class="bad" style="font-size:11px">${u.last_error}</div>`:null}`},{key:"act",label:"",render:u=>r.canAdmin&&u.status==="active"?t`<div class="row" style="gap:4px">
        ${u.last_error?t`<${p} size="sm" busy=${a} onClick=${()=>n(()=>A("fiscal.subsidies.retry",{id:u.id}),"Nouvelle tentative lancée.").then(e.reload)}>Relancer</${p}>`:null}
        <${p} size="sm" kind="danger" onClick=${()=>s(u)}>Arrêter</${p}></div>`:null}]} /></${b}>
    <${b} title="Derniers versements" flush><${P} rows=${r.payments} empty="Aucun versement." columns=${[{key:"created_at",label:"Date",render:u=>L(u.paid_at||u.created_at)},{key:"job_label",label:"Entreprise"},{key:"week",label:"Semaine",render:u=>ct(u.week)},{key:"amount",label:"Montant",num:!0,render:u=>x(u.amount)},{key:"status",label:"État",render:u=>t`<${k} tone=${u.status==="paid"?"ok":u.status==="failed"?"bad":"info"}>${u.status==="paid"?"Versé":u.status==="failed"?`Échec : ${u.error||""}`:"En cours"}</${k}>`}]} /></${b}>
  </div>`}</${w}>`}function Ss({params:e={}}){let[n,a]=h(e.tab||"overview");return H(()=>{e.tab&&a(e.tab)},[e.tab]),t`<${D} title="Trésorerie & mouvements" sub="Solde de l'État, recettes fiscales, amendes, subventions">
    <${W} value=${n} onChange=${a} tabs=${[{id:"overview",label:"Vue d'ensemble"},{id:"ledger",label:"Registre des mouvements"},{id:"subsidies",label:"Subventions en cours"}]} />
    <div style="height:12px"></div>
    ${n==="overview"?t`<${po} />`:n==="ledger"?t`<${mo} />`:t`<${vo} />`}
  </${D}>`}var ta=["pc","web"];G({id:"business.tax",title:"Impôts",icon:"receipt",group:"business",need:"boss",order:10,component:gs,size:[1040,700]});G({id:"business.rules",title:"Règles en vigueur",icon:"scale",group:"business",need:"boss",order:30,component:ys,size:[960,640]});G({id:"business.docs",title:"Courriers reçus",icon:"mail",group:"business",need:"boss",order:20,component:hs,size:[1e3,660]});G({id:"mcca.taxation",title:"Fiscalité",icon:"coins",group:"mcca",need:"mcca.tax",devices:ta,order:20,component:As,size:[1180,760]});G({id:"mcca.associations",title:"Associations",icon:"users",group:"mcca",need:["mcca.assoc","mcca.tax"],devices:ta,order:45,component:Ts,size:[1e3,660]});G({id:"mcca.treasury",title:"Trésorerie & mouvements",icon:"bank",group:"mcca",need:"mcca.tax",devices:ta,order:25,component:Ss,size:[1140,740]});G({id:"gov.taxsettings",title:"Barème fiscal",icon:"seal",group:"gov",need:"governor",order:30,component:ws,size:[1040,700]});var Me={active:["En activité","ok"],suspended:["Suspendue","warn"],closed:["Fermée","bad"]},Ms={active:["Actif","ok"],expired:["Expiré",""],revoked:["Révoqué","bad"]},aa={pending:["En attente","warn"],accepted:["Accordée","ok"],refused:["Refusée","bad"],cancelled:["Retirée",""]},Ke={collecting:["Gel en cours","info"],active:["Sous séquestre","gold"],releasing:["Levée en cours","warn"],released:["Levé",""]},zs={pending:["À traiter","warn"],accepted:["Acceptée","ok"],refused:["Refusée","bad"],cancelled:["Retirée",""]},Ds={pending:["En file","warn"],done:["Envoyée","ok"],failed:["Échec","bad"]},qe={person:"Particulier",business:"Entreprise"},na=null;function Qe(){let e=S(na?null:"registry.config",{},[]);return e.data&&(na=e.data),na||{statuts:[],sectors:[],durations:[24,48,72,168,336],statusLabels:{},fieldLabels:{},proposable:[]}}var kt=e=>e>=24&&e%24===0?`${e/24} jour${e/24>1?"s":""}`:`${e} h`;function Be(e){if(!e||e<=0)return"—";let n=Math.floor(e/36e5);return n>=48?`${Math.floor(n/24)} j restants`:n>=1?`${n} h restantes`:`${Math.max(1,Math.round(e/6e4))} min restantes`}var Ie=({tx:e,fr:n})=>t`<span class="row wrap" style="gap:4px">
  ${e?t`<${k} tone="info">Transactions</${k}>`:null}${n?t`<${k} tone="gold">Gel des avoirs</${k}>`:null}</span>`,xt=({w:e})=>t`<${V} status=${e.state} map=${Ms} />`,dt=({title:e,text:n="Visible uniquement avec un mandat DOJ actif."})=>t`<div class="alert warn row" style="gap:8px">
  <${ne} name="lock" size=${16} /><div><b>${e}</b><div class="muted" style="font-size:12.5px">${n}</div></div></div>`;function sa({rows:e,maxHeight:n=320}){return t`<${P} maxHeight=${n} rowKey="at" rows=${e} empty="Aucun mouvement sur 30 jours." columns=${[{key:"at",label:"Date",width:"125px",render:a=>L(a.at)},{key:"label",label:"Libellé",render:a=>t`<div>${a.label||"—"}</div>${a.counterparty?t`<div class="faint" style="font-size:11.5px">${a.counterparty}</div>`:null}`},{key:"amount",label:"Montant",num:!0,render:a=>t`<span style=${a.amount<0?"color:var(--bad)":"color:var(--ok)"}>${x(a.amount)}</span>`}]} />`}function ia({rows:e,onRow:n}){return t`<${P} rows=${e} onRow=${n} empty="Aucun mandat." columns=${[{key:"number",label:"N°",render:a=>t`<code class="mono">${a.number}</code>`},{key:"rights",label:"Droits",render:a=>t`<${Ie} tx=${a.can_transactions} fr=${a.can_freeze} />`},{key:"judge_name",label:"Juge"},{key:"expires_at",label:"Échéance",render:a=>a.state==="active"?Be(a.remaining_ms):O(a.expires_at)},{key:"state",label:"État",render:a=>t`<${xt} w=${a} />`}]} />`}var Ye=({left:e,right:n})=>t`<div class="split" style="align-items:start">${e}${n}</div>`,Re=({on:e,onClick:n,title:a,sub:s,right:i})=>t`<div class=${se("item",e&&"on")} onClick=${n}>
  <div class="row between" style="gap:8px"><div class="grow"><div class="ellipsis" style="font-weight:600">${a}</div>${s?t`<div class="faint ellipsis" style="font-size:12px">${s}</div>`:null}</div>${i||null}</div></div>`;function oa({value:e,onChange:n}){let a=e||{},s=(r,u)=>n({...a,[r]:u}),i=a.docMode||"none";return t`<${f} label="Document du mandat">
    <div class="col" style="gap:6px">
      <${R} value=${i} onChange=${r=>s("docMode",r.currentTarget.value)} options=${[{value:"none",label:"Aucun document"},{value:"text",label:"Rédiger le texte ici"},{value:"url",label:"Lien Google Docs"}]} />
      ${i==="url"?t`<${z} value=${a.docUrl||""} maxLength=${500} placeholder="https://docs.google.com/document/d/…" onInput=${r=>s("docUrl",r.currentTarget.value)} />`:null}
      ${i==="text"?t`<${U} rows=${10} value=${a.docBody||""} maxLength=${2e4} placeholder="Texte intégral du mandat…" onInput=${r=>s("docBody",r.currentTarget.value)} />`:null}
    </div>
  </${f}>`}var ra=e=>!!e&&(e.docMode==="url"&&!/^https:\/\/(docs|drive)\.google\.com\//i.test(e.docUrl||"")||e.docMode==="text"&&(e.docBody||"").trim().length<10);function la({w:e}){return e.doc_mode==="url"&&e.doc_url?t`<div style="margin-top:10px"><a class="btn sm" href=${e.doc_url} target="_blank" rel="noopener"><${ne} name="doc" /> Ouvrir le document (Google Docs)</a> <span class="faint mono" style="font-size:11px">${e.doc_url}</span></div>`:e.doc_mode==="text"&&e.doc_body?t`<div style="margin-top:10px"><h4 style="margin:0 0 4px">Texte du mandat</h4><div class="card" style="white-space:pre-wrap;padding:10px">${e.doc_body}</div></div>`:null}function Pt({mode:e,target:n,onClose:a,onDone:s}){let i=Qe(),[r,u]=h(n?n.type:"business"),[c,$]=h(""),[l,o]=h(n||null),[v,d]=h(!1),[m,g]=h(!1),[y,_]=h(String((i.durations||[])[0]||24)),[T,C]=h(""),[j,M]=h(""),[q,J]=h(""),[K,ge]=h({docMode:"none"}),[oe,Q]=E(),ve=S(l?null:"warrants.targets",{type:r,q:c},[r,c,!!l]),Ta=e==="request"?20:5,Li=async()=>{let pe=await oe(()=>A(e==="request"?"warrants.request":"warrants.create",{targetType:l.type||r,targetId:l.id,transactions:v,freeze:m,hours:Number(y),reason:T,reference:j,investigationId:q.trim()||void 0,...K}),e==="request"?"Demande transmise aux magistrats.":"Mandat délivré.");pe&&(s&&s(pe),a())};return t`<${I} wide title=${e==="request"?"Demande de mandat":"Délivrer un mandat"} onClose=${a} footer=${t`
    <${p} onClick=${a}>Annuler</${p}>
    <${p} kind="primary" icon=${e==="request"?"send":"gavel"} busy=${Q} disabled=${!l||!v&&!m||T.trim().length<Ta||ra(K)} onClick=${Li}>${e==="request"?"Envoyer la demande":"Délivrer le mandat"}</${p}>`}>
    <div class="grid c2">
      <${f} label="Cible">
        ${l?t`<div class="row between alert info"><span><b>${l.label}</b> <span class="faint">· ${qe[l.type||r]}</span></span>
          ${n?null:t`<${p} size="sm" kind="ghost" icon="x" onClick=${()=>o(null)}>Changer</${p}>`}</div>`:t`<div class="col" style="gap:6px">
          <${R} value=${r} onChange=${pe=>u(pe.currentTarget.value)} options=${[{value:"business",label:"Entreprise"},{value:"person",label:"Particulier"}]} />
          <${Z} value=${c} onInput=${$} placeholder=${r==="person"?"Nom, prénom (2 lettres min.)…":"Nom de l'entreprise…"} />
          <div class="list card flush" style="max-height:170px;overflow:auto">
            ${(ve.data||[]).map(pe=>t`<div class="item" onClick=${()=>o({...pe,type:r})}><b>${pe.label}</b> <span class="faint" style="font-size:12px">${pe.sub}</span></div>`)}
            ${ve.data&&!ve.data.length?t`<div class="faint" style="padding:10px">Aucun résultat.</div>`:null}
          </div></div>`}
      </${f}>
      <div class="col">
        <${f} label="Droits ${e==="request"?"demandés":"accordés"}">
          <div class="col" style="gap:6px">
            <${X} label="Consultation des mouvements bancaires" checked=${v} onChange=${d} />
            <${X} label="Gel et mise sous séquestre des avoirs" checked=${m} onChange=${g} />
          </div>
        </${f}>
        <${f} label="Durée"><${R} value=${y} onChange=${pe=>_(pe.currentTarget.value)} options=${(i.durations||[]).map(pe=>({value:String(pe),label:kt(pe)}))} /></${f}>
      </div>
    </div>
    <${f} label=${e==="request"?"Exposé des motifs":"Motif"} hint=${`${T.trim().length} caractère(s) — ${Ta} minimum.`}>
      <${U} value=${T} onInput=${pe=>C(pe.currentTarget.value)} placeholder=${e==="request"?"Faits constatés, éléments de l'enquête, nécessité de la mesure…":"Motif de la décision"} />
    </${f}>
    <div class="grid c2">
      <${f} label="Référence (facultatif)"><${z} value=${j} maxLength=${60} onInput=${pe=>M(pe.currentTarget.value)} placeholder="N° de procédure, PV…" /></${f}>
      <${f} label="Enquête liée (facultatif)" hint="Identifiant de l'enquête M.C.C.A."><${z} value=${q} maxLength=${26} onInput=${pe=>J(pe.currentTarget.value)} /></${f}>
    </div>
    <${oa} value=${K} onChange=${ge} />
  </${I}>`}var bo={declared:["Déclarée","info"],paying:["Paiement en cours","warn"],paid:["Payée","ok"],reset:["Annulée",""]};function Is({params:e={},session:n,open:a}){let[s,i]=h(e.tab||(e.identifier?"people":"companies")),r=S("registry.proposals",{status:"pending"},[]);return H(()=>{e.tab&&i(e.tab)},[e._t]),t`<${D} title="Registre des entreprises & fiches" sub="Registre officiel, fiches entreprises et particuliers. Toute consultation est journalisée.">
    <${W} value=${s} onChange=${i} tabs=${[{id:"companies",label:"Entreprises"},{id:"people",label:"Particuliers"},{id:"proposals",label:"Corrections proposées",count:(r.data||[]).length}]} />
    ${s==="companies"?t`<${fo} initialJob=${e.job} session=${n} open=${a} />`:null}
    ${s==="people"?t`<${xo} initial=${e.identifier} session=${n} open=${a} />`:null}
    ${s==="proposals"?t`<${ko} session=${n} onChange=${r.reload} />`:null}
  </${D}>`}function fo({initialJob:e,session:n,open:a}){let s=Qe(),[i,r]=h(""),[u,c]=h(""),[$,l]=h(""),[o,v]=h(""),[d,m]=h(e||null),g=S("registry.companies",{q:i,statut:u,sector:$,status:o},[i,u,$,o]);return t`<${Ye}
    left=${t`<${b} flush>
      <div class="col" style="padding:10px;gap:6px">
        <${Z} value=${i} onInput=${r} placeholder="Nom, métier, avocat, téléphone…" />
        <div class="row" style="gap:6px">
          <${R} value=${u} onChange=${y=>c(y.currentTarget.value)} placeholder="Tous statuts" options=${s.statuts} />
          <${R} value=${$} onChange=${y=>l(y.currentTarget.value)} placeholder="Tous secteurs" options=${s.sectors.map(y=>({value:y.id,label:y.label}))} />
        </div>
        <${R} value=${o} onChange=${y=>v(y.currentTarget.value)} placeholder="Toutes situations" options=${Object.entries(Me).map(([y,_])=>({value:y,label:_[0]}))} />
      </div>
      <${w} state=${g}>${y=>y.length?t`<div class="list" style="max-height:520px;overflow:auto">${y.map(_=>t`<${Re} key=${_.job} on=${_.job===d} onClick=${()=>m(_.job)}
        title=${_.label} sub=${`${_.statut||"—"} · ${_.sectorLabel}`}
        right=${t`<span class="row" style="gap:4px">${_.seized?t`<${k} tone="gold">Séquestre</${k}>`:null}${_.warrant?t`<${k} tone="info">Mandat</${k}>`:null}${_.proposals?t`<${k} tone="warn">${_.proposals}</${k}>`:null}${_.status!=="active"?t`<${V} status=${_.status} map=${Me} />`:null}</span>`} />`)}</div>`:t`<${B} text="Aucune entreprise." />`}</${w}>
    </${b}>`}
    right=${d?t`<${go} key=${d} job=${d} session=${n} open=${a} onChanged=${g.reload} />`:t`<${b}><${B} icon="building" text="Sélectionnez une entreprise." /></${b}>`} />`}function go({job:e,session:n,open:a,onChanged:s}){let i=S("registry.company",{job:e},[e]),[r,u]=h("fiche"),[c,$]=h(!1),[l,o]=h(!1);if(i.loading&&!i.data)return t`<${b}><${Ce} /></${b}>`;if(i.error)return t`<${Ge} error=${i.error} onRetry=${i.reload} />`;let v=i.data,d=v.company,m=()=>{i.reload(),s&&s()};return t`<div class="col">
    <${b} title=${t`${d.label} <span class="faint mono" style="font-size:11px;text-transform:none">${d.job}</span>`} actions=${t`
      <${V} status=${d.status} map=${Me} />
      <${Ae} kind="company_public" refId=${d.job} />
      ${v.canEdit?t`<${p} size="sm" icon="pen" onClick=${()=>$(!0)}>Modifier</${p}>`:null}`}>
      <div class="grid c4">
        <${N} label="Statut juridique" value=${t`<span style="font-size:15px">${d.statut||"—"}</span>`} />
        <${N} label="Secteur" value=${t`<span style="font-size:15px">${v.public.sectorLabel}</span>`} />
        <${N} label="Employés" value=${v.esx?v.esx.employees:"—"} />
        <${N} label="Compte société" value=${v.society!==void 0?x(v.society):"🔒"} tone=${v.seizure?"warn":""} hint=${v.seizure?"Sous séquestre":""} />
      </div>
    </${b}>
    ${v.warrant?t`<div class="alert info row" style="gap:8px"><b>Mandat actif</b><${Ie} tx=${v.warrant.transactions} fr=${v.warrant.freeze} /></div>`:null}
    <${W} value=${r} onChange=${u} tabs=${[{id:"fiche",label:"Fiche"},{id:"staff",label:"Employés"},{id:"finance",label:"Finances"},{id:"legal",label:"Mandats & séquestre",count:v.warrants.filter(g=>g.state==="active").length},{id:"proposals",label:"Corrections",count:v.proposals.filter(g=>g.status==="pending").length}]} />
    ${r==="fiche"?t`<div class="grid c2">
      <${b} title="Identification">
        <${Y} items=${[["Raison sociale",d.label],["Métier ESX",t`<code class="mono">${d.job}</code>`],["Statut juridique",d.statut||"—"],["Secteur",v.public.sectorLabel],["Date d'enregistrement",O(d.registered_at)],["Situation",t`<${V} status=${d.status} map=${Me} />`],d.meta&&d.meta.owner?["Dirigeant déclaré",d.meta.owner.name||d.meta.owner.identifier]:null,["Avocat désigné",d.lawyer||"—"],["Adresse",d.address||"—"],["Téléphone de l'entreprise",d.phone||"—"],["Téléphone du patron",d.boss_phone||"—"]]} />
      </${b}>
      <div class="col">
        <${b} title="Compte rendu public" actions=${t`<span class="faint" style="font-size:11.5px">Visible du public et projetable</span>`}>
          ${d.public_note?t`<div style="white-space:pre-wrap">${d.public_note}</div>`:t`<div class="faint">Aucun compte rendu public.</div>`}
        </${b}>
        <${b} title="Livre de comptes">
          <${Y} items=${[["Lien",d.book_url?t`<${ie} href=${d.book_url}>Ouvrir le livre</${ie}>`:"—"],["Identifiant",d.book_login||"—"],["Mot de passe",d.book_password?t`<code class="mono">${d.book_password}</code>`:"—"]]} />
        </${b}>
        ${d.meta&&(d.meta.cases||d.meta.statusHistory||d.meta.legacy_notes)?t`<${b} title="Historique">
          <div class="timeline">
            ${(d.meta.cases||[]).map(g=>t`<div class="ev gold"><b>${g.type==="company_takeover"?"Reprise":"Création"}</b> — dossier ${g.number}<div class="faint" style="font-size:12px">${O(g.at)}</div></div>`)}
            ${(d.meta.statusHistory||[]).map(g=>t`<div class="ev ${g.to==="active"?"ok":"bad"}">${Me[g.to]?Me[g.to][0]:g.to} — ${g.by}<div class="faint" style="font-size:12px">${L(g.at)}${g.reason?" · "+g.reason:""}</div></div>`)}
            ${d.meta.legacy_notes?t`<div class="ev">Notes reprises de l'ancien registre (internes)<div class="muted" style="font-size:12px;white-space:pre-wrap">${d.meta.legacy_notes}</div></div>`:null}
          </div>
        </${b}>`:null}
      </div>
    </div>`:null}
    ${r==="staff"?t`<${b} flush>${v.employees?t`<${P} rowKey="identifier" rows=${v.employees} empty="Aucun employé." columns=${[{key:"name",label:"Nom",render:g=>t`${g.name} ${g.boss?t`<${k} tone="gold">Direction</${k}>`:null}`},{key:"gradeLabel",label:"Grade"},{key:"phone",label:"Téléphone",render:g=>g.phone||"—"}]} />`:t`<div style="padding:12px">${v.locks.employees?t`<${dt} title="Liste des employés" />`:t`<${B} text="Liste des employés non communiquée par Orion (contrôle sur place)." />`}</div>`}</${b}>`:null}
    ${r==="finance"?t`<div class="col">
      <${b} title="Déclarations récentes" flush>${v.declarations.length?t`<${P} rows=${v.declarations} columns=${[{key:"week",label:"Semaine",render:g=>O(g.week)},{key:"revenue",label:"Chiffre d'affaires",num:!0,render:g=>x(g.revenue)},{key:"charges",label:"Charges",num:!0,render:g=>x(g.charges)},{key:"tax",label:"Impôt",num:!0,render:g=>x(g.tax+(g.surcharge||0))},{key:"status",label:"État",render:g=>g.missing?t`<${k} tone="bad">Non déclarée</${k}>`:t`<${V} status=${g.status} map=${bo} />`}]} />`:t`<${B} text="Aucune déclaration enregistrée." />`}</${b}>
      <${b} title="Mouvements bancaires (30 jours)" flush>
        ${v.transactions?t`<${sa} rows=${v.transactions} />`:t`<div style="padding:12px">${v.locks.transactions?t`<${dt} title="Mouvements bancaires" text="Mandat « transactions » requis." />`:t`<${B} text="Non disponible." />`}</div>`}
      </${b}>
      ${v.locks.vehicles?t`<${dt} title="Véhicules de l'entreprise" text="Sous mandat : consultation sur place ou via le registre du véhicule." />`:null}
    </div>`:null}
    ${r==="legal"?t`<div class="col">
      <${b} title="Mandats" flush actions=${te(n.role,"mcca")?t`<${p} size="sm" icon="gavel" onClick=${()=>o(!0)}>Demander un mandat</${p}>`:null}>
        <${ia} rows=${v.warrants} onRow=${g=>a&&a("justice.warrants",{id:g.id})} />
      </${b}>
      <${b} title="Séquestre">${v.seizure?t`<div class="col">
        <div class="row between"><${V} status=${v.seizure.status} map=${Ke} /><b style="font-size:18px">${x(v.seizure.total)}</b></div>
        <div class="faint" style="font-size:12.5px">Posé par ${v.seizure.agent_name} le ${L(v.seizure.created_at)}</div>
        ${v.canFreeze&&n.device==="pc"?t`<div class="row end"><${p} size="sm" icon="lock" onClick=${()=>a("mcca.seizures",{id:v.seizure.id})}>Ouvrir le séquestre</${p}></div>`:null}
      </div>`:t`<div class="faint">Aucun séquestre en cours.</div>`}</${b}>
    </div>`:null}
    ${r==="proposals"?t`<${b} flush><${ca} rows=${v.proposals} canDecide=${v.canEdit} onChange=${m} /></${b}>`:null}
    ${c?t`<${ho} company=${d} onClose=${()=>$(!1)} onDone=${m} />`:null}
    ${l?t`<${Pt} mode="request" target=${{type:"business",id:d.job,label:d.label}} onClose=${()=>o(!1)} onDone=${m} />`:null}
  </div>`}var yo=e=>{if(!e)return"";let n=new Date(Number(e));return`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,"0")}-${String(n.getDate()).padStart(2,"0")}`};function ho({company:e,onClose:n,onDone:a}){let s=Qe(),[i,r]=h({statut:e.statut||"",sector:e.sector||"",status:e.status,lawyer:e.lawyer||"",address:e.address||"",phone:e.phone||"",boss_phone:e.boss_phone||"",public_note:e.public_note||"",registered_at:yo(e.registered_at),reason:""}),[u,c]=E(),$=o=>v=>r({...i,[o]:v.currentTarget.value}),l=async()=>{await u(()=>A("registry.update",{job:e.job,...i}),"Fiche mise à jour.")&&(a(),n())};return t`<${I} wide title=${`Modifier la fiche — ${e.label}`} onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}><${p} kind="primary" busy=${c} onClick=${l}>Enregistrer</${p}>`}>
    <div class="grid c3">
      <${f} label="Statut juridique"><${R} value=${i.statut} onChange=${$("statut")} placeholder="—" options=${s.statuts} /></${f}>
      <${f} label="Secteur d'activité"><${R} value=${i.sector} onChange=${$("sector")} options=${s.sectors.map(o=>({value:o.id,label:o.label}))} /></${f}>
      <${f} label="Situation"><${R} value=${i.status} onChange=${$("status")} options=${Object.entries(Me).map(([o,v])=>({value:o,label:v[0]}))} /></${f}>
    </div>
    ${i.status!==e.status&&i.status!=="active"?t`<${f} label="Motif (obligatoire)"><${z} value=${i.reason} onInput=${$("reason")} placeholder="Motif de la suspension / fermeture" /></${f}>`:null}
    <div class="grid c2">
      <${f} label="Avocat désigné"><${z} value=${i.lawyer} maxLength=${150} onInput=${$("lawyer")} /></${f}>
      <${f} label="Date d'enregistrement"><${z} type="date" value=${i.registered_at} onInput=${$("registered_at")} /></${f}>
      <${f} label="Adresse"><${z} value=${i.address} maxLength=${200} onInput=${$("address")} /></${f}>
      <div class="grid c2">
        <${f} label="Tél. entreprise"><${z} value=${i.phone} onInput=${$("phone")} /></${f}>
        <${f} label="Tél. patron"><${z} value=${i.boss_phone} onInput=${$("boss_phone")} /></${f}>
      </div>
    </div>
    <${f} label="Compte rendu public" hint="Visible de tous (annuaire, 2ᵉ écran). Aucune information d'enquête."><${U} value=${i.public_note} maxLength=${1e3} onInput=${$("public_note")} /></${f}>
  </${I}>`}function ca({rows:e,canDecide:n,onChange:a,showCompany:s}){let i=Qe(),[r,u]=E(),c=o=>(i.fieldLabels||{})[o]||o,$=(o,v)=>o==="sector"&&(i.sectors.find(d=>d.id===v)||{}).label||v,l=async(o,v)=>{let d=v?await F("Accepter la correction ?",`La fiche ${o.job_label} sera mise à jour.`,{okLabel:"Accepter",input:{label:"Commentaire (facultatif)"}}):await F("Refuser la correction","",{danger:!0,okLabel:"Refuser",input:{label:"Motif du refus",required:!0}});if(d===null||d===!1)return;await r(()=>A("registry.proposals.decide",{id:o.id,accept:v,decision:d||""}),v?"Correction appliquée.":"Correction refusée.")&&a&&a()};return e.length?t`<div class="list">${e.map(o=>t`<div class="item" style="cursor:default" key=${o.id}>
    <div class="row between"><div><b>${s?o.job_label+" — ":""}${o.proposer_name}</b> <span class="faint" style="font-size:12px">${ce(o.created_at)}</span></div><${V} status=${o.status} map=${zs} /></div>
    <table class="table" style="margin:6px 0"><tbody>${Object.entries(o.changes||{}).map(([v,d])=>t`<tr><td class="muted" style="width:34%">${c(v)}</td>
      <td><s class="faint">${$(v,(o.previous||{})[v])||"—"}</s> → <b>${$(v,d)||"—"}</b></td></tr>`)}</tbody></table>
    ${o.message?t`<div class="muted" style="font-size:12.5px;white-space:pre-wrap">« ${o.message} »</div>`:null}
    ${o.decision?t`<div class="faint" style="font-size:12px">Décision de ${o.decided_name||"—"} : ${o.decision}</div>`:null}
    ${n&&o.status==="pending"?t`<div class="row end" style="margin-top:6px"><${p} size="sm" kind="danger" busy=${u} onClick=${()=>l(o,!1)}>Refuser</${p}><${p} size="sm" kind="primary" icon="check" busy=${u} onClick=${()=>l(o,!0)}>Accepter</${p}></div>`:null}
  </div>`)}</div>`:t`<${B} text="Aucune proposition de correction." />`}function ko({session:e,onChange:n}){let[a,s]=h("pending"),i=S("registry.proposals",{status:a},[a]);return t`<${b} flush title="Corrections proposées par les patrons" actions=${t`<${R} value=${a} onChange=${r=>s(r.currentTarget.value)} options=${[{value:"pending",label:"À traiter"},{value:"all",label:"Toutes"}]} />`}>
    <${w} state=${i}>${r=>t`<${ca} rows=${r} showCompany canDecide=${te(e.role,"mcca.tax")} onChange=${()=>{i.reload(),n&&n()}} />`}</${w}>
  </${b}>`}function xo({initial:e,session:n,open:a}){let[s,i]=h(""),[r,u]=h(e||null),c=S(s.trim().length>=2?"registry.people":null,{q:s.trim()},[s]);return t`<${Ye}
    left=${t`<${b} flush>
      <div style="padding:10px"><${Z} value=${s} onInput=${i} placeholder="Nom, prénom, identifiant (2 lettres min.)" /></div>
      ${s.trim().length<2?t`<${B} icon="user" text="Recherchez une personne." />`:t`<${w} state=${c}>${$=>$.length?t`<div class="list" style="max-height:520px;overflow:auto">${$.map(l=>t`<${Re} key=${l.identifier} on=${l.identifier===r} onClick=${()=>u(l.identifier)} title=${l.name} sub=${`${l.jobLabel||"—"}${l.dob?" · né(e) le "+l.dob:""}`} />`)}</div>`:t`<${B} text="Aucun résultat." />`}</${w}>`}
    </${b}>`}
    right=${r?t`<${wo} key=${r} identifier=${r} session=${n} open=${a} />`:t`<${b}><${B} icon="user" text="Sélectionnez une personne." /></${b}>`} />`}function wo({identifier:e,session:n,open:a}){let s=S("registry.person",{identifier:e},[e]),[i,r]=h(!1);if(s.loading&&!s.data)return t`<${b}><${Ce} /></${b}>`;if(s.error)return t`<${Ge} error=${s.error} onRetry=${s.reload} />`;let u=s.data,c=u.identity;return t`<div class="col">
    <${b} title=${u.name} actions=${t`${u.warrant?t`<${Ie} tx=${u.warrant.transactions} fr=${u.warrant.freeze} />`:t`<${k}>Sans mandat</${k}>`}
      <${p} size="sm" icon="gavel" onClick=${()=>r(!0)}>Demander un mandat</${p}>`}>
      ${c?t`<${Y} items=${[["Nom",`${c.firstname} ${c.lastname}`],["Date de naissance",c.dob||"—"],["Sexe",c.sex==="m"?"Homme":c.sex==="f"?"Femme":c.sex||"—"],["Téléphone",c.phone||"—"],["Emploi",`${c.jobLabel||"—"}${c.grade?" — "+c.grade:""}`],["Identifiant",t`<code class="mono" style="font-size:11.5px">${u.identifier}</code>`]]} />`:t`<${dt} title="Identité" />`}
    </${b}>
    <div class="grid c2">
      <${b} title="Solde bancaire">${u.bank!==void 0?t`<div style="font-size:22px;font-weight:700">${x(u.bank)}</div>`:u.locks.balance?t`<${dt} title="Solde" />`:t`<div class="faint">Non communiqué.</div>`}</${b}>
      <${b} title="Séquestre">${u.seizure?t`<div class="row between"><${V} status=${u.seizure.status} map=${Ke} /><b>${x(u.seizure.total)}</b></div>`:t`<div class="faint">Aucun séquestre en cours.</div>`}</${b}>
    </div>
    <${b} title="Mouvements bancaires (30 jours)" flush>${u.transactions?t`<${sa} rows=${u.transactions} />`:t`<div style="padding:12px">${u.locks.transactions?t`<${dt} title="Mouvements bancaires" text="Mandat « transactions » requis." />`:t`<${B} text="Non disponible." />`}</div>`}</${b}>
    <${b} title="Mandats" flush><${ia} rows=${u.warrants} onRow=${$=>a&&a("justice.warrants",{id:$.id})} /></${b}>
    <div class="faint" style="font-size:12px">Véhicules : jamais communiqués par Orion (enquête de terrain).</div>
    ${i?t`<${Pt} mode="request" target=${{type:"person",id:u.identifier,label:u.name}} onClose=${()=>r(!1)} onDone=${s.reload} />`:null}
  </div>`}function Rs(){let[e,n]=h(""),[a,s]=h(null),i=S("registry.companies",{q:e},[e]),r=S(a?"registry.lookup":null,{job:a},[a]);return a?t`<${D} title="Business Lookup" actions=${t`<${p} icon="back" onClick=${()=>s(null)}>Retour</${p}>`}>
      <${w} state=${r}>${u=>t`<div class="col">
        <${b} title=${u.label} actions=${t`<${V} status=${u.status} map=${Me} />`}>
          <${Y} items=${[["Statut juridique",u.statut||"—"],["Secteur",u.sectorLabel],["Adresse",u.address||"—"],["Avocat",u.lawyer||"—"],["Téléphone",u.phone||"—"],["Tél. patron",u.boss_phone||"—"],["Employés",u.employees??"—"],["Enregistrée le",O(u.registered_at)]]} />
        </${b}>
        <div class="grid c2">
          <${b} title="Direction">${u.bosses.length?t`<div class="list">${u.bosses.map(c=>t`<div class="item" style="cursor:default"><b>${c.name}</b> <span class="faint">· ${c.grade}</span><div class="faint" style="font-size:12px">${c.phone||"—"}</div></div>`)}</div>`:t`<div class="faint">Aucun dirigeant en poste.</div>`}</${b}>
          <${b} title="Situation judiciaire">
            <div class="col" style="gap:6px">
              ${u.warrant?t`<div class="row between"><span>Mandat actif</span><${Ie} tx=${u.warrant.transactions} fr=${u.warrant.freeze} /></div><div class="faint" style="font-size:12px">${Be(u.warrant.expires_at-Date.now())}</div>`:t`<div class="faint">Aucun mandat actif.</div>`}
              ${u.seized?t`<${k} tone="gold">Avoirs sous séquestre</${k}>`:null}
            </div>
          </${b}>
        </div>
        ${u.public_note?t`<${b} title="Compte rendu public"><div style="white-space:pre-wrap">${u.public_note}</div></${b}>`:null}
        <div class="faint" style="font-size:12px">Fiche complète (finances, employés, mandats) : poste Orion OS ou site M.C.C.A.</div>
      </div>`}</${w}>
    </${D}>`:t`<${D} title="Business Lookup" sub="Recherche d'entreprise — lecture seule.">
    <${Z} value=${e} onInput=${n} placeholder="Nom de l'entreprise, téléphone…" />
    <${b} flush><${w} state=${i}>${u=>u.length?t`<div class="list">${u.map(c=>t`<${Re} key=${c.job} onClick=${()=>s(c.job)} title=${c.label} sub=${`${c.statut||"—"} · ${c.sectorLabel}${c.phone?" · "+c.phone:""}`}
      right=${t`<span class="row" style="gap:4px">${c.warrant?t`<${k} tone="info">Mandat</${k}>`:null}<${V} status=${c.status} map=${Me} /></span>`} />`)}</div>`:t`<${B} text="Aucune entreprise." />`}</${w}></${b}>
  </${D}>`}function Es({session:e}){let n=S("business.registry.mine",{},[]),[a,s]=h(!1),[i,r]=h(!1),[u,c]=E();return t`<${D} title="Ma fiche au registre" sub="Informations officielles de votre entreprise auprès du M.C.C.A.">
    <${w} state=${n}>${$=>{let l=$.company;return l?t`<div class="col">
        <${b} title=${l.label} actions=${t`<${V} status=${l.status} map=${Me} />${l.status!=="closed"?t`<${p} size="sm" kind="primary" icon="pen" disabled=${!!$.pending} onClick=${()=>s(!0)}>Proposer une correction</${p}>`:null}`}>
          <${Y} items=${[["Statut juridique",l.statut||"—"],["Secteur d'activité",l.sectorLabel],["Date d'enregistrement",O(l.registered_at)],["Avocat désigné",l.lawyer||"—"],["Adresse",l.address||"—"],["Téléphone de l'entreprise",l.phone||"—"],["Téléphone du patron",l.boss_phone||"—"]]} />
          ${l.public_note?t`<div class="alert" style="margin-top:10px;white-space:pre-wrap"><b>Compte rendu public</b><br />${l.public_note}</div>`:null}
        </${b}>
        ${$.pending?t`<div class="alert warn row between"><span>Une correction est en attente de validation par le M.C.C.A (${ce($.pending.created_at)}).</span>
          <${p} size="sm" busy=${c} onClick=${async()=>{await u(()=>A("business.registry.cancel",{id:$.pending.id}),"Proposition retirée.")&&n.reload()}}>Retirer</${p}></div>`:null}
        <${b} title="Livre de comptes" actions=${t`<${p} size="sm" icon="link" onClick=${()=>r(!0)}>${l.book_url?"Modifier":"Renseigner"}</${p}>`}>
          <${Y} items=${[["Lien",l.book_url?t`<${ie} href=${l.book_url}>Ouvrir</${ie}>`:"Non renseigné"],["Identifiant",l.book_login||"—"],["Mot de passe",l.hasBookPassword?"Enregistré":"—"]]} />
        </${b}>
        <${b} title="Historique des corrections" flush><${ca} rows=${$.proposals} /></${b}>
        ${a?t`<${_o} company=${l} onClose=${()=>s(!1)} onDone=${n.reload} />`:null}
        ${i?t`<${Co} company=${l} onClose=${()=>r(!1)} onDone=${n.reload} />`:null}
      </div>`:t`<${b}><${B} icon="building" text="La fiche de votre entreprise est en cours de création au registre." /></${b}>`}}</${w}>
  </${D}>`}function _o({company:e,onClose:n,onDone:a}){let s=Qe(),[i,r]=h({statut:e.statut||"",sector:e.sector||"",lawyer:e.lawyer||"",address:e.address||"",phone:e.phone||"",boss_phone:e.boss_phone||"",public_note:e.public_note||""}),[u,c]=h(""),[$,l]=E(),o=m=>g=>r({...i,[m]:g.currentTarget.value}),v=Object.fromEntries(Object.entries(i).filter(([m,g])=>String(g)!==String(e[m]??""))),d=async()=>{await $(()=>A("business.registry.propose",{changes:v,message:u}),"Proposition envoyée au M.C.C.A.")&&(a(),n())};return t`<${I} wide title="Proposer une correction" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" icon="send" busy=${l} disabled=${!Object.keys(v).length} onClick=${d}>Envoyer (${Object.keys(v).length} champ${Object.keys(v).length>1?"s":""})</${p}>`}>
    <div class="alert info">Modifiez les champs à corriger. Un agent du M.C.C.A validera votre proposition.</div>
    <div class="grid c2">
      <${f} label="Statut juridique"><${R} value=${i.statut} onChange=${o("statut")} placeholder="—" options=${s.statuts} /></${f}>
      <${f} label="Secteur d'activité"><${R} value=${i.sector} onChange=${o("sector")} options=${s.sectors.map(m=>({value:m.id,label:m.label}))} /></${f}>
      <${f} label="Avocat désigné"><${z} value=${i.lawyer} maxLength=${150} onInput=${o("lawyer")} /></${f}>
      <${f} label="Adresse"><${z} value=${i.address} maxLength=${200} onInput=${o("address")} /></${f}>
      <${f} label="Téléphone de l'entreprise"><${z} value=${i.phone} onInput=${o("phone")} /></${f}>
      <${f} label="Téléphone du patron"><${z} value=${i.boss_phone} onInput=${o("boss_phone")} /></${f}>
    </div>
    <${f} label="Compte rendu public"><${U} value=${i.public_note} maxLength=${1e3} onInput=${o("public_note")} /></${f}>
    <${f} label="Message au M.C.C.A (facultatif)"><${U} value=${u} maxLength=${1e3} onInput=${m=>c(m.currentTarget.value)} placeholder="Justification, pièces disponibles…" /></${f}>
  </${I}>`}function Co({company:e,onClose:n,onDone:a}){let[s,i]=h(e.book_url||""),[r,u]=h(e.book_login||""),[c,$]=h(""),[l,o]=E();return t`<${I} title="Livre de comptes" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}><${p} kind="primary" busy=${o} onClick=${async()=>{await l(()=>A("business.registry.setBook",{url:s,login:r,password:c}),"Livre de comptes enregistré.")&&(a(),n())}}>Enregistrer</${p}>`}>
    <${f} label="Lien Google Sheets" hint="https://docs.google.com/spreadsheets/… — laisser vide pour retirer."><${z} value=${s} onInput=${d=>i(d.currentTarget.value)} /></${f}>
    <${f} label="Identifiant (facultatif)"><${z} value=${r} maxLength=${100} onInput=${d=>u(d.currentTarget.value)} /></${f}>
    <${f} label="Mot de passe (facultatif)" hint=${e.hasBookPassword?"Laisser vide pour conserver le mot de passe actuel.":""}><${z} type="password" value=${c} maxLength=${200} onInput=${d=>$(d.currentTarget.value)} /></${f}>
  </${I}>`}function js({params:e={},session:n,open:a}){let s=te(n.role,"judge"),i=te(n.role,"mcca"),[r,u]=h(e.tab||"warrants"),[c,$]=h(null),[l,o]=h(0),v=S("warrants.requests",{status:"pending"},[l]);return H(()=>{e.tab?u(e.tab):e.id&&u("warrants")},[e._t]),t`<${D} title="Mandats DOJ" sub=${s?"Délivrance, décisions et révocations — Department of Justice.":"Demandes de mandat et suivi des mandats délivrés."}
    actions=${t`${i?t`<${p} icon="send" onClick=${()=>$("request")}>Demander un mandat</${p}>`:null}
      ${s?t`<${p} kind="primary" icon="gavel" onClick=${()=>$("create")}>Délivrer un mandat</${p}>`:null}`}>
    <${W} value=${r} onChange=${u} tabs=${[{id:"warrants",label:"Mandats"},{id:"requests",label:"Demandes",count:(v.data||[]).length}]} />
    ${r==="warrants"?t`<${Ao} key=${"w"+l} initial=${e.tab?null:e.id} session=${n} open=${a} />`:t`<${So} key=${"r"+l} initial=${e.tab==="requests"?e.id:null} session=${n} onChange=${()=>o(l+1)} />`}
    ${c?t`<${Pt} mode=${c} onClose=${()=>$(null)} onDone=${()=>{o(l+1),u(c==="request"?"requests":"warrants")}} />`:null}
  </${D}>`}function Ao({initial:e,session:n,open:a}){let[s,i]=h(e?"all":"active"),[r,u]=h(""),[c,$]=h(e||null),l=S("warrants.list",{filter:s,q:r},[s,r]);return t`<${Ye}
    left=${t`<${b} flush>
      <div class="col" style="padding:10px;gap:6px">
        <${Z} value=${r} onInput=${u} placeholder="Cible, n°, référence, juge…" />
        <${R} value=${s} onChange=${o=>i(o.currentTarget.value)} options=${[{value:"active",label:"Actifs"},{value:"expired",label:"Expirés"},{value:"revoked",label:"Révoqués"},{value:"all",label:"Tous"}]} />
      </div>
      <${w} state=${l}>${o=>o.length?t`<div class="list" style="max-height:520px;overflow:auto">${o.map(v=>t`<${Re} key=${v.id} on=${v.id===c} onClick=${()=>$(v.id)}
        title=${v.target_label} sub=${`${v.number} · ${qe[v.target_type]} · ${v.state==="active"?Be(v.remaining_ms):L(v.expires_at)}`} right=${t`<${xt} w=${v} />`} />`)}</div>`:t`<${B} icon="gavel" text="Aucun mandat." />`}</${w}>
    </${b}>`}
    right=${c?t`<${To} key=${c} id=${c} session=${n} open=${a} onChange=${l.reload} />`:t`<${b}><${B} icon="gavel" text="Sélectionnez un mandat." /></${b}>`} />`}function To({id:e,session:n,open:a,onChange:s}){let i=S("warrants.get",{id:e},[e]),[r,u]=E();if(i.loading&&!i.data)return t`<${b}><${Ce} /></${b}>`;if(i.error)return t`<${Ge} error=${i.error} onRetry=${i.reload} />`;let{warrant:c,request:$,seizures:l,investigation:o,canRevoke:v,canTransmit:d}=i.data,m=()=>{i.reload(),s&&s()},g=async()=>{let T=await F(`Révoquer le mandat ${c.number} ?`,"Les séquestres liés seront levés automatiquement.",{danger:!0,okLabel:"Révoquer",input:{label:"Motif (facultatif)"}});T!==null&&await r(()=>A("warrants.revoke",{id:c.id,reason:T}),"Mandat révoqué.")&&m()},y=async()=>{await F("Transmettre le mandat à l'entreprise ?",`Une copie du mandat sera déposée dans l'Espace entreprise de ${c.target_label}.`,{okLabel:"Transmettre"})&&await r(()=>A("warrants.transmit",{id:c.id}),"Mandat transmis à l'entreprise.")&&m()},_=()=>a&&(c.target_type==="business"?a("mcca.registry",{tab:"companies",job:c.target_id}):a("mcca.registry",{tab:"people",identifier:c.target_id}));return t`<div class="col">
    <${b} title=${t`Mandat <span class="mono">${c.number}</span>`} actions=${t`<${xt} w=${c} />`}>
      <${Y} items=${[["Cible",t`<b>${c.target_label}</b> <span class="faint">· ${qe[c.target_type]}</span>`],["Droits",t`<${Ie} tx=${c.can_transactions} fr=${c.can_freeze} />`],["Délivré par",`${c.judge_name} — ${L(c.created_at)}`],["Durée",c.hours?kt(c.hours):"—"],["Échéance",t`${L(c.expires_at)}${c.state==="active"?t` <span class="faint">(${Be(c.remaining_ms)})</span>`:""}`],c.reference?["Référence",c.reference]:null,o?["Enquête",`${o.number} — ${o.title}`]:c.investigation_id?["Enquête",t`<code class="mono">${c.investigation_id}</code>`]:null,c.revoked?["Révocation",`${c.revoked_name||"—"} — ${L(c.revoked_at)}${c.revoke_reason?" · "+c.revoke_reason:""}`]:null,c.target_type==="business"?["Transmission",c.transmitted_at?`Transmis le ${L(c.transmitted_at)}`:"Non transmis"]:null]} />
      <div style="margin-top:10px;white-space:pre-wrap" class="muted">${c.reason}</div>
      <${la} w=${c} />
      <div class="row end wrap" style="margin-top:12px">
        ${te(n.role,"mcca.view")&&n.device!=="tablet"?t`<${p} size="sm" icon="doc" onClick=${_}>Ouvrir la fiche</${p}>`:null}
        ${d?t`<${p} size="sm" icon="send" busy=${u} onClick=${y}>Transmettre à l'entreprise</${p}>`:null}
        ${v?t`<${p} size="sm" kind="danger" busy=${u} onClick=${g}>Révoquer</${p}>`:null}
      </div>
    </${b}>
    ${$?t`<${b} title="Demande d'origine"><${Y} items=${[["N°",$.number],["Agent",`${$.agent_name} — ${L($.created_at)}`],$.decision?["Décision",$.decision]:null]} /></${b}>`:null}
    ${l.length?t`<${b} title="Séquestres liés"><div class="list">${l.map(T=>t`<div class="item" style="cursor:default"><div class="row between"><span>${L(T.created_at)} — ${T.agent_name}</span><${V} status=${T.status} map=${Ke} /></div></div>`)}</div></${b}>`:null}
  </div>`}function So({initial:e,session:n,onChange:a}){let[s,i]=h(e?"all":"pending"),[r,u]=h(!1),[c,$]=h(e||null),l=S("warrants.requests",{status:s,mine:r},[s,r]);return t`<${Ye}
    left=${t`<${b} flush>
      <div class="col" style="padding:10px;gap:6px">
        <${R} value=${s} onChange=${o=>i(o.currentTarget.value)} options=${[{value:"pending",label:"En attente"},{value:"accepted",label:"Accordées"},{value:"refused",label:"Refusées"},{value:"all",label:"Toutes"}]} />
        ${te(n.role,"mcca")?t`<${X} label="Mes demandes uniquement" checked=${r} onChange=${u} />`:null}
      </div>
      <${w} state=${l}>${o=>o.length?t`<div class="list" style="max-height:520px;overflow:auto">${o.map(v=>t`<${Re} key=${v.id} on=${v.id===c} onClick=${()=>$(v.id)}
        title=${v.target_label} sub=${`${v.number} · ${v.agent_name} · ${ce(v.created_at)}`} right=${t`<${V} status=${v.status} map=${aa} />`} />`)}</div>`:t`<${B} text="Aucune demande." />`}</${w}>
    </${b}>`}
    right=${c&&l.data&&l.data.find(o=>o.id===c)?t`<${Mo} key=${c} r=${l.data.find(o=>o.id===c)} session=${n} onChange=${()=>{l.reload(),a&&a()}} />`:t`<${b}><${B} text="Sélectionnez une demande." /></${b}>`} />`}function Mo({r:e,session:n,onChange:a}){let s=Qe(),[i,r]=h(String(e.hours)),[u,c]=h(!!e.want_transactions),[$,l]=h(!!e.want_freeze),[o,v]=E(),d=te(n.role,"judge"),m=async y=>{let _=y?await F("Accorder le mandat ?",`${e.target_label} — ${kt(Number(i))}`,{okLabel:"Délivrer",input:{label:"Observations (facultatif)"}}):await F("Refuser la demande","",{danger:!0,okLabel:"Refuser",input:{label:"Motif du refus",required:!0}});_!==null&&await o(()=>A("warrants.decide",{id:e.id,accept:y,decision:_,hours:Number(i),transactions:u,freeze:$}),y?"Mandat délivré.":"Demande refusée.")&&a()},g=async()=>{await F("Retirer cette demande ?","",{danger:!0,okLabel:"Retirer"})&&await o(()=>A("warrants.cancelRequest",{id:e.id}),"Demande retirée.")&&a()};return t`<div class="col">
    <${b} title=${t`Demande <span class="mono">${e.number}</span>`} actions=${t`<${V} status=${e.status} map=${aa} />`}>
      <${Y} items=${[["Cible",t`<b>${e.target_label}</b> <span class="faint">· ${qe[e.target_type]}</span>`],["Droits demandés",t`<${Ie} tx=${e.want_transactions} fr=${e.want_freeze} />`],["Durée demandée",kt(e.hours)],["Rédigée par",`${e.agent_name} — ${L(e.created_at)}`],e.reference?["Référence",e.reference]:null,e.investigation_id?["Enquête",t`<code class="mono">${e.investigation_id}</code>`]:null,e.judge_name?["Magistrat",`${e.judge_name} — ${L(e.decided_at)}`]:null,e.decision?["Décision",e.decision]:null]} />
      <h4 style="margin:12px 0 4px">Exposé des motifs</h4>
      <div style="white-space:pre-wrap">${e.reason}</div>
      <${la} w=${e} />
    </${b}>
    ${d&&e.status==="pending"?t`<${b} title="Décision du magistrat">
      <div class="grid c2">
        <${f} label="Droits accordés"><div class="col" style="gap:6px">
          ${e.want_transactions?t`<${X} label="Consultation des mouvements bancaires" checked=${u} onChange=${c} />`:null}
          ${e.want_freeze?t`<${X} label="Gel et mise sous séquestre des avoirs" checked=${$} onChange=${l} />`:null}
        </div></${f}>
        <${f} label="Durée"><${R} value=${i} onChange=${y=>r(y.currentTarget.value)} options=${(s.durations||[]).map(y=>({value:String(y),label:kt(y)}))} /></${f}>
      </div>
      <div class="row end" style="margin-top:10px">
        <${p} kind="danger" busy=${v} onClick=${()=>m(!1)}>Refuser</${p}>
        <${p} kind="primary" icon="gavel" busy=${v} disabled=${!u&&!$} onClick=${()=>m(!0)}>Accorder</${p}>
      </div>
    </${b}>`:null}
    ${!d&&e.status==="pending"&&(e.agent_identifier===n.role.identifier||te(n.role,"mcca.manage"))?t`<div class="row end"><${p} kind="danger" busy=${v} onClick=${g}>Retirer la demande</${p}></div>`:null}
  </div>`}var zo={pending:["En file","warn"],running:["En cours","info"],done:["Exécutée","ok"],failed:["Échec","bad"]},Do={bank:"Compte bancaire",esx_bank:"Compte bancaire",society:"Compte société",fd:"Compte bancaire (FD)"};function Ns({params:e={}}){let[n,a]=h(e.id?"all":"active"),[s,i]=h(e.id||null),[r,u]=h(!1),c=S("seizures.list",{filter:n},[n]),$=(c.data||[]).filter(l=>l.active).reduce((l,o)=>l+Number(o.total||0),0);return t`<${D} title="Séquestres" sub="Gel des avoirs sur mandat DOJ. L'argent entrant est repris automatiquement tant que le mandat est actif ; levée automatique à son expiration."
    actions=${t`<${p} kind="primary" icon="lock" onClick=${()=>u(!0)}>Nouveau séquestre</${p}>`}>
    <div class="grid c3">
      <${N} label="Séquestres actifs" value=${(c.data||[]).filter(l=>l.active).length} />
      <${N} label="Fonds sous séquestre" value=${x($)} tone="warn" />
      <${N} label="Levées en cours" value=${(c.data||[]).filter(l=>l.status==="releasing").length} />
    </div>
    <${Ye}
      left=${t`<${b} flush>
        <div style="padding:10px"><${R} value=${n} onChange=${l=>a(l.currentTarget.value)} options=${[{value:"active",label:"En cours"},{value:"released",label:"Levés"},{value:"all",label:"Tous"}]} /></div>
        <${w} state=${c}>${l=>l.length?t`<div class="list" style="max-height:480px;overflow:auto">${l.map(o=>t`<${Re} key=${o.id} on=${o.id===s} onClick=${()=>i(o.id)}
          title=${o.target_label} sub=${`${qe[o.target_type]} · ${x(o.total)} · ${ce(o.created_at)}`} right=${t`<${V} status=${o.status} map=${Ke} />`} />`)}</div>`:t`<${B} icon="lock" text="Aucun séquestre." />`}</${w}>
      </${b}>`}
      right=${s?t`<${Io} key=${s} id=${s} onChange=${c.reload} />`:t`<${b}><${B} icon="lock" text="Sélectionnez un séquestre." /></${b}>`} />
    ${r?t`<${Ro} onClose=${()=>u(!1)} onDone=${l=>{c.reload(),i(l.id)}} />`:null}
  </${D}>`}function Io({id:e,onChange:n}){let a=S("seizures.get",{id:e},[e]),[s,i]=E();if(a.loading&&!a.data)return t`<${b}><${Ce} /></${b}>`;if(a.error)return t`<${Ge} error=${a.error} onRetry=${a.reload} />`;let{seizure:r,warrant:u,funds:c,actions:$}=a.data,l=async()=>{let o=await F("Lever le séquestre ?",`${x(r.total)} seront restitués à ${r.target_label}.`,{danger:!0,okLabel:"Lever le séquestre",input:{label:"Motif de la levée",required:!0}});o&&await s(()=>A("seizures.release",{id:r.id,reason:o}),"Levée demandée : restitution en cours.")&&(a.reload(),n())};return t`<div class="col">
    <${b} title=${r.target_label} actions=${t`<${V} status=${r.status} map=${Ke} /><${p} size="sm" kind="ghost" icon="refresh" onClick=${a.reload} />`}>
      <div class="grid c2">
        <${N} label="Total saisi" value=${x(r.total)} tone="warn" />
        <${N} label=${r.status==="released"?"Restitué":"Mandat"} value=${r.status==="released"?x(r.returned):u?t`<span style="font-size:14px">${u.number} · ${u.state==="active"?Be(u.expires_at-Date.now()):"inactif"}</span>`:"—"} />
      </div>
      <div style="height:10px"></div>
      <${Y} items=${[["Cible",`${r.target_label} (${qe[r.target_type]})`],["Posé par",`${r.agent_name} — ${L(r.created_at)}`],u?["Mandat",t`<span class="row" style="gap:6px"><code class="mono">${u.number}</code><${xt} w=${u} /><${Ie} tx=${u.can_transactions} fr=${u.can_freeze} /></span>`]:null,r.last_sweep_at?["Dernier balayage",L(r.last_sweep_at)]:null,r.release_reason?["Levée",`${r.released_by||"—"} — ${r.release_reason}${r.released_at?" · "+L(r.released_at):""}`]:null]} />
      ${r.active&&r.status!=="releasing"?t`<div class="row end" style="margin-top:10px"><${p} kind="danger" icon="unlock" busy=${i} onClick=${l}>Lever le séquestre</${p}></div>`:null}
    </${b}>
    <${b} title="Fonds saisis" flush><${P} rows=${c} empty="Aucun fonds saisi pour l'instant." columns=${[{key:"created_at",label:"Date",render:o=>L(o.created_at)},{key:"source",label:"Origine",render:o=>t`${Do[o.source]||o.source}${o.label?t` <span class="faint">· ${o.label}</span>`:""}`},{key:"amount",label:"Montant",num:!0,render:o=>x(o.amount)}]} /></${b}>
    <${b} title="Opérations en jeu" flush><${P} rows=${$} empty="Aucune opération." columns=${[{key:"created_at",label:"Date",render:o=>L(o.created_at)},{key:"kind",label:"Opération",render:o=>o.kind==="seizure.collect"?"Prélèvement":"Restitution"},{key:"status",label:"État",render:o=>t`<${V} status=${o.status} map=${zo} />${o.error?t` <span class="faint" style="font-size:11.5px">${o.error}</span>`:""}`}]} /></${b}>
  </div>`}function Ro({onClose:e,onDone:n}){let a=S("seizures.candidates",{},[]),[s,i]=h(null),[r,u]=E();return t`<${I} title="Nouveau séquestre" onClose=${e} footer=${t`<${p} onClick=${e}>Annuler</${p}><${p} kind="primary" icon="lock" busy=${u} disabled=${!s} onClick=${async()=>{if(!await F("Poser le séquestre ?",`Tous les avoirs de ${s.target_label} seront gelés et placés sous séquestre.`,{danger:!0,okLabel:"Geler les avoirs"}))return;let $=await r(()=>A("seizures.start",{warrantId:s.id}),"Séquestre posé : prélèvement en cours.");$&&(n($),e())}}>Poser le séquestre</${p}>`}>
    <div class="alert info">Seules les cibles visées par un mandat de gel actif, sans séquestre en cours, sont proposées.</div>
    <${w} state=${a}>${$=>$.length?t`<div class="list card flush">${$.map(l=>t`<${Re} key=${l.id} on=${s&&s.id===l.id} onClick=${()=>i(l)}
      title=${l.target_label} sub=${`${l.number} · ${qe[l.target_type]} · ${Be(l.expires_at-Date.now())}`} />`)}</div>`:t`<${B} text="Aucun mandat de gel disponible." />`}</${w}>
  </${I}>`}function Ls(){let[e,n]=h("send"),a=S("comms.directory",{},[]);return t`<${D} title="Annonces aux entreprises" sub="SMS lb-phone envoyés depuis le numéro du pôle finance.">
    <${W} value=${e} onChange=${n} tabs=${[{id:"send",label:"Nouvelle annonce"},{id:"directory",label:"Annuaire des numéros"},{id:"history",label:"Historique"}]} />
    <${w} state=${a}>${s=>e==="send"?t`<${Eo} d=${s} onSent=${()=>n("history")} />`:e==="directory"?t`<${jo} d=${s} onChange=${a.reload} />`:t`<${Lo} />`}</${w}>
  </${D}>`}function Eo({d:e,onSent:n}){let[a,s]=h(""),[i,r]=h("all"),[u,c]=h([]),[$,l]=h([]),[o,v]=E(),d=lt(()=>{let y=e.companies.filter(C=>i==="all"?!0:i==="sector"?u.includes(C.sector):$.includes(C.job)),_=new Set,T=0;for(let C of y){let j=[C.phone,C.boss_phone].filter(Boolean);j.length&&T++,j.forEach(M=>_.add(M))}return{companies:T,numbers:_.size,missing:y.length-T}},[e,i,u,$]),m=(y,_,T)=>_(y.includes(T)?y.filter(C=>C!==T):[...y,T]),g=async()=>{if(!await F("Envoyer l'annonce ?",`${d.companies} entreprise(s), ${d.numbers} numéro(s).`,{okLabel:"Envoyer"}))return;await o(()=>A("comms.send",{message:a,scope:i,sectors:u,jobs:$}),"Annonce mise en file d'envoi.")&&(s(""),n())};return t`<div class="grid c2">
    <${b} title="Message">
      <${f} label="Texte" hint=${`${a.length} / 800 caractères — une mention « message automatique » est ajoutée.`}>
        <${U} style="min-height:160px" value=${a} maxLength=${800} onInput=${y=>s(y.currentTarget.value)} placeholder="Ex. : Rappel — les déclarations de la semaine sont attendues avant dimanche 23 h." />
      </${f}>
      <div class="alert">Expéditeur : <b>${e.sender.label}</b> (${e.sender.from})</div>
    </${b}>
    <${b} title="Destinataires">
      <div class="col">
        <${R} value=${i} onChange=${y=>r(y.currentTarget.value)} options=${[{value:"all",label:"Toutes les entreprises"},{value:"sector",label:"Par secteur d'activité"},{value:"select",label:"Sélection manuelle"}]} />
        ${i==="sector"?t`<div class="row wrap" style="gap:10px">${e.sectors.map(y=>t`<${X} label=${y.label} checked=${u.includes(y.id)} onChange=${()=>m(u,c,y.id)} />`)}</div>`:null}
        ${i==="select"?t`<div class="list card flush" style="max-height:220px;overflow:auto">${e.companies.map(y=>t`<div class="item"><${X} label=${t`${y.label} <span class="faint">${y.phone||y.boss_phone?"":"· sans numéro"}</span>`} checked=${$.includes(y.job)} onChange=${()=>m($,l,y.job)} /></div>`)}</div>`:null}
        <div class="grid c2"><${N} label="Entreprises jointes" value=${d.companies} /><${N} label="Numéros" value=${d.numbers} /></div>
        ${d.missing?t`<div class="alert warn">${d.missing} entreprise(s) sans numéro enregistré ne recevront pas l'annonce.</div>`:null}
        <div class="row end"><${p} kind="primary" icon="megaphone" busy=${v} disabled=${a.trim().length<5||!d.numbers} onClick=${g}>Envoyer</${p}></div>
      </div>
    </${b}>
  </div>`}function jo({d:e,onChange:n}){let[a,s]=h(""),[i,r]=h(null),u=e.companies.filter(c=>!a||`${c.label} ${c.phone} ${c.boss_phone}`.toLowerCase().includes(a.toLowerCase()));return t`<${b} flush>
    <div style="padding:10px"><${Z} value=${a} onInput=${s} placeholder="Entreprise, numéro…" /></div>
    <${P} rowKey="job" rows=${u} onRow=${r} columns=${[{key:"label",label:"Entreprise",render:c=>t`<div>${c.label}</div><div class="faint" style="font-size:11.5px">${c.sectorLabel}</div>`},{key:"phone",label:"Entreprise",render:c=>c.phone||t`<span class="faint">—</span>`},{key:"boss_phone",label:"Patron",render:c=>c.boss_phone||t`<span class="faint">—</span>`},{key:"s",label:"",render:c=>!c.phone&&!c.boss_phone?t`<${k} tone="warn">À renseigner</${k}>`:t`<${k} tone="ok">OK</${k}>`}]} />
    ${i?t`<${No} c=${i} onClose=${()=>r(null)} onDone=${n} />`:null}
  </${b}>`}function No({c:e,onClose:n,onDone:a}){let[s,i]=h(e.phone||""),[r,u]=h(e.boss_phone||""),[c,$]=E(),l=async()=>{await c(()=>A("comms.setPhones",{job:e.job,phone:s,boss_phone:r}),"Numéros enregistrés.")&&(a(),n())};return t`<${I} title=${`Numéros — ${e.label}`} onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}><${p} kind="primary" busy=${$} onClick=${l}>Enregistrer</${p}>`}>
    <${f} label="Téléphone de l'entreprise"><${z} value=${s} onInput=${o=>i(o.currentTarget.value)} /></${f}>
    <${f} label="Téléphone du patron" hint="Reçoit l'annonce en plus du numéro de l'entreprise."><${z} value=${r} onInput=${o=>u(o.currentTarget.value)} /></${f}>
    ${e.suggestions.length?t`<${f} label="Numéros détectés (direction en poste)" hint="Vérifiez avant d'enregistrer : un numéro n'est jamais utilisé sans validation.">
      <div class="list card flush">${e.suggestions.map(o=>t`<div class="item row between" style="cursor:default"><span>${o.name} <span class="faint">· ${o.grade} · ${o.phone}</span></span>
        <span class="row" style="gap:4px"><${p} size="sm" onClick=${()=>i(o.phone)}>Entreprise</${p}><${p} size="sm" onClick=${()=>u(o.phone)}>Patron</${p}></span></div>`)}</div>
    </${f}>`:null}
  </${I}>`}function Lo(){let e=S("comms.history",{},[]);return t`<${b} flush><${w} state=${e}>${n=>t`<${P} rows=${n} empty="Aucune annonce envoyée." columns=${[{key:"created_at",label:"Date",width:"125px",render:a=>L(a.created_at)},{key:"message",label:"Message",render:a=>t`<div style="white-space:pre-wrap;font-size:12.5px;max-width:420px">${a.message.split(`

`)[0]}</div><div class="faint" style="font-size:11.5px">${a.target} · ${a.sent_name}</div>`},{key:"numbers",label:"Numéros",num:!0,render:a=>a.sent!==null&&a.sent!==void 0?`${a.sent} / ${a.numbers}`:a.numbers},{key:"status",label:"État",render:a=>t`<${V} status=${a.status} map=${Ds} />`}]} />`}</${w}></${b}>`}G({id:"mcca.registry",title:"Registre & fiches",icon:"building",group:"mcca",need:"mcca.view",devices:["pc","web"],order:20,component:Is,size:[1120,720]});G({id:"mcca.lookup",title:"Business Lookup",icon:"magnifier",group:"mcca",need:"mcca.view",devices:["tablet"],order:20,component:Rs});G({id:"justice.warrants",title:"Mandats DOJ",icon:"gavel",group:"justice",need:"staff",devices:["pc","tablet","web"],order:30,component:js,size:[1060,680]});G({id:"mcca.seizures",title:"Séquestres",icon:"lock",group:"mcca",need:"mcca.freeze",devices:["pc"],order:60,component:Ns,size:[1060,700]});G({id:"mcca.comms",title:"Annonces entreprises",icon:"megaphone",group:"mcca",need:"mcca.comms",devices:["pc","web"],order:70,component:Ls,size:[1e3,660]});G({id:"business.registry",title:"Ma fiche au registre",icon:"briefcase",group:"business",need:"boss",devices:["pc","tablet","web"],order:30,component:Es,size:[900,640]});var qt={draft:["Brouillon",""],submitted:["Déposé","info"],review:["En instruction","gold"],missing:["Pièces manquantes","warn"],accepted:["Accepté","ok"],refused:["Refusé","bad"],closed:["Clos",""]},Xe={submitted:["Déposée","info"],review:["En instruction","gold"],missing:["Pièces manquantes","warn"],awaiting_gov:["En attente de validation financière","warn"],approved:["Approuvée","ok"],refused:["Refusée","bad"],active:["Versements en cours","ok"],done:["Versée",""]},wt={open:["En attente du M.C.C.A","info"],pending:["Réponse reçue","gold"],closed:["Clos",""]},Bt={open:["Libre","info"],booked:["Réservé","gold"],cancelled:["Annulé","bad"],done:["Tenu","ok"]},_t=[["Normale",""],["Haute","warn"],["Urgente","bad"]];function Ps({status:e}){let n=[["submitted","Déposé"],["review","En instruction"],["decided","Décision"],["closed","Clos"]],a={draft:-1,submitted:0,review:1,missing:1,accepted:2,refused:2,closed:3}[e]??0;return t`<div class="row" style="gap:6px;flex-wrap:wrap">${n.map(([s,i],r)=>t`
    <span class="row" style="gap:6px">
      <span class=${se("badge",r<a?"ok":r===a?e==="missing"?"warn":e==="refused"?"bad":"gold":"")}>
        ${r===1&&e==="missing"?"Pièces manquantes":r===2&&(e==="accepted"||e==="refused")?e==="accepted"?"Accepté":"Refusé":i}</span>
      ${r<n.length-1?t`<span class="faint">›</span>`:null}
    </span>`)}</div>`}function Fe({events:e}){if(!e||!e.length)return t`<div class="faint">Aucun événement.</div>`;let n=a=>["accepted","approved","done","active","paid"].includes(a)?"ok":["refused","withdrawn"].includes(a)?"bad":["decided","awaiting_gov","missing"].includes(a)?"gold":"";return t`<div class="timeline">${e.map(a=>t`<div key=${a.id} class=${se("ev",n(a.kind))}>
    <div style="font-size:13px">${a.label}${a.public===!1?t` <${k}>interne</${k}>`:null}</div>
    <div class="faint" style="font-size:11.5px">${L(a.created_at)}${a.actor_name?` · ${a.actor_name}`:""}</div></div>`)}</div>`}function Ee({links:e}){return!e||!e.length?t`<span class="faint">Aucun lien.</span>`:t`<div class="col" style="gap:4px">${e.map((n,a)=>t`<div key=${a} class="row" style="gap:6px"><${ne} name="link" size=${14} />
    <span class="muted" style="font-size:12.5px">${n.label||"Lien"} :</span> <${ie} href=${n.url} /></div>`)}</div>`}function Ze({defs:e=[],value:n=[],onChange:a,max:s=6,hosts:i}){let r=l=>(n.find(o=>o.key===l)||{}).url||"",u=n.filter(l=>!l.key||!e.some(o=>o.key===l.key)),c=(l,o)=>a([...n.filter(v=>v.key!==l.key),...o?[{key:l.key,label:l.label,url:o}]:[]]),$=l=>a([...n.filter(o=>o.key&&e.some(v=>v.key===o.key)),...l]);return t`<div class="col" style="gap:8px">
    ${e.map(l=>t`<${f} key=${l.key} label=${`${l.label}${l.required?" *":""}`}>
      <${z} placeholder="https://docs.google.com/…" value=${r(l.key)} onInput=${o=>c(l,o.currentTarget.value.trim())} /></${f}>`)}
    ${u.map((l,o)=>t`<div key=${"f"+o} class="row">
      <${z} style="max-width:160px" placeholder="Intitulé" value=${l.label||""} onInput=${v=>$(u.map((d,m)=>m===o?{...d,label:v.currentTarget.value}:d))} />
      <${z} placeholder="https://…" value=${l.url||""} onInput=${v=>$(u.map((d,m)=>m===o?{...d,url:v.currentTarget.value.trim()}:d))} />
      <${p} kind="ghost" size="sm" icon="trash" onClick=${()=>$(u.filter((v,d)=>d!==o))} /></div>`)}
    ${u.length<s?t`<div><${p} size="sm" icon="plus" onClick=${()=>$([...u,{label:"",url:""}])}>Ajouter un lien</${p}></div>`:null}
    ${i&&i.length?t`<div class="faint" style="font-size:11.5px">Liens https uniquement. Hébergeurs acceptés : ${i.slice(0,6).join(", ")}${i.length>6?"…":""}</div>`:null}
  </div>`}var et=e=>(e||[]).filter(n=>n&&n.url&&n.url.trim());function ua({type:e,values:n,onChange:a,jobs:s=[],sectors:i=[],disabled:r}){let u=(c,$)=>a({...n,[c]:$});return t`<div class="grid c2">${e.fields.map(c=>{let $=n[c.key]??"",l=`${c.label}${c.required?" *":""}`,o={disabled:r,value:$,onInput:d=>u(c.key,d.currentTarget.value)},v;switch(c.type){case"textarea":v=t`<${U} ...${o} />`;break;case"money":v=t`<${z} type="number" min="0" step="1" ...${o} placeholder="$" />`;break;case"number":v=t`<${z} type="number" min="0" step="1" ...${o} />`;break;case"date":v=t`<${z} type="date" ...${o} />`;break;case"choice":case"statut":v=t`<${R} placeholder="— Choisir —" options=${c.options} ...${o} onChange=${o.onInput} />`;break;case"job":v=t`<${R} placeholder="— Choisir un métier —" options=${s.map(d=>({value:d.name,label:d.label}))} ...${o} onChange=${o.onInput} />`;break;case"sector":v=t`<${R} placeholder="— Secteur —" options=${i.map(d=>({value:d.id,label:d.label}))} ...${o} onChange=${o.onInput} />`;break;case"check":return t`<div key=${c.key} style="grid-column:1/-1"><${X} label=${c.label} checked=${!!n[c.key]} onChange=${d=>u(c.key,d)} /></div>`;default:v=t`<${z} ...${o} />`}return t`<div key=${c.key} style=${c.type==="textarea"?"grid-column:1/-1":""}><${f} label=${l} hint=${c.hint}>${v}</${f}></div>`})}</div>`}function yn({type:e,fields:n,jobs:a=[],sectors:s=[]}){if(!e)return t`<pre class="mono">${JSON.stringify(n,null,2)}</pre>`;let i=(r,u)=>u==null||u===""?t`<span class="faint">—</span>`:r.type==="money"?x(u):r.type==="date"?O(u):r.type==="check"?u?"Oui":"Non":r.type==="job"?(a.find(c=>c.name===u)||{}).label||u:r.type==="sector"?(s.find(c=>c.id===u)||{}).label||u:r.type==="textarea"?t`<div style="white-space:pre-wrap">${u}</div>`:String(u);return t`<dl class="kv">${e.fields.map(r=>t`<dt>${r.label}</dt><dd>${i(r,n[r.key])}</dd>`)}</dl>`}function je({messages:e,meSide:n="citizen",empty:a="Aucun message pour le moment."}){return!e||!e.length?t`<${B} icon="chat" text=${a} />`:t`<div class="col" style="gap:8px">${e.map(s=>{let i=s.side===n;return t`<div key=${s.id} style=${`display:flex;justify-content:${i?"flex-end":"flex-start"}`}>
      <div style=${`max-width:82%;padding:8px 11px;border-radius:10px;border:1px solid var(--line-strong);background:${i?"var(--gold-dim)":"var(--panel-2)"}`}>
        <div class="faint" style="font-size:11px;margin-bottom:3px">${s.author_name}${s.side==="agent"?" · Administration":""} · ${ce(s.created_at)}</div>
        <div style="white-space:pre-wrap;font-size:13px">${s.body}</div>
        ${s.links&&s.links.length?t`<div style="margin-top:6px"><${Ee} links=${s.links} /></div>`:null}
      </div></div>`})}</div>`}function Ne({onSend:e,busy:n,templates:a,vars:s={},placeholder:i="Votre message…",allowLinks:r=!0,extra:u}){let[c,$]=h(""),[l,o]=h([]),[v,d]=h(!1),m=y=>{let _=(a||[]).find(T=>T.id===y);_&&$(_.text.replace(/\{nom\}/g,s.nom||"").replace(/\{numero\}/g,s.numero||""))},g=async y=>{let _=await e(c.trim(),et(l),y);_!==void 0&&_!==!1&&($(""),o([]),d(!1))};return t`<div class="col" style="gap:8px">
    ${a&&a.length?t`<${R} placeholder="Réponses types…" options=${a.map(y=>({value:y.id,label:y.label}))} value="" onChange=${y=>m(y.currentTarget.value)} />`:null}
    <${U} value=${c} placeholder=${i} onInput=${y=>$(y.currentTarget.value)} style="min-height:70px" />
    ${v?t`<${Ze} value=${l} onChange=${o} max=${4} />`:null}
    <div class="row between">
      ${r?t`<${p} size="sm" kind="ghost" icon="link" onClick=${()=>d(!v)}>${v?"Masquer les liens":"Joindre un lien"}</${p}>`:t`<span></span>`}
      <div class="row">${u?u(c,g):null}<${p} kind="primary" size="sm" icon="send" busy=${n} disabled=${!c.trim()} onClick=${()=>g()}>Envoyer</${p}></div>
    </div></div>`}function Ft({notes:e,onAdd:n,busy:a}){let[s,i]=h("");return t`<div class="col" style="gap:8px">
    <div class="alert warn" style="font-size:12px">Notes internes : jamais visibles du demandeur.</div>
    <div class="row"><${z} value=${s} placeholder="Ajouter une note interne…" onInput=${r=>i(r.currentTarget.value)} />
      <${p} size="sm" icon="plus" busy=${a} disabled=${!s.trim()} onClick=${async()=>{await n(s.trim())&&i("")}}>Ajouter</${p}></div>
    ${e&&e.length?e.map(r=>t`<div key=${r.id} class="card" style="padding:8px 11px">
      <div class="faint" style="font-size:11px">${r.author_name} · ${L(r.created_at)}</div>
      <div style="white-space:pre-wrap;font-size:13px">${r.body}</div></div>`):t`<div class="faint">Aucune note.</div>`}
  </div>`}function hn({html:e}){return t`<div class="paper" dangerouslySetInnerHTML=${{__html:e||""}}></div>`}function kn(e){if(!e||!e.base64)return;let n=atob(e.base64),a=new Uint8Array(n.length);for(let r=0;r<n.length;r++)a[r]=n.charCodeAt(r);let s=URL.createObjectURL(new Blob([a],{type:"application/pdf"})),i=document.createElement("a");i.href=s,i.download=e.filename||"document.pdf",i.click(),setTimeout(()=>URL.revokeObjectURL(s),5e3)}function Oe({items:e,selected:n,onSelect:a,render:s,empty:i="Aucun élément."}){return!e||!e.length?t`<${B} text=${i} />`:t`<div class="list">${e.map(r=>t`<div key=${r.id} class=${se("item",n===r.id&&"on")} onClick=${()=>a(r.id)}>${s(r)}</div>`)}</div>`}function Te(e){let[n,a]=h(e||null);return H(()=>{e&&a(e)},[e]),[n,a]}var da=e=>e.overdue?"bad":e.due_at&&e.due_at-Date.now()<864e5?"warn":"";function Po(){let e=S("cases.types"),n=S("jobs.list");return{types:e,jobs:n.data||[]}}function qo({types:e,onPick:n}){return t`<div class="grid c2">${e.map(a=>t`<button key=${a.id} class="card" style="text-align:left;cursor:pointer" onClick=${()=>n(a)}>
    <div class="row" style="gap:8px"><${ne} name=${a.icon||"folder"} /><b>${a.label}</b></div>
    <div class="muted" style="font-size:12.5px;margin-top:6px">${a.description}</div>
    <div class="faint" style="font-size:11.5px;margin-top:6px">${a.serviceLabel} · délai indicatif ${a.delay} j</div></button>`)}</div>`}function Bo({refs:e,draft:n,type:a,onDone:s,onCancel:i}){let[r,u]=h(n?n.title:""),[c,$]=h(n?n.fields||{}:{}),[l,o]=h(n?n.links||[]:[]),[v,d]=h(n?n.id:null),[m,g]=h(n?n.updated_at:null),[y,_]=E(),T=xe(!1),C=xe(null),j=()=>({id:v,type:a.id,title:r,fields:c,links:et(l)});H(()=>{if(!T.current){T.current=!0;return}return clearTimeout(C.current),C.current=setTimeout(async()=>{try{let K=await A("cases.saveDraft",j());d(K.id),g(K.updated_at)}catch{}},1500),()=>clearTimeout(C.current)},[r,JSON.stringify(c),JSON.stringify(l)]);let M=async()=>{if(clearTimeout(C.current),!await F("Envoyer le dossier ?",`Il sera transmis au service ${a.serviceLabel}. Vous ne pourrez plus le modifier, sauf demande de pièces.`,{okLabel:"Envoyer"}))return;let K=await y(()=>A("cases.submit",j()),"Dossier envoyé.");K&&s(K.id)},q=async()=>{clearTimeout(C.current);let K=await y(()=>A("cases.saveDraft",j()),"Brouillon enregistré.");K&&(d(K.id),g(K.updated_at))},J=e.types.data;return t`<div class="col">
    <div class="row between"><div><div class="classif">Nouveau dossier</div><h2 style="margin:2px 0 0;font:600 18px var(--font-serif)">${a.label}</h2>
      <div class="muted" style="font-size:12.5px">${a.description}</div></div>
      <div class="faint" style="font-size:11.5px">${m?`Brouillon enregistré ${ce(m)}`:"Brouillon non enregistré"}</div></div>
    <${b} title="Informations">
      <div class="col">
        <${f} label="Intitulé (facultatif)" hint="Généré automatiquement si vide."><${z} value=${r} onInput=${K=>u(K.currentTarget.value)} /></${f}>
        <${ua} type=${a} values=${c} onChange=${$} jobs=${e.jobs} sectors=${J.sectors} />
      </div>
    </${b}>
    <${b} title="Pièces (liens)">
      <${Ze} defs=${a.links} value=${l} onChange=${o} max=${J.maxLinks} hosts=${J.allowedHosts} />
    </${b}>
    ${a.checklist.length?t`<${b} title="Pièces vérifiées par le service"><ul style="margin:0;padding-left:18px">${a.checklist.map(K=>t`<li class="muted">${K}</li>`)}</ul></${b}>`:null}
    <div class="row end">
      <${p} onClick=${i}>Fermer</${p}>
      <${p} icon="download" busy=${_} onClick=${q}>Enregistrer le brouillon</${p}>
      <${p} kind="primary" icon="send" busy=${_} onClick=${M}>Envoyer le dossier</${p}>
    </div>
  </div>`}function Fo({refs:e,data:n,onDone:a}){let s=n.case,[i,r]=h(s.fields||{}),[u,c]=h(s.links||[]),[$,l]=h(""),[o,v]=E(),d=async()=>{await o(()=>A("cases.complete",{id:s.id,fields:i,links:et(u),message:$}),"Compléments envoyés.")&&a()};return t`<${b} title="Compléter mon dossier">
    <div class="col">
      <div class="alert warn"><b>Pièces demandées :</b>${s.missing_items&&s.missing_items.length?t`<ul style="margin:6px 0 0;padding-left:18px">${s.missing_items.map(m=>t`<li>${m}</li>`)}</ul>`:" voir le message de l'agent."}</div>
      ${n.type?t`<${ua} type=${n.type} values=${i} onChange=${r} jobs=${e.jobs} sectors=${e.types.data.sectors} />`:null}
      <${Ze} defs=${n.type?n.type.links:[]} value=${u} onChange=${c} max=${e.types.data.maxLinks} hosts=${e.types.data.allowedHosts} />
      <${f} label="Message à l'agent (facultatif)"><${z} value=${$} onInput=${m=>l(m.currentTarget.value)} /></${f}>
      <div class="row end"><${p} kind="primary" icon="send" busy=${v} onClick=${d}>Renvoyer le dossier complété</${p}></div>
    </div></${b}>`}function Oo({id:e,refs:n,onChanged:a,open:s}){let i=S("cases.get",{id:e},[e]),[r,u]=h("follow"),[c,$]=E();return t`<${w} state=${i}>${l=>{let o=l.case,v=async()=>{await F("Retirer ce dossier ?","Le dossier sera clos sans décision.",{danger:!0,okLabel:"Retirer"})&&await c(()=>A("cases.withdraw",{id:e}),"Dossier retiré.")&&(i.reload(),a())};return t`<div class="col">
      <div class="row between wrap"><div>
        <div class="classif">${o.number}</div>
        <h2 style="margin:2px 0 4px;font:600 18px var(--font-serif)">${o.title}</h2>
        <div class="muted" style="font-size:12.5px">${o.type_label} · déposé le ${O(o.submitted_at)}${o.assignee_name?` · suivi par ${o.assignee_name}`:""}</div></div>
        <div class="row">${["submitted","review","missing"].includes(o.status)?t`<${p} size="sm" kind="danger" busy=${$} onClick=${v}>Retirer</${p}>`:null}
          ${o.decision?t`<${p} size="sm" kind="primary" icon="doc" onClick=${()=>s("citizen.decisions",{id:o.id})}>Voir la décision</${p}>`:null}</div></div>
      <${Ps} status=${o.status} />
      ${o.status==="missing"?t`<${Fo} refs=${n} data=${l} onDone=${()=>{i.reload(),a()}} />`:null}
      ${o.decision?t`<div class=${o.decision==="accepted"?"alert ok":"alert bad"}><b>${o.decision==="accepted"?"Demande acceptée":"Demande refusée"}</b> le ${O(o.decided_at)} — ${o.decision_reason}</div>`:null}
      <${W} value=${r} onChange=${u} tabs=${[{id:"follow",label:"Suivi"},{id:"msg",label:"Messages",count:l.messages.length},{id:"file",label:"Mon dossier"}]} />
      ${r==="follow"?t`<${b}><${Fe} events=${l.events} /></${b}>`:null}
      ${r==="msg"?t`<${b}><div class="col">
        <${je} messages=${l.messages} meSide="citizen" />
        ${o.status!=="closed"?t`<${Ne} busy=${$} onSend=${(d,m)=>c(()=>A("cases.message",{id:e,body:d,links:m}),"Message envoyé.").then(g=>(g&&i.reload(),g))} />`:t`<div class="faint">Dossier clos : messagerie fermée.</div>`}
      </div></${b}>`:null}
      ${r==="file"?t`<div class="col"><${b} title="Informations"><${yn} type=${l.type} fields=${o.fields} jobs=${n.jobs} sectors=${n.types.data.sectors} /></${b}>
        <${b} title="Pièces fournies"><${Ee} links=${o.links} /></${b}></div>`:null}
    </div>`}}</${w}>`}function qs({params:e={},open:n}){let a=Po(),s=S("cases.mine"),[i,r]=Te(e.id),[u,c]=h(null),[$,l]=h("active");if(a.types.loading&&!a.types.data)return t`<${D} title="Mes dossiers"><${w} state=${a.types}>${()=>null}</${w}></${D}>`;if(a.types.error)return t`<${D} title="Mes dossiers"><${w} state=${a.types}>${()=>null}</${w}></${D}>`;let o=a.types.data.types,v=(s.data||[]).filter(y=>$==="active"?!["closed"].includes(y.status):!0),d=(s.data||[]).find(y=>y.id===i),m=()=>{r(null),c({type:null,draft:null})},g=u||(d&&d.status==="draft"?{type:o.find(y=>y.id===d.type),draft:d}:null);return t`<${D} title="Mes dossiers" sub="Déposez et suivez vos démarches auprès du gouvernement." actions=${t`<${p} kind="primary" icon="plus" onClick=${m}>Nouveau dossier</${p}>`}>
    <div class="split">
      <${b} flush>
        <div style="padding:10px 12px 0"><${W} value=${$} onChange=${l} tabs=${[{id:"active",label:"En cours"},{id:"all",label:"Tous"}]} /></div>
        <${w} state=${s}>${()=>t`<${Oe} items=${v} selected=${i} onSelect=${y=>{c(null),r(y)}} empty="Aucun dossier. Déposez votre première démarche."
          render=${y=>t`<div class="row between"><b style="font-size:13px" class="ellipsis">${y.title}</b>${y.citizen_unread?t`<${k} tone="gold">Nouveau</${k}>`:null}</div>
            <div class="row between" style="margin-top:4px"><span class="faint mono" style="font-size:11.5px">${y.number||"Brouillon"}</span><${V} status=${y.status} map=${qt} /></div>`} />`}</${w}>
      </${b}>
      <div style="min-width:0">
        ${g&&!g.type&&!g.draft?t`<${b} title="Quelle démarche ?"><${qo} types=${o} onPick=${y=>c({type:y,draft:null})} /></${b}>`:null}
        ${g&&g.type?t`<${Bo} key=${g.draft&&g.draft.id||g.type.id} refs=${a} type=${g.type} draft=${g.draft}
          onCancel=${()=>{c(null),r(null),s.reload()}} onDone=${y=>{c(null),r(y),s.reload()}} />`:null}
        ${g&&g.draft&&!g.type?t`<div class="alert warn">Ce type de dossier n'est plus proposé.
          <${p} size="sm" kind="danger" onClick=${()=>A("cases.withdraw",{id:g.draft.id}).then(()=>{r(null),s.reload()}).catch(y=>$e(y.message,"bad"))}>Supprimer le brouillon</${p}></div>`:null}
        ${!g&&i?t`<${Oo} id=${i} refs=${a} open=${n} onChanged=${s.reload} />`:null}
        ${!g&&!i?t`<${b}><${B} icon="folder" text="Sélectionnez un dossier ou déposez une nouvelle démarche." /></${b}>`:null}
      </div>
    </div>
  </${D}>`}function Bs({params:e={}}){let n=S("cases.decisions"),a=ee(),[s,i]=Te(e.id),[r,u]=E();return t`<${D} title="Mes décisions" sub="Courriers de décision relatifs à vos dossiers.">
    <${w} state=${n}>${c=>{let $=c.find(l=>l.id===s)||null;return t`<div class="split">
        <${b} flush><${Oe} items=${c} selected=${s} onSelect=${i} empty="Aucune décision pour le moment."
          render=${l=>t`<div class="row between"><b style="font-size:13px" class="ellipsis">${l.title}</b><${k} tone=${l.decision==="accepted"?"ok":"bad"}>${l.decision==="accepted"?"Acceptée":"Refusée"}</${k}></div>
            <div class="faint" style="font-size:11.5px;margin-top:3px">${l.number} · ${O(l.decided_at)}</div>`} /></${b}>
        <div style="min-width:0">${$?t`<div class="col">
          <div class="row end">
            ${a.device==="web"?t`<${p} size="sm" icon="download" busy=${u} onClick=${()=>r(()=>A("cases.letterPdf",{id:$.id})).then(kn)}>Télécharger en PDF</${p}>`:null}
            <${p} size="sm" icon="print" onClick=${()=>window.print()}>Imprimer</${p}></div>
          <${hn} html=${$.decision_letter} /></div>`:t`<${b}><${B} icon="doc" text="Sélectionnez une décision." /></${b}>`}</div>
      </div>`}}</${w}>
  </${D}>`}function Fs(){let[e,n]=h("pubs"),[a,s]=h(""),i=S(e==="pubs"?"info.publications":null,{kind:a},[a,e]),r=S(e==="dir"?"info.directory":null,{},[e]),[u,c]=h(null);return t`<${D} title="Infos publiques" sub="Décrets, règles en vigueur, annonces et annuaire des services.">
    <${W} value=${e} onChange=${n} tabs=${[{id:"pubs",label:"Publications"},{id:"dir",label:"Annuaire des services"}]} />
    ${e==="pubs"?t`<${w} state=${i}>${$=>t`<div class="col">
      <div class="row wrap">${[{id:"",label:"Tout"},...$.kinds].map(l=>t`<${p} size="sm" kind=${a===l.id?"primary":""} onClick=${()=>s(l.id)}>${l.label}</${p}>`)}</div>
      ${$.rows.length?$.rows.map(l=>t`<${b} key=${l.id}>
        <div class="row between wrap" style="cursor:pointer" onClick=${()=>c(u===l.id?null:l.id)}>
          <div><div class="row" style="gap:6px"><${k} tone="gold">${l.kindLabel}</${k}><span class="faint mono" style="font-size:11.5px">${l.number}${l.version>1?` · version ${l.version}`:""}</span></div>
            <h3 style="margin:6px 0 2px;font:600 16px var(--font-serif)">${l.title}</h3>${l.summary?t`<div class="muted" style="font-size:13px">${l.summary}</div>`:null}</div>
          <span class="faint" style="font-size:12px">${O(l.published_at)}</span></div>
        ${u===l.id?t`<div class="paper" style="margin-top:12px" dangerouslySetInnerHTML=${{__html:l.body}}></div>`:null}
      </${b}>`):t`<${B} icon="megaphone" text="Aucune publication." />`}</div>`}</${w}>`:null}
    ${e==="dir"?t`<${w} state=${r}>${$=>t`<div class="grid c2">${$.map(l=>t`<${b} key=${l.id} title=${l.label}>
      <${Y} items=${[l.phone&&["Téléphone",l.phone],l.location&&["Adresse",l.location],l.hours&&["Horaires",l.hours]]} />
      ${l.caseTypes.length?t`<div style="margin-top:10px"><div class="faint" style="font-size:11.5px;margin-bottom:4px">DÉMARCHES TRAITÉES</div>
        <div class="row wrap" style="gap:5px">${l.caseTypes.map(o=>t`<${k}>${o.label}</${k}>`)}</div></div>`:null}
    </${b}>`)}</div>`}</${w}>`:null}
  </${D}>`}var Vo=[{id:"active",label:"À traiter"},{id:"missing",label:"Pièces manquantes"},{id:"accepted",label:"Acceptés"},{id:"refused",label:"Refusés"},{id:"closed",label:"Clos"},{id:"all",label:"Tous"}];function Uo({data:e,jobs:n,onClose:a,onDone:s,prefix:i}){let r=e.case,u=e.type&&e.type.registry,[c,$]=h("accepted"),[l,o]=h(""),[v,d]=h(r.business_job||""),[m,g]=E(),y=c==="accepted"&&(u==="create"||u==="takeover"),_=async()=>{await m(()=>A(`${i}.decide`,{id:r.id,decision:c,reason:l,job:v||void 0}),"Décision enregistrée, courrier envoyé.")&&s()};return t`<${I} title=${`Décision — ${r.number}`} onClose=${a} footer=${t`<${p} onClick=${a}>Annuler</${p}>
    <${p} kind=${c==="accepted"?"primary":"danger"} busy=${g} disabled=${!l.trim()||y&&!v} onClick=${_}>${c==="accepted"?"Accepter":"Refuser"} et générer le courrier</${p}>`}>
    <div class="row"><${p} kind=${c==="accepted"?"primary":""} onClick=${()=>$("accepted")}>Accepter</${p}>
      <${p} kind=${c==="refused"?"danger":""} onClick=${()=>$("refused")}>Refuser</${p}></div>
    <${f} label="Motivation *" hint="Reprise dans le courrier de décision adressé au demandeur."><${U} value=${l} onInput=${T=>o(T.currentTarget.value)} /></${f}>
    ${u==="create"||u==="takeover"?t`<${f} label=${`Métier en jeu de l'entreprise${y?" *":""}`} hint="Le registre des entreprises est mis à jour automatiquement à l'acceptation.">
      <${R} placeholder="— Métier —" value=${v} options=${n.map(T=>({value:T.name,label:`${T.label} (${T.name})`}))} onChange=${T=>d(T.currentTarget.value)} /></${f}>`:null}
  </${I}>`}function Ho({c:e,onClose:n,onDone:a,prefix:s}){let[i,r]=h(""),[u,c]=h(""),[$,l]=E(),o=i.split(`
`).map(v=>v.trim()).filter(Boolean);return t`<${I} title="Demander des pièces" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" busy=${l} disabled=${!o.length&&!u.trim()} onClick=${async()=>{await $(()=>A(`${s}.requestMissing`,{id:e.id,items:o,body:u}),"Demande envoyée au citoyen.")&&a()}}>Envoyer la demande</${p}>`}>
    <${f} label="Pièces à fournir (une par ligne)"><${U} value=${i} onInput=${v=>r(v.currentTarget.value)} placeholder="Justificatif de domicile\nStatuts signés" /></${f}>
    <${f} label="Message"><${U} value=${u} onInput=${v=>c(v.currentTarget.value)} /></${f}>
    <div class="faint" style="font-size:12px">Le délai d'instruction est suspendu jusqu'au complément.</div>
  </${I}>`}function Go({id:e,mode:n,onBack:a,jobs:s,sectors:i}){let r=n==="desk"?"desk":"instruction",u=n!=="desk",c=S(`${r}.get`,{id:e},[e]),$=S(u?"instruction.colleagues":null),l=ee(),[o,v]=h("file"),[d,m]=h(null),[g,y]=E(),_=(T,C)=>g(T,C).then(j=>(j&&c.reload(),j));return t`<${w} state=${c}>${T=>{let C=T.case,j=["submitted","review","missing"].includes(C.status),M=T.type&&T.type.checklist||[],q=C.checklist||[];return t`<div class="col">
      <div class="row between wrap">
        <div class="row"><${p} kind="ghost" size="sm" icon="back" onClick=${a}>Retour</${p}>
          <div><div class="classif">${C.number} · ${T.serviceLabel}</div><h2 style="margin:2px 0 0;font:600 18px var(--font-serif)">${C.title}</h2>
          <div class="muted" style="font-size:12.5px">${C.type_label} · ${C.applicant_name} · déposé le ${L(C.submitted_at)}</div></div></div>
        <div class="row wrap"><${V} status=${C.status} map=${qt} />
          ${u?t`<${k} tone=${_t[C.priority][1]}>Priorité ${_t[C.priority][0].toLowerCase()}</${k}>`:null}
          ${C.due_at&&j?t`<${k} tone=${da(C)}>${C.overdue?"En retard":"Échéance"} : ${O(C.due_at)}</${k}>`:null}</div>
      </div>
      <${b}><div class="row wrap between">
        <div class="row wrap">
          <span class="muted" style="font-size:12.5px">Instructeur : <b>${C.assignee_name||"non assigné"}</b></span>
          ${j&&C.assignee_identifier!==l.role.identifier?t`<${p} size="sm" icon="hand" busy=${y} onClick=${()=>_(()=>A(`${r}.take`,{id:e}),"Dossier pris en charge.")}>Prendre en charge</${p}>`:null}
          ${u&&j&&$.data?t`<${R} style="max-width:200px" placeholder="Assigner à…" value="" options=${$.data.map(J=>({value:J.identifier,label:`${J.name} — ${J.grade}`}))}
            onChange=${J=>J.currentTarget.value&&_(()=>A("instruction.assign",{id:e,identifier:J.currentTarget.value}),"Dossier assigné.")} />`:null}
          ${u?t`<${R} style="max-width:150px" value=${String(C.priority)} options=${_t.map((J,K)=>({value:String(K),label:`Priorité ${J[0].toLowerCase()}`}))}
            onChange=${J=>_(()=>A("instruction.priority",{id:e,priority:Number(J.currentTarget.value)}))} />`:null}
        </div>
        <div class="row wrap">
          ${["submitted","review"].includes(C.status)?t`<${p} size="sm" icon="alert" onClick=${()=>m("missing")}>Demander des pièces</${p}>`:null}
          ${j?t`<${p} size="sm" kind="primary" icon="gavel" onClick=${()=>m("decide")}>Décider</${p}>`:null}
          ${["accepted","refused"].includes(C.status)?t`<${p} size="sm" busy=${y} onClick=${async()=>{await F("Clore ce dossier ?")&&_(()=>A(`${r}.close`,{id:e}),"Dossier clos.")}}>Clore</${p}>`:null}
        </div></div></${b}>
      <${W} value=${o} onChange=${v} tabs=${[{id:"file",label:"Dossier"},{id:"msg",label:"Messages",count:T.messages.length},{id:"tl",label:"Chronologie"},{id:"notes",label:"Notes internes",count:T.notes.length},C.decision_letter&&{id:"letter",label:"Courrier"}].filter(Boolean)} />
      ${o==="file"?t`<div class="grid c2">
        <${b} title="Informations"><${yn} type=${T.type} fields=${C.fields||{}} jobs=${s} sectors=${i} /></${b}>
        <div class="col"><${b} title="Pièces (liens)"><${Ee} links=${C.links} /></${b}>
          ${C.missing_items&&C.missing_items.length?t`<${b} title="Dernières pièces demandées"><ul style="margin:0;padding-left:18px">${C.missing_items.map(J=>t`<li>${J}</li>`)}</ul></${b}>`:null}
          ${M.length?t`<${b} title="Vérification des pièces"><div class="col" style="gap:6px">${M.map((J,K)=>t`<${X} label=${J} checked=${!!q[K]}
            onChange=${ge=>u?_(()=>A("instruction.checklist",{id:e,checked:M.map((oe,Q)=>Q===K?ge:!!q[Q])})):null} />`)}</div>
            ${u?null:t`<div class="faint" style="font-size:11.5px;margin-top:6px">Lecture seule sur cet appareil.</div>`}</${b}>`:null}</div>
      </div>`:null}
      ${o==="msg"?t`<${b}><div class="col"><${je} messages=${T.messages} meSide="agent" />
        ${C.status!=="closed"?t`<${Ne} busy=${y} templates=${T.templates} vars=${{nom:C.applicant_name,numero:C.number}}
          onSend=${(J,K)=>_(()=>A(`${r}.message`,{id:e,body:J,links:K}),"Message envoyé au demandeur.")} />`:null}</div></${b}>`:null}
      ${o==="tl"?t`<${b}><${Fe} events=${T.events} /></${b}>`:null}
      ${o==="notes"?t`<${b}><${Ft} notes=${T.notes} busy=${y} onAdd=${J=>_(()=>A(`${r}.note`,{id:e,body:J}),"Note ajoutée.")} /></${b}>`:null}
      ${o==="letter"?t`<div class="col"><div class="row end">${l.device==="web"?t`<${p} size="sm" icon="download" onClick=${()=>g(()=>A("cases.letterPdf",{id:e})).then(kn)}>PDF</${p}>`:null}
        <${p} size="sm" icon="print" onClick=${()=>window.print()}>Imprimer</${p}></div><${hn} html=${C.decision_letter} /></div>`:null}
      ${d==="decide"?t`<${Uo} data=${T} jobs=${s} prefix=${r} onClose=${()=>m(null)} onDone=${()=>{m(null),c.reload()}} />`:null}
      ${d==="missing"?t`<${Ho} c=${C} prefix=${r} onClose=${()=>m(null)} onDone=${()=>{m(null),c.reload()}} />`:null}
    </div>`}}</${w}>`}function $a({params:e={},mode:n="instruction"}){let a=n==="desk"?"desk":"instruction",[s,i]=h("active"),[r,u]=h(""),[c,$]=h(""),[l,o]=h(""),[v,d]=h(""),[m,g]=h(!1),[y,_]=Te(e.id),T={status:s,assignee:r,type:c,service:l,q:v,overdue:m},C=S(`${a}.list`,T,[y]),j=S("cases.types"),M=S("jobs.list"),q=j.data&&j.data.types||[],J=n==="desk"?"Dossiers de mon service":"Instruction des dossiers";if(y)return t`<${D} title=${J}><${Go} id=${y} mode=${n} jobs=${M.data||[]} sectors=${j.data&&j.data.sectors||[]} onBack=${()=>{_(null),C.reload()}} /></${D}>`;let K=C.data&&C.data.counts||{},ge=C.data&&C.data.services||[];return t`<${D} title=${J} sub=${n==="desk"?"Dossiers citoyens adressés à votre service.":"File des dossiers citoyens du M.C.C.A."}
    actions=${t`<${Z} value=${v} onInput=${d} placeholder="N°, intitulé, demandeur…" />`}>
    <div class="grid c4">
      <${N} label="Nouveaux" value=${K.submitted||0} />
      <${N} label="En instruction" value=${K.review||0} />
      <${N} label="Pièces manquantes" value=${K.missing||0} tone=${K.missing?"warn":""} />
      <${N} label="En retard" value=${K.overdue||0} tone=${K.overdue?"bad":""} hint=${`${K.mine||0} assigné(s) à moi`} />
    </div>
    <${W} value=${s} onChange=${i} tabs=${Vo} />
    <div class="row wrap">
      <${R} style="max-width:170px" value=${r} onChange=${oe=>u(oe.currentTarget.value)} options=${[{value:"",label:"Tous les instructeurs"},{value:"me",label:"Assignés à moi"},{value:"none",label:"Non assignés"}]} />
      <${R} style="max-width:220px" value=${c} onChange=${oe=>$(oe.currentTarget.value)} options=${[{value:"",label:"Tous les types"},...q.map(oe=>({value:oe.id,label:oe.label}))]} />
      ${ge.length>1?t`<${R} style="max-width:200px" value=${l} onChange=${oe=>o(oe.currentTarget.value)} options=${[{value:"",label:"Tous les services"},...ge.map(oe=>({value:oe.id,label:oe.label}))]} />`:null}
      <${X} label="En retard uniquement" checked=${m} onChange=${g} />
    </div>
    <${b} flush><${w} state=${C}>${oe=>t`<${P} rows=${oe.rows} onRow=${Q=>_(Q.id)} empty="Aucun dossier." maxHeight=${520} columns=${[{key:"number",label:"N°",width:"120px",render:Q=>t`<span class="mono" style="font-size:12px">${Q.number}</span>${Q.agent_unread?t` <${k} tone="gold">•</${k}>`:null}`},{key:"title",label:"Dossier",render:Q=>t`<div class="ellipsis" style="max-width:260px"><b>${Q.title}</b></div><div class="faint" style="font-size:11.5px">${Q.applicant_name}</div>`},{key:"status",label:"Statut",render:Q=>t`<${V} status=${Q.status} map=${qt} />`},n!=="desk"&&{key:"priority",label:"Priorité",render:Q=>Q.priority?t`<${k} tone=${_t[Q.priority][1]}>${_t[Q.priority][0]}</${k}>`:t`<span class="faint">—</span>`},{key:"assignee_name",label:"Instructeur",render:Q=>Q.assignee_name||t`<span class="faint">—</span>`},{key:"due_at",label:"Échéance",render:Q=>["submitted","review"].includes(Q.status)?t`<span class=${da(Q)}>${O(Q.due_at)}${Q.overdue?" · retard":""}</span>`:t`<span class="faint">—</span>`}].filter(Boolean)} />`}</${w}></${b}>
  </${D}>`}var Os=e=>t`<${$a} ...${e} mode="desk" />`;function Jo({onClose:e,onDone:n}){let a=S("subsidies.settings"),[s,i]=h({amount:"",weeks:"1",reason:"",usage:""}),[r,u]=h([]),[c,$]=E(),l=m=>g=>i({...s,[m]:g.currentTarget.value}),o=a.data||{},v=(Number(s.amount)||0)*(Number(s.weeks)||1),d=async()=>{let m=await c(()=>A("subsidies.create",{...s,amount:Number(s.amount),weeks:Number(s.weeks),links:et(r)}),"Demande transmise au M.C.C.A.");m&&n(m.id)};return t`<${I} wide title="Nouvelle demande de subvention" onClose=${e} footer=${t`<${p} onClick=${e}>Annuler</${p}>
    <${p} kind="primary" icon="send" busy=${$} disabled=${!s.amount||!s.reason.trim()||!s.usage.trim()} onClick=${d}>Déposer la demande</${p}>`}>
    <div class="alert info" style="font-size:12.5px">Circuit : le M.C.C.A instruit votre demande (pièces, montant, avis), puis le Gouverneur valide la transaction. Les versements sont ensuite automatiques chaque semaine.</div>
    <div class="grid c2">
      <${f} label="Montant par versement *" hint=${o.maxAmount?`Entre ${x(o.minAmount)} et ${x(o.maxAmount)}`:""}><${z} type="number" min="0" value=${s.amount} onInput=${l("amount")} /></${f}>
      <${f} label="Nombre de versements hebdomadaires *" hint="1 = versement unique."><${z} type="number" min="1" max=${o.maxWeeks||12} value=${s.weeks} onInput=${l("weeks")} /></${f}>
    </div>
    <div class="faint">Total demandé : <b class="gold">${x(v)}</b></div>
    <${f} label="Motif *"><${U} value=${s.reason} onInput=${l("reason")} /></${f}>
    <${f} label="Usage prévu des fonds *"><${U} value=${s.usage} onInput=${l("usage")} /></${f}>
    <${f} label=${`Justificatifs${o.requireLinks?` (au moins ${o.requireLinks})`:""}`}><${Ze} value=${r} onChange=${u} max=${6} hosts=${o.allowedHosts} /></${f}>
  </${I}>`}function Wo({id:e,onChanged:n}){let a=S("subsidies.get",{id:e},[e]),[s,i]=h("follow"),[r,u]=h([]),[c,$]=h(""),[l,o]=E(),v=(d,m)=>l(d,m).then(g=>(g&&(a.reload(),n()),g));return t`<${w} state=${a}>${d=>{let m=d.request,g=m.amount_proposed??m.amount_requested;return t`<div class="col">
      <div class="row between wrap"><div><div class="classif">${m.number}</div>
        <h2 style="margin:2px 0 0;font:600 18px var(--font-serif)">Subvention — ${m.job_label}</h2>
        <div class="muted" style="font-size:12.5px">Déposée le ${O(m.created_at)} par ${m.requester_name}${m.created_by_mcca?" (M.C.C.A)":""}</div></div>
        <div class="row"><${V} status=${m.status} map=${Xe} /><${Ae} kind="subsidy_notice" refId=${m.id} />
          ${["submitted","review","missing"].includes(m.status)?t`<${p} size="sm" kind="danger" busy=${o} onClick=${async()=>{await F("Retirer la demande ?","",{danger:!0})&&v(()=>A("subsidies.withdraw",{id:e}),"Demande retirée.")}}>Retirer</${p}>`:null}</div></div>
      <div class="grid c3">
        <${N} label="Montant demandé" value=${x(m.amount_requested)} hint=${`× ${m.weeks_requested} versement(s)`} />
        <${N} label=${m.amount_proposed!=null?"Montant retenu":"Total demandé"} value=${x(g*m.weeks)} hint=${`${x(g)} × ${m.weeks}`} tone=${m.amount_proposed!=null?"gold":""} />
        <${N} label="Déjà versé" value=${x(m.paid_total)} hint=${`${m.paid_weeks}/${m.weeks} versement(s)`} tone=${m.paid_total?"ok":""} />
      </div>
      ${m.status==="missing"?t`<${b} title="Pièces complémentaires demandées"><div class="col">
        <div class="alert warn" style="white-space:pre-wrap">${m.missing_note}</div>
        <${Ze} value=${r} onChange=${u} max=${6} />
        <${f} label="Message (facultatif)"><${z} value=${c} onInput=${y=>$(y.currentTarget.value)} /></${f}>
        <div class="row end"><${p} kind="primary" busy=${o} onClick=${()=>v(()=>A("subsidies.complete",{id:e,links:et(r),message:c}),"Compléments envoyés.")}>Envoyer les compléments</${p}></div>
      </div></${b}>`:null}
      ${m.status==="refused"&&m.gov_reason?t`<div class="alert bad"><b>Refus :</b> ${m.gov_reason}</div>`:null}
      <${W} value=${s} onChange=${i} tabs=${[{id:"follow",label:"Suivi"},{id:"msg",label:"Messages",count:d.messages.length},{id:"file",label:"Demande"}]} />
      ${s==="follow"?t`<${b}><${Fe} events=${d.events} /></${b}>`:null}
      ${s==="msg"?t`<${b}><div class="col"><${je} messages=${d.messages} meSide="citizen" />
        ${["done","refused"].includes(m.status)?null:t`<${Ne} busy=${o} onSend=${(y,_)=>v(()=>A("subsidies.message",{id:e,body:y,links:_}),"Message envoyé.")} />`}</div></${b}>`:null}
      ${s==="file"?t`<${b}><${Y} items=${[["Motif",t`<div style="white-space:pre-wrap">${m.reason}</div>`],["Usage prévu",t`<div style="white-space:pre-wrap">${m.usage_plan}</div>`],["Justificatifs",t`<${Ee} links=${m.links} />`]]} /></${b}>`:null}
    </div>`}}</${w}>`}function Vs({params:e={}}){let n=S("subsidies.mine"),[a,s]=Te(e.id),[i,r]=h(!1);return t`<${D} title="Subventions" sub="Demandez une aide de l'État et suivez son versement." actions=${t`<${p} kind="primary" icon="plus" onClick=${()=>r(!0)}>Nouvelle demande</${p}>`}>
    <div class="split">
      <${b} flush><${w} state=${n}>${u=>t`<${Oe} items=${u} selected=${a} onSelect=${s} empty="Aucune demande de subvention."
        render=${c=>t`<div class="row between"><b style="font-size:13px">${x((c.amount_proposed??c.amount_requested)*c.weeks)}</b>${c.boss_unread?t`<${k} tone="gold">Nouveau</${k}>`:null}</div>
          <div class="row between" style="margin-top:4px"><span class="faint mono" style="font-size:11.5px">${c.number}</span><${V} status=${c.status} map=${Xe} /></div>`} />`}</${w}></${b}>
      <div style="min-width:0">${a?t`<${Wo} id=${a} onChanged=${n.reload} />`:t`<${b}><${B} icon="coins" text="Sélectionnez une demande ou déposez-en une nouvelle." /></${b}>`}</div>
    </div>
    ${i?t`<${Jo} onClose=${()=>r(!1)} onDone=${u=>{r(!1),s(u),n.reload()}} />`:null}
  </${D}>`}function Ko({onClose:e,onDone:n}){let a=S("tickets.subjects"),[s,i]=h({subject:"",title:"",body:""}),[r,u]=h([]),[c,$]=E(),l=o=>v=>i({...s,[o]:v.currentTarget.value});return t`<${I} title="Écrire au M.C.C.A" onClose=${e} footer=${t`<${p} onClick=${e}>Annuler</${p}>
    <${p} kind="primary" icon="send" busy=${$} disabled=${!s.subject||!s.title.trim()||!s.body.trim()} onClick=${async()=>{let o=await c(()=>A("tickets.open",{...s,links:et(r)}),"Message envoyé.");o&&n(o.id)}}>Envoyer</${p}>`}>
    <${f} label="Sujet *"><${R} placeholder="— Sujet —" value=${s.subject} options=${(a.data||[]).map(o=>({value:o.id,label:o.label}))} onChange=${l("subject")} /></${f}>
    <${f} label="Objet *"><${z} value=${s.title} onInput=${l("title")} /></${f}>
    <${f} label="Message *"><${U} value=${s.body} onInput=${l("body")} /></${f}>
    <${f} label="Pièces (liens)"><${Ze} value=${r} onChange=${u} max=${4} /></${f}>
  </${I}>`}function Qo({id:e,onChanged:n}){let a=S("tickets.get",{id:e},[e]),[s,i]=E(),r=(u,c)=>s(u,c).then($=>($&&(a.reload(),n()),$));return t`<${w} state=${a}>${u=>t`<div class="col">
    <div class="row between wrap"><div><div class="classif">${u.ticket.number} · ${u.ticket.subjectLabel}</div><h2 style="margin:2px 0 0;font:600 17px var(--font-serif)">${u.ticket.title}</h2></div>
      <div class="row"><${V} status=${u.ticket.status} map=${wt} />
        ${u.ticket.status!=="closed"?t`<${p} size="sm" busy=${i} onClick=${()=>r(()=>A("tickets.close",{id:e}),"Conversation close.")}>Clore</${p}>`:null}</div></div>
    <${b}><div class="col"><${je} messages=${u.messages} meSide="citizen" />
      ${u.ticket.status!=="closed"?t`<${Ne} busy=${i} onSend=${(c,$)=>r(()=>A("tickets.reply",{id:e,body:c,links:$}),"Message envoyé.")} />`:t`<div class="faint">Conversation close.</div>`}</div></${b}>
  </div>`}</${w}>`}function Yo(){let e=S("appointments.available"),n=S("appointments.mine"),a=S("tickets.mine"),[s,i]=h(null),[r,u]=h(""),[c,$]=h(""),[l,o]=E(),v=()=>{e.reload(),n.reload()};return t`<div class="col">
    <${b} title="Mes rendez-vous"><${w} state=${n}>${d=>t`<${P} rows=${d} empty="Aucun rendez-vous." columns=${[{key:"starts_at",label:"Date",render:m=>L(m.starts_at)},{key:"agent_name",label:"Agent"},{key:"location",label:"Lieu"},{key:"subject",label:"Objet"},{key:"status",label:"Statut",render:m=>t`<${V} status=${m.status} map=${Bt} />${m.cancel_reason?t`<div class="faint" style="font-size:11px">${m.cancel_reason}</div>`:null}`},{key:"x",label:"",render:m=>m.status==="booked"&&m.starts_at>Date.now()?t`<${p} size="sm" kind="danger" busy=${o} onClick=${async()=>{await F("Annuler ce rendez-vous ?","",{danger:!0})&&await l(()=>A("appointments.cancel",{id:m.id}),"Rendez-vous annulé.")&&v()}}>Annuler</${p}>`:null}]} />`}</${w}></${b}>
    <${b} title="Créneaux disponibles"><${w} state=${e}>${d=>t`<${P} rows=${d} empty="Aucun créneau publié pour le moment." maxHeight=${300} columns=${[{key:"starts_at",label:"Date",render:m=>L(m.starts_at)},{key:"d",label:"Durée",render:m=>`${Math.round((m.ends_at-m.starts_at)/6e4)} min`},{key:"agent_name",label:"Agent"},{key:"location",label:"Lieu"},{key:"x",label:"",render:m=>t`<${p} size="sm" kind="primary" onClick=${()=>{i(m),u(""),$("")}}>Réserver</${p}>`}]} />`}</${w}></${b}>
    ${s?t`<${I} title=${`Réserver — ${L(s.starts_at)}`} onClose=${()=>i(null)} footer=${t`<${p} onClick=${()=>i(null)}>Annuler</${p}>
      <${p} kind="primary" busy=${o} disabled=${!r.trim()} onClick=${async()=>{await l(()=>A("appointments.book",{slotId:s.id,subject:r,ticketId:c||void 0}),"Rendez-vous réservé.")&&(i(null),v())}}>Confirmer</${p}>`}>
      <${f} label="Objet du rendez-vous *"><${z} value=${r} onInput=${d=>u(d.currentTarget.value)} /></${f}>
      <${f} label="Rattacher à une conversation (facultatif)"><${R} placeholder="— Aucune —" value=${c} onChange=${d=>$(d.currentTarget.value)}
        options=${(a.data||[]).filter(d=>d.status!=="closed").map(d=>({value:d.id,label:`${d.number} — ${d.title}`}))} /></${f}>
    </${I}>`:null}
  </div>`}function Us({params:e={}}){let[n,a]=h(e.tab==="rdv"?"rdv":"msg"),s=S("tickets.mine"),[i,r]=Te(e.ticket),[u,c]=h(!1);return t`<${D} title="Contacter le M.C.C.A" sub="Questions, contestations, signalements et rendez-vous (facultatif)."
    actions=${n==="msg"?t`<${p} kind="primary" icon="plus" onClick=${()=>c(!0)}>Nouveau message</${p}>`:null}>
    <${W} value=${n} onChange=${a} tabs=${[{id:"msg",label:"Messages"},{id:"rdv",label:"Rendez-vous"}]} />
    ${n==="msg"?t`<div class="split">
      <${b} flush><${w} state=${s}>${$=>t`<${Oe} items=${$} selected=${i} onSelect=${r} empty="Aucune conversation."
        render=${l=>t`<div class="row between"><b class="ellipsis" style="font-size:13px">${l.title}</b>${l.boss_unread?t`<${k} tone="gold">Réponse</${k}>`:null}</div>
          <div class="row between" style="margin-top:4px"><span class="faint" style="font-size:11.5px">${l.subjectLabel}</span><${V} status=${l.status} map=${wt} /></div>`} />`}</${w}></${b}>
      <div style="min-width:0">${i?t`<${Qo} id=${i} onChanged=${s.reload} />`:t`<${b}><${B} icon="chat" text="Sélectionnez une conversation." /><div class="faint" style="text-align:center;font-size:12px">Hotline en jeu : 999-9999</div></${b}>`}</div>
    </div>`:t`<${Yo} />`}
    ${u?t`<${Ko} onClose=${()=>c(!1)} onDone=${$=>{c(!1),r($),s.reload()}} />`:null}
  </${D}>`}function Xo({r:e,onClose:n,onDone:a}){let[s,i]=h(String(e.amount_proposed??e.amount_requested)),[r,u]=h(String(e.weeks)),[c,$]=h(e.opinion||""),[l,o]=E();return t`<${I} title=${`Avis favorable — ${e.number}`} onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" busy=${o} disabled=${!c.trim()} onClick=${async()=>{await l(()=>A("subsidies.propose",{id:e.id,amount:Number(s),weeks:Number(r),opinion:c}),"Transmise au Gouverneur.")&&a()}}>Transmettre au Gouverneur</${p}>`}>
    <div class="grid c2">
      <${f} label="Montant par versement" hint=${`Demandé : ${x(e.amount_requested)}`}><${z} type="number" min="0" value=${s} onInput=${v=>i(v.currentTarget.value)} /></${f}>
      <${f} label="Versements hebdomadaires" hint=${`Demandés : ${e.weeks_requested}`}><${z} type="number" min="1" value=${r} onInput=${v=>u(v.currentTarget.value)} /></${f}>
    </div>
    <div class="faint">Total : <b class="gold">${x((Number(s)||0)*(Number(r)||0))}</b></div>
    <${f} label="Avis motivé du M.C.C.A *" hint="Visible du Gouverneur, pas de l'entreprise."><${U} value=${c} onInput=${v=>$(v.currentTarget.value)} /></${f}>
  </${I}>`}function Zo({onClose:e,onDone:n}){let a=S("jobs.list"),[s,i]=h({job:"",amount:"",weeks:"1",reason:"",usage:""}),[r,u]=E(),c=$=>l=>i({...s,[$]:l.currentTarget.value});return t`<${I} title="Demande au nom d'une entreprise" onClose=${e} footer=${t`<${p} onClick=${e}>Annuler</${p}>
    <${p} kind="primary" busy=${u} disabled=${!s.job||!s.amount||!s.reason.trim()||!s.usage.trim()} onClick=${async()=>{let $=await r(()=>A("subsidies.createFor",{...s,amount:Number(s.amount),weeks:Number(s.weeks)}),"Demande créée.");$&&n($.id)}}>Créer</${p}>`}>
    <${f} label="Entreprise *"><${R} placeholder="— Entreprise —" value=${s.job} options=${(a.data||[]).map($=>({value:$.name,label:$.label}))} onChange=${c("job")} /></${f}>
    <div class="grid c2"><${f} label="Montant par versement *"><${z} type="number" value=${s.amount} onInput=${c("amount")} /></${f}>
      <${f} label="Versements *"><${z} type="number" min="1" value=${s.weeks} onInput=${c("weeks")} /></${f}></div>
    <${f} label="Motif *"><${U} value=${s.reason} onInput=${c("reason")} /></${f}>
    <${f} label="Usage prévu *"><${U} value=${s.usage} onInput=${c("usage")} /></${f}>
  </${I}>`}function er({id:e,onBack:n}){let a=S("subsidies.detail",{id:e},[e]),s=S("subsidies.colleagues"),[i,r]=h("file"),[u,c]=h(null),[$,l]=E(),o=(v,d)=>$(v,d).then(m=>(m&&a.reload(),m));return t`<${w} state=${a}>${v=>{let d=v.request,m=["submitted","review","missing"].includes(d.status);return t`<div class="col">
      <div class="row between wrap">
        <div class="row"><${p} kind="ghost" size="sm" icon="back" onClick=${n}>Retour</${p}>
          <div><div class="classif">${d.number}</div><h2 style="margin:2px 0 0;font:600 18px var(--font-serif)">${d.job_label}</h2>
            <div class="muted" style="font-size:12.5px">Déposée le ${L(d.created_at)} par ${d.requester_name}${d.created_by_mcca?" (M.C.C.A)":""}</div></div></div>
        <div class="row"><${V} status=${d.status} map=${Xe} /><${Ae} kind="subsidy_notice" refId=${d.id} /></div>
      </div>
      <div class="grid c3">
        <${N} label="Demandé" value=${x(d.amount_requested*d.weeks_requested)} hint=${`${x(d.amount_requested)} × ${d.weeks_requested}`} />
        <${N} label="Proposé" value=${d.amount_proposed!=null?x(d.amount_proposed*d.weeks):"—"} hint=${d.amount_proposed!=null?`${x(d.amount_proposed)} × ${d.weeks}`:""} tone="gold" />
        <${N} label="Versé" value=${x(d.paid_total)} hint=${`${d.paid_weeks}/${d.weeks}`} />
      </div>
      <${b}><div class="row wrap between">
        <div class="row wrap"><span class="muted" style="font-size:12.5px">Instructeur : <b>${d.assignee_name||"non assigné"}</b></span>
          ${m&&s.data?t`<${R} style="max-width:210px" placeholder="Assigner à…" value="" options=${s.data.map(g=>({value:g.identifier,label:g.name}))}
            onChange=${g=>g.currentTarget.value&&o(()=>A("subsidies.assign",{id:e,identifier:g.currentTarget.value}),"Demande assignée.")} />`:null}
          ${m?t`<${p} size="sm" icon="hand" onClick=${()=>o(()=>A("subsidies.assign",{id:e}),"Prise en charge.")}>Prendre</${p}>`:null}</div>
        <div class="row wrap">
          ${["submitted","review"].includes(d.status)?t`<${p} size="sm" icon="alert" busy=${l} onClick=${async()=>{let g=await F("Demander des pièces","",{okLabel:"Envoyer",input:{label:"Pièces demandées",required:!0}});g&&o(()=>A("subsidies.requestMissing",{id:e,body:g}),"Demande envoyée.")}}>Pièces</${p}>`:null}
          ${["submitted","review"].includes(d.status)?t`<${p} size="sm" kind="primary" icon="check" onClick=${()=>c("propose")}>Avis favorable</${p}>`:null}
          ${m?t`<${p} size="sm" kind="danger" busy=${l} onClick=${async()=>{let g=await F("Refuser la demande","La demande sera refusée sans passer par le Gouverneur.",{danger:!0,okLabel:"Refuser",input:{label:"Motif",required:!0}});g&&o(()=>A("subsidies.reject",{id:e,reason:g}),"Demande refusée.")}}>Refuser</${p}>`:null}
          ${d.status==="awaiting_gov"?t`<${p} size="sm" busy=${l} onClick=${()=>o(()=>A("subsidies.recall",{id:e}),"Demande rappelée en instruction.")}>Rappeler en instruction</${p}>`:null}
        </div></div></${b}>
      ${d.opinion?t`<div class="alert info"><b>Avis du M.C.C.A</b>${d.proposed_by_name?` (${d.proposed_by_name})`:""} : ${d.opinion}</div>`:null}
      ${d.gov_name?t`<div class=${d.status==="refused"?"alert bad":"alert ok"}>Gouverneur : ${d.gov_name} — ${L(d.decided_at)}${d.gov_reason?` — ${d.gov_reason}`:""}</div>`:null}
      <${W} value=${i} onChange=${r} tabs=${[{id:"file",label:"Demande"},{id:"msg",label:"Messages",count:v.messages.length},{id:"tl",label:"Chronologie"},{id:"notes",label:"Notes internes",count:v.notes.length},{id:"hist",label:"Historique entreprise"}]} />
      ${i==="file"?t`<${b}><${Y} items=${[["Motif",t`<div style="white-space:pre-wrap">${d.reason}</div>`],["Usage prévu",t`<div style="white-space:pre-wrap">${d.usage_plan}</div>`],["Justificatifs",t`<${Ee} links=${d.links} />`]]} /></${b}>`:null}
      ${i==="msg"?t`<${b}><div class="col"><${je} messages=${v.messages} meSide="agent" />
        <${Ne} busy=${l} onSend=${(g,y)=>o(()=>A("subsidies.reply",{id:e,body:g,links:y}),"Message envoyé.")} /></div></${b}>`:null}
      ${i==="tl"?t`<${b}><${Fe} events=${v.events} /></${b}>`:null}
      ${i==="notes"?t`<${b}><${Ft} notes=${v.notes} busy=${l} onAdd=${g=>o(()=>A("subsidies.note",{id:e,body:g}),"Note ajoutée.")} /></${b}>`:null}
      ${i==="hist"?t`<${b}><${P} rows=${v.history} empty="Aucune autre demande." columns=${[{key:"number",label:"N°"},{key:"created_at",label:"Date",render:g=>O(g.created_at)},{key:"amount",label:"Montant",num:!0,render:g=>`${x(g.amount)} × ${g.weeks}`},{key:"status",label:"Statut",render:g=>t`<${V} status=${g.status} map=${Xe} />`}]} /></${b}>`:null}
      ${u==="propose"?t`<${Xo} r=${d} onClose=${()=>c(null)} onDone=${()=>{c(null),a.reload()}} />`:null}
    </div>`}}</${w}>`}function Hs({params:e={}}){let[n,a]=h("open"),[s,i]=h(""),[r,u]=h(""),[c,$]=Te(e.id),[l,o]=h(!1),v=S("subsidies.queue",{status:n,assignee:s,q:r},[c]);if(c)return t`<${D} title="Subventions"><${er} id=${c} onBack=${()=>{$(null),v.reload()}} /></${D}>`;let d=v.data&&v.data.counts||{};return t`<${D} title="Subventions" sub="Instruction des demandes ; le Gouverneur valide ensuite la transaction."
    actions=${t`<${Z} value=${r} onInput=${u} /><${p} icon="plus" onClick=${()=>o(!0)}>Au nom d'une entreprise</${p}>`}>
    <div class="grid c4">
      <${N} label="À instruire" value=${(d.submitted||0)+(d.review||0)} />
      <${N} label="Pièces manquantes" value=${d.missing||0} tone=${d.missing?"warn":""} />
      <${N} label="Chez le Gouverneur" value=${d.awaiting_gov||0} tone="gold" />
      <${N} label="Versements en cours" value=${(d.active||0)+(d.approved||0)} tone="ok" />
    </div>
    <${W} value=${n} onChange=${a} tabs=${[{id:"open",label:"En instruction"},{id:"awaiting_gov",label:"En attente du Gouverneur"},{id:"active",label:"Actives"},{id:"done",label:"Versées"},{id:"refused",label:"Refusées"},{id:"all",label:"Toutes"}]} />
    <div class="row"><${R} style="max-width:200px" value=${s} onChange=${m=>i(m.currentTarget.value)} options=${[{value:"",label:"Tous les instructeurs"},{value:"me",label:"Assignées à moi"},{value:"none",label:"Non assignées"}]} /></div>
    <${b} flush><${w} state=${v}>${m=>t`<${P} rows=${m.rows} onRow=${g=>$(g.id)} maxHeight=${480} empty="Aucune demande." columns=${[{key:"number",label:"N°",render:g=>t`<span class="mono" style="font-size:12px">${g.number}</span>${g.agent_unread?t` <${k} tone="gold">•</${k}>`:null}`},{key:"job_label",label:"Entreprise"},{key:"amount",label:"Montant",num:!0,render:g=>`${x(g.amount_proposed??g.amount_requested)} × ${g.weeks}`},{key:"status",label:"Statut",render:g=>t`<${V} status=${g.status} map=${Xe} />`},{key:"assignee_name",label:"Instructeur",render:g=>g.assignee_name||t`<span class="faint">—</span>`},{key:"created_at",label:"Dépôt",render:g=>O(g.created_at)}]} />`}</${w}></${b}>
    ${l?t`<${Zo} onClose=${()=>o(!1)} onDone=${m=>{o(!1),$(m)}} />`:null}
  </${D}>`}function tr({id:e,onChanged:n}){let a=S("inbox.get",{id:e},[e]),s=S("inbox.colleagues"),[i,r]=h("msg"),[u,c]=E(),$=(l,o)=>u(l,o).then(v=>(v&&(a.reload(),n()),v));return t`<${w} state=${a}>${l=>{let o=l.ticket;return t`<div class="col">
      <div class="row between wrap"><div><div class="classif">${o.number} · ${o.subjectLabel}</div><h2 style="margin:2px 0 0;font:600 17px var(--font-serif)">${o.title}</h2>
        <div class="muted" style="font-size:12.5px">${o.job_label} · ${o.opened_by_name}</div></div>
        <div class="row wrap"><${V} status=${o.status} map=${wt} />
          ${s.data?t`<${R} style="max-width:180px" placeholder=${o.assignee_name?`Suivi : ${o.assignee_name}`:"Attribuer…"} value="" options=${s.data.map(v=>({value:v.identifier,label:v.name}))}
            onChange=${v=>v.currentTarget.value&&$(()=>A("inbox.assign",{id:e,identifier:v.currentTarget.value}),"Conversation attribuée.")} />`:null}
          <${p} size="sm" busy=${c} onClick=${()=>$(()=>A("inbox.setStatus",{id:e,status:o.status==="closed"?"open":"closed"}),o.status==="closed"?"Conversation rouverte.":"Conversation close.")}>${o.status==="closed"?"Rouvrir":"Clore"}</${p}></div></div>
      <${W} value=${i} onChange=${r} tabs=${[{id:"msg",label:"Messages",count:l.messages.length},{id:"notes",label:"Notes internes",count:l.notes.length},{id:"tl",label:"Chronologie"}]} />
      ${i==="msg"?t`<${b}><div class="col"><${je} messages=${l.messages} meSide="agent" />
        ${l.appointments.length?t`<div class="alert info">Rendez-vous : ${l.appointments.map(v=>`${L(v.starts_at)} (${(Bt[v.status]||[v.status])[0]})`).join(" · ")}</div>`:null}
        <${Ne} busy=${c} templates=${l.templates} vars=${{nom:o.opened_by_name,numero:o.number}}
          onSend=${(v,d,m)=>$(()=>A("inbox.reply",{id:e,body:v,links:d,close:!!(m&&m.close)}),"Réponse envoyée.")}
          extra=${(v,d)=>t`<${p} size="sm" disabled=${!v.trim()} onClick=${()=>d({close:!0})}>Répondre et clore</${p}>`} /></div></${b}>`:null}
      ${i==="notes"?t`<${b}><${Ft} notes=${l.notes} busy=${c} onAdd=${v=>$(()=>A("inbox.note",{id:e,body:v}),"Note ajoutée.")} /></${b}>`:null}
      ${i==="tl"?t`<${b}><${Fe} events=${l.events} /></${b}>`:null}
    </div>`}}</${w}>`}function nr(){let[e,n]=h("mine"),a=S("appointments.agenda",{scope:e},[e]),[s,i]=h({date:"",time:"14:00",duration:"30",count:"4",location:""}),[r,u]=E(),c=o=>v=>i({...s,[o]:v.currentTarget.value}),$=async()=>{let o=new Date(`${s.date}T${s.time}:00`).getTime();Number.isFinite(o)&&await r(()=>A("appointments.createSlots",{start:o,duration:Number(s.duration),count:Number(s.count),location:s.location}),"Créneaux publiés.")&&a.reload()},l=async o=>{let v=await F("Annuler ce créneau ?",o.status==="booked"?`L'entreprise ${o.job_label} sera prévenue.`:"",{danger:!0,okLabel:"Annuler le créneau",input:{label:"Motif (facultatif)"}});v!==null&&v!==!1&&await r(()=>A("appointments.cancelSlot",{id:o.id,reason:v}),"Créneau annulé.")&&a.reload()};return t`<div class="col">
    <${b} title="Publier des créneaux"><div class="row wrap" style="align-items:flex-end">
      <${f} label="Date"><${z} type="date" value=${s.date} onInput=${c("date")} /></${f}>
      <${f} label="Début"><${z} type="time" value=${s.time} onInput=${c("time")} /></${f}>
      <${f} label="Durée (min)"><${z} type="number" style="width:90px" value=${s.duration} onInput=${c("duration")} /></${f}>
      <${f} label="Nombre"><${z} type="number" style="width:80px" value=${s.count} onInput=${c("count")} /></${f}>
      <${f} label="Lieu"><${z} value=${s.location} placeholder="Bureau du M.C.C.A" onInput=${c("location")} /></${f}>
      <${p} kind="primary" icon="plus" busy=${u} disabled=${!s.date||!s.time} onClick=${$}>Publier</${p}>
    </div></${b}>
    <${b} title="Agenda" actions=${t`<${R} value=${e} onChange=${o=>n(o.currentTarget.value)} options=${[{value:"mine",label:"Mes créneaux"},{value:"all",label:"Tout le service"}]} />`}>
      <${w} state=${a}>${o=>t`<${P} rows=${o} maxHeight=${360} empty="Aucun créneau." columns=${[{key:"starts_at",label:"Date",render:v=>L(v.starts_at)},{key:"d",label:"Durée",render:v=>`${Math.round((v.ends_at-v.starts_at)/6e4)} min`},e==="all"&&{key:"agent_name",label:"Agent"},{key:"job_label",label:"Entreprise",render:v=>v.job_label?t`<b>${v.job_label}</b><div class="faint" style="font-size:11.5px">${v.subject||""}</div>`:t`<span class="faint">—</span>`},{key:"status",label:"Statut",render:v=>t`<${V} status=${v.status} map=${Bt} />`},{key:"x",label:"",render:v=>t`<div class="row">${v.status==="booked"?t`<${p} size="sm" onClick=${()=>r(()=>A("appointments.markDone",{id:v.id}),"Rendez-vous tenu.").then(d=>d&&a.reload())}>Tenu</${p}>`:null}
          ${["open","booked"].includes(v.status)?t`<${p} size="sm" kind="danger" onClick=${()=>l(v)}>Annuler</${p}>`:null}</div>`}].filter(Boolean)} />`}</${w}></${b}>
  </div>`}function Gs({params:e={}}){let[n,a]=h(e.tab==="rdv"?"rdv":"msg"),[s,i]=h("active"),[r,u]=h(""),[c,$]=h(""),[l,o]=Te(e.ticket),v=S(n==="msg"?"inbox.list":null,{status:s,assignee:r,q:c},[n]),d=v.data&&v.data.counts||{};return t`<${D} title="Messages entreprises & RDV" sub="Boîte de réception du M.C.C.A et créneaux de rendez-vous.">
    <${W} value=${n} onChange=${a} tabs=${[{id:"msg",label:"Messages",count:d.unread},{id:"rdv",label:"Rendez-vous"}]} />
    ${n==="msg"?t`<div class="split">
      <${b} flush>
        <div class="col" style="padding:10px 12px;gap:8px">
          <${Z} value=${c} onInput=${$} />
          <div class="row"><${R} value=${s} onChange=${m=>i(m.currentTarget.value)} options=${[{value:"active",label:"En cours"},{value:"open",label:"À répondre"},{value:"pending",label:"En attente entreprise"},{value:"closed",label:"Closes"},{value:"all",label:"Toutes"}]} />
            <${R} value=${r} onChange=${m=>u(m.currentTarget.value)} options=${[{value:"",label:"Tous"},{value:"me",label:"Les miennes"},{value:"none",label:"Non attribuées"}]} /></div>
        </div>
        <${w} state=${v}>${m=>t`<${Oe} items=${m.rows} selected=${l} onSelect=${o} empty="Aucune conversation."
          render=${g=>t`<div class="row between"><b class="ellipsis" style="font-size:13px">${g.job_label}</b>${g.agent_unread?t`<${k} tone="gold">Nouveau</${k}>`:null}</div>
            <div class="ellipsis muted" style="font-size:12.5px">${g.title}</div>
            <div class="row between" style="margin-top:3px"><span class="faint" style="font-size:11px">${g.subjectLabel} · ${L(g.last_message_at)}</span><${V} status=${g.status} map=${wt} /></div>`} />`}</${w}>
      </${b}>
      <div style="min-width:0">${l?t`<${tr} id=${l} onChanged=${v.reload} />`:t`<${b}><${B} icon="mail" text="Sélectionnez une conversation." /></${b}>`}</div>
    </div>`:t`<${nr} />`}
  </${D}>`}function Js({params:e={}}){let n=S("gov.validations.list"),[a,s]=h("pending"),[i,r]=Te(e.id),[u,c]=E(),$=async(l,o)=>{let v="";if(o){if(!await F("Approuver la transaction ?",`${l.job_label} : ${x(l.amount_proposed)} × ${l.weeks} versement(s) = ${x(l.total)}.`,{okLabel:"Approuver"}))return}else if(v=await F("Refuser la transaction ?","",{danger:!0,okLabel:"Refuser",input:{label:"Motif du refus",required:!0}}),!v)return;await u(()=>A("gov.validations.decide",{id:l.id,approve:o,reason:v}),o?"Transaction approuvée.":"Transaction refusée.")&&(r(null),n.reload())};return t`<${D} title="Validations financières" sub="Subventions instruites par le M.C.C.A : approuvez ou refusez la transaction.">
    <${w} state=${n}>${l=>{let o=a==="pending"?l.pending:l.history,v=o.find(d=>d.id===i);return t`<div class="col">
        <div class="grid c3">
          <${N} label="En attente" value=${l.stats.pending} tone=${l.stats.pending?"warn":""} hint=${x(l.stats.pendingTotal)} />
          <${N} label="Subventions actives" value=${l.stats.active} tone="ok" />
          <${N} label="Total versé" value=${x(l.stats.paidTotal)} />
        </div>
        <${W} value=${a} onChange=${d=>{s(d),r(null)}} tabs=${[{id:"pending",label:"À valider",count:l.pending.length},{id:"history",label:"Historique"}]} />
        <div class="split">
          <${b} flush><${Oe} items=${o} selected=${i} onSelect=${r} empty=${a==="pending"?"Aucune transaction à valider.":"Aucune décision."}
            render=${d=>t`<div class="row between"><b style="font-size:13px">${d.job_label}</b><span class="gold">${x(d.total)}</span></div>
              <div class="row between" style="margin-top:3px"><span class="faint mono" style="font-size:11.5px">${d.number}</span><${V} status=${d.status} map=${Xe} /></div>`} /></${b}>
          <div style="min-width:0">${v?t`<${b} title=${`${v.number} — ${v.job_label}`} actions=${t`<${Ae} kind="subsidy_notice" refId=${v.id} />`}>
            <div class="col">
              <${Y} items=${[["Montant retenu",t`<b class="gold">${x(v.amount_proposed)}</b> × ${v.weeks} versement(s) hebdomadaire(s)`],["Total",x(v.total)],["Demandé initialement",`${x(v.amount_requested)} × ${v.weeks_requested}`],["Motif",t`<div style="white-space:pre-wrap">${v.reason}</div>`],["Usage",t`<div style="white-space:pre-wrap">${v.usage_plan}</div>`],["Justificatifs",t`<${Ee} links=${v.links} />`],["Avis du M.C.C.A",t`<div style="white-space:pre-wrap">${v.opinion||"—"}</div><div class="faint" style="font-size:11.5px">${v.proposed_by_name||""} · ${L(v.proposed_at)}</div>`],v.gov_name&&["Décision",`${v.gov_name} — ${L(v.decided_at)}${v.gov_reason?` — ${v.gov_reason}`:""}`],v.paid_weeks?["Versements",`${v.paid_weeks}/${v.weeks} — ${x(v.paid_total)}`]:null]} />
              ${v.status==="awaiting_gov"?t`<div class="row end"><${p} kind="danger" busy=${c} onClick=${()=>$(v,!1)}>Refuser</${p}>
                <${p} kind="primary" icon="check" busy=${c} onClick=${()=>$(v,!0)}>Approuver la transaction</${p}></div>`:null}
            </div></${b}>`:t`<${b}><${B} icon="seal" text="Sélectionnez une demande." /></${b}>`}</div>
        </div></div>`}}</${w}>
  </${D}>`}function ar({pub:e,kinds:n,onClose:a,onDone:s}){let[i,r]=h({kind:e?e.kind:(n[0]||{}).id,title:e?e.title:"",summary:e?e.summary:"",body:e?e.body:""}),[u,c]=h(!1),[$,l]=E(),o=d=>m=>r({...i,[d]:m.currentTarget.value}),v=async d=>{await $(()=>A("gov.publications.save",{...i,groupId:e?e.group_id:void 0,publish:d,sms:u}),d?"Publication en ligne.":"Brouillon enregistré.")&&s()};return t`<${I} wide title=${e?`Nouvelle version — ${e.number}`:"Nouvelle publication"} onClose=${a} footer=${t`
    <${X} label="Envoyer une alerte lb-phone" checked=${u} onChange=${c} /><span style="flex:1"></span>
    <${p} onClick=${a}>Annuler</${p}><${p} busy=${l} onClick=${()=>v(!1)}>Brouillon</${p}>
    <${p} kind="primary" icon="megaphone" busy=${l} disabled=${!i.title.trim()||!i.body.trim()} onClick=${()=>v(!0)}>Publier</${p}>`}>
    <div class="grid c2"><${f} label="Type"><${R} value=${i.kind} options=${n.map(d=>({value:d.id,label:d.label}))} onChange=${o("kind")} /></${f}>
      <${f} label="Titre *"><${z} value=${i.title} onInput=${o("title")} /></${f}></div>
    <${f} label="Résumé"><${z} value=${i.summary} onInput=${o("summary")} /></${f}>
    <${f} label="Texte *" hint="HTML simple accepté (p, h2, h3, ul, li, b, i, table). Tout le reste est retiré."><${U} style="min-height:220px;font-family:var(--font-mono)" value=${i.body} onInput=${o("body")} /></${f}>
    ${i.body?t`<div class="paper"><div class="faint" style="font-size:11px">Aperçu (texte)</div><h2>${i.title}</h2><div style="white-space:pre-wrap">${i.body.replace(/<[^>]*>/g,"")}</div></div>`:null}
  </${I}>`}function Ws(){let e=S("gov.publications.list"),[n,a]=h(null),[s,i]=h(null),r=S(s?"gov.publications.history":null,{groupId:s},[s]),[u]=E(),c={draft:["Brouillon",""],published:["En ligne","ok"],replaced:["Remplacée",""],archived:["Archivée","bad"]};return t`<${D} title="Publications" sub="Décrets, règles en vigueur et annonces publiques (visibles dans l'espace citoyen)."
    actions=${t`<${p} kind="primary" icon="plus" onClick=${()=>a({pub:null})}>Nouvelle publication</${p}>`}>
    <${b} flush><${w} state=${e}>${$=>t`<${P} rows=${$.rows} empty="Aucune publication." columns=${[{key:"number",label:"N°",render:l=>t`<span class="mono" style="font-size:12px">${l.number}</span><div class="faint" style="font-size:11px">v${l.version}</div>`},{key:"kind",label:"Type",render:l=>t`<${k} tone="gold">${l.kindLabel}</${k}>`},{key:"title",label:"Titre",render:l=>t`<b>${l.title}</b><div class="faint" style="font-size:11.5px">${l.author_name}</div>`},{key:"status",label:"Statut",render:l=>t`<${V} status=${l.status} map=${c} />`},{key:"published_at",label:"Publiée",render:l=>O(l.published_at)},{key:"x",label:"",render:l=>t`<div class="row">
        <${p} size="sm" onClick=${()=>a({pub:l})}>Modifier</${p}>
        <${p} size="sm" kind="ghost" icon="clock" onClick=${()=>i(l.group_id)} />
        ${l.status!=="archived"?t`<${p} size="sm" kind="danger" onClick=${async()=>{await F("Archiver cette publication ?","Elle ne sera plus visible du public.",{danger:!0})&&await u(()=>A("gov.publications.archive",{groupId:l.group_id}),"Publication archivée.")&&e.reload()}}>Archiver</${p}>`:null}</div>`}]} />`}</${w}></${b}>
    ${n&&e.data?t`<${ar} pub=${n.pub} kinds=${e.data.kinds} onClose=${()=>a(null)} onDone=${()=>{a(null),e.reload()}} />`:null}
    ${s?t`<${I} wide title="Historique des versions" onClose=${()=>i(null)}><${w} state=${r}>${$=>t`<div class="col">${$.map(l=>t`<${b} key=${l.id}
      title=${`Version ${l.version} — ${l.title}`} actions=${t`<${V} status=${l.status} map=${c} />`}>
      <div class="faint" style="font-size:11.5px;margin-bottom:6px">${l.author_name} · ${L(l.published_at||l.created_at)}</div>
      <div class="paper" dangerouslySetInnerHTML=${{__html:l.body}}></div></${b}>`)}</div>`}</${w}></${I}>`:null}
  </${D}>`}var tt=["pc","tablet","web"],Ks=["pc","web"];G({id:"citizen.cases",title:"Mes dossiers",icon:"folder",group:"citizen",need:"any",devices:tt,order:10,component:qs,size:[1080,700]});G({id:"citizen.decisions",title:"Mes décisions",icon:"seal",group:"citizen",need:"any",devices:tt,order:20,component:Bs,size:[1e3,700]});G({id:"citizen.info",title:"Infos publiques",icon:"megaphone",group:"citizen",need:"any",devices:tt,order:30,component:Fs,size:[960,680]});G({id:"business.subsidies",title:"Subventions",icon:"coins",group:"business",need:"boss",devices:tt,order:40,component:Vs,size:[1040,700]});G({id:"business.contact",title:"Contacter le M.C.C.A",icon:"chat",group:"business",need:"boss",devices:tt,order:50,component:Us,size:[1040,700]});G({id:"service.desk",title:"Dossiers du service",icon:"inbox",group:"service",need:"service.cases",devices:["tablet","web"],order:10,component:Os,size:[1080,700]});G({id:"mcca.instruction",title:"Instruction des dossiers",icon:"folder",group:"mcca",need:"mcca.cases",devices:Ks,order:30,component:$a,size:[1120,720]});G({id:"mcca.subsidies",title:"Subventions",icon:"coins",group:"mcca",need:"mcca.subsidies",devices:Ks,order:31,component:Hs,size:[1100,720]});G({id:"mcca.inbox",title:"Messages entreprises & RDV",icon:"mail",group:"mcca",need:"mcca",devices:tt,order:32,component:Gs,size:[1100,720]});G({id:"gov.validations",title:"Validations financières",icon:"seal",group:"gov",need:"governor",devices:tt,order:10,component:Js,size:[1080,700]});G({id:"gov.publications",title:"Publications",icon:"megaphone",group:"gov",need:["governor","mcca.comms"],devices:tt,order:20,component:Ws,size:[1080,700]});var pa={critical:["Critique","bad"],high:["Élevé","warn"],medium:["Moyen","gold"],low:["Faible","info"]},xn={new:["Nouvelle","info"],reviewed:["Examinée","gold"],dismissed:["Écartée",""],transmitted:["Transmise","bad"]},ma={jump:"Saut brutal",internal:"Incohérence interne",sector:"Marge hors secteur",charges:"Charges gonflées",payroll:"CA sans masse salariale",donation:"Dons répétés / sous seuil",round:"Chiffres ronds",status:"Statut juridique"},sr={A:"ok",B:"info",C:"warn",D:"bad"},ir=[{value:"4",label:"4 semaines"},{value:"12",label:"12 semaines"},{value:"26",label:"26 semaines"}],wn=({level:e})=>{let n=pa[e]||[e,""];return t`<${k} tone=${n[1]}>${n[0]}</${k}>`},_n=({status:e})=>{let n=xn[e]||[e,""];return t`<${k} tone=${n[1]}>${n[0]}</${k}>`};function Qs({score:e}){if(e==null)return t`<span class="faint">—</span>`;let n=e>=75?"bad":e>=50?"warn":e>=25?"gold":"ok";return t`<${k} tone=${n}><span class="num">${e}</span></${k}>`}var Cn=({grade:e,label:n})=>t`<${k} tone=${sr[e]||""}>${e}${n?` · ${n}`:""}</${k}>`,fe=e=>e?`${e.slice(8,10)}/${e.slice(5,7)}`:"—";var Ys=e=>e==null?"—":`${e>0?"+":""}${Se(e*100,1)} %`;async function An({filename:e,csv:n}){try{let a=new Blob([n],{type:"text/csv;charset=utf-8"}),s=document.createElement("a");s.href=URL.createObjectURL(a),s.download=e,document.body.appendChild(s),s.click(),s.remove(),setTimeout(()=>URL.revokeObjectURL(s.href),2e3),typeof window.invokeNative=="function"&&navigator.clipboard&&(await navigator.clipboard.writeText(n),$e("CSV copié dans le presse-papiers.","ok"))}catch{try{await navigator.clipboard.writeText(n),$e("CSV copié dans le presse-papiers.","ok")}catch{$e("Export impossible sur cet appareil.","bad")}}}var Ot=({value:e,onChange:n})=>t`<${R} value=${String(e)} options=${ir} onChange=${a=>n(Number(a.currentTarget.value))} style="width:auto" />`;var nt={target:["Cible","var(--gold)"],boss:["Dirigeant","var(--c2)"],employee:["Employé","var(--c1)"],person:["Particulier","var(--c3)"],company:["Société","var(--c4)"],association:["Association","var(--c5)"],external:["Tiers","var(--slate-400)"]};function or(e,n,a,s){let i=new Map,r=e.length;e.forEach((c,$)=>{let l=$/Math.max(1,r)*Math.PI*2,o=c.type==="target"?0:Math.min(a,s)*.35;i.set(c.id,{x:a/2+o*Math.cos(l),y:s/2+o*Math.sin(l),vx:0,vy:0,fixed:c.type==="target"})});let u=Math.sqrt(a*s/Math.max(1,r))*.6;for(let c=0;c<220;c++){let $=18*(1-c/220)+.5;for(let l of e){let o=i.get(l.id);o.vx=0,o.vy=0;for(let v of e){if(l===v)continue;let d=i.get(v.id),m=o.x-d.x,g=o.y-d.y,y=Math.max(1,Math.hypot(m,g)),_=u*u/y;o.vx+=m/y*_,o.vy+=g/y*_}}for(let l of n){let o=i.get(l.from),v=i.get(l.to);if(!o||!v)continue;let d=o.x-v.x,m=o.y-v.y,g=Math.max(1,Math.hypot(d,m)),y=g*g/u;o.vx-=d/g*y,o.vy-=m/g*y,v.vx+=d/g*y,v.vy+=m/g*y}for(let l of e){let o=i.get(l.id);if(o.fixed)continue;o.vx+=(a/2-o.x)*.02,o.vy+=(s/2-o.y)*.02;let v=Math.hypot(o.vx,o.vy)||1;o.x+=o.vx/v*Math.min(v,$),o.y+=o.vy/v*Math.min(v,$),o.x=Math.max(40,Math.min(a-40,o.x)),o.y=Math.max(24,Math.min(s-24,o.y))}}return i}function Xs({graph:e,height:n=460}){let s=n,[i,r]=h(null),u=e?e.nodes:[],c=e?e.edges:[],$=lt(()=>or(u,c,900,s),[e]);if(!u.length)return t`<div class="empty">Aucune relation à afficher.</div>`;let l=Math.max(1,...c.map(m=>m.amount||0)),o=m=>m.kind==="role"?1:1.5+5*Math.sqrt((m.amount||0)/l),v=m=>i&&(i===m||c.some(g=>g.from===i&&g.to===m||g.to===i&&g.from===m)),d=[...new Set(u.map(m=>m.type))];return t`<div>
    <svg viewBox=${`0 0 900 ${s}`} width="100%" style="display:block;background:var(--bg-2);border-radius:var(--radius)">
      <defs><marker id="orion-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="var(--slate-400)" /></marker></defs>
      ${c.map(m=>{let g=$.get(m.from),y=$.get(m.to);if(!g||!y)return null;let _=i&&!(m.from===i||m.to===i),T=y.x-g.x,C=y.y-g.y,j=Math.max(1,Math.hypot(T,C)),M=y.x-T/j*16,q=y.y-C/j*16;return t`<g opacity=${_?.15:.9}>
          <line x1=${g.x} y1=${g.y} x2=${M} y2=${q} stroke=${m.kind==="donation"?"var(--c5)":m.kind==="role"?"var(--line-strong)":"var(--slate-400)"}
            stroke-width=${o(m)} stroke-dasharray=${m.kind==="role"?"4 4":""} marker-end=${m.kind==="role"?"":"url(#orion-arrow)"}>
            <title>${m.kind==="role"?m.label:`${x(m.amount)}${m.count?` · ${m.count} mouvement(s)`:""}${m.label?` · ${m.label}`:""}`}</title></line>
          ${m.kind!=="role"&&(!i||!_)&&m.amount?t`<text x=${(g.x+y.x)/2} y=${(g.y+y.y)/2-4} text-anchor="middle" font-size="10.5" fill="var(--muted)">${x(m.amount)}</text>`:null}
        </g>`})}
      ${u.map(m=>{let g=$.get(m.id),[,y]=nt[m.type]||nt.external,_=m.type==="target"?14:9,T=i&&!v(m.id);return t`<g opacity=${T?.25:1} onMouseEnter=${()=>r(m.id)} onMouseLeave=${()=>r(null)} style="cursor:default">
          <circle cx=${g.x} cy=${g.y} r=${_+6} fill="transparent" />
          <circle cx=${g.x} cy=${g.y} r=${_} fill=${y} stroke="var(--bg-2)" stroke-width="2" />
          <text x=${g.x} y=${g.y+_+13} text-anchor="middle" font-size="11" fill="var(--text)">${String(m.label).slice(0,26)}</text>
          <title>${(nt[m.type]||nt.external)[0]} — ${m.label}${m.volume?` · volume ${x(m.volume)}`:""}</title>
        </g>`})}
    </svg>
    <div class="row wrap" style="gap:14px;font-size:12px;margin-top:6px">
      ${d.map(m=>t`<span class="row" style="gap:6px"><i style=${`width:10px;height:10px;border-radius:50%;display:inline-block;background:${(nt[m]||nt.external)[1]}`}></i>${(nt[m]||nt.external)[0]}</span>`)}
      <span class="faint">Flèche = sens des fonds · épaisseur = montant · pointillés = lien de structure</span>
    </div>
  </div>`}function rr({onCompany:e}){let[n,a]=h(""),[s,i]=h(4),r=S("analyzer.overview",n?{week:n}:{},[n]),[u,c]=E(),$=async()=>{await u(()=>A("analyzer.run",{weeks:s}),"Analyse terminée.")&&r.reload()};return t`<${w} state=${r}>${l=>{let o=l.counts.filter(d=>d.status==="new").reduce((d,m)=>d+m.n,0),v=l.counts.filter(d=>d.status==="new"&&d.level==="critical").reduce((d,m)=>d+m.n,0);return t`<div class="col" style="gap:12px">
      <div class="row wrap between">
        <div class="row wrap">
          <${f} label="Semaine déclarée"><${R} value=${l.week} options=${(l.weeks.length?l.weeks:[l.week]).map(d=>({value:d,label:`Semaine du ${O(d)}`}))} onChange=${d=>a(d.currentTarget.value)} /></${f}>
        </div>
        <div class="row wrap">
          <${Ot} value=${s} onChange=${i} />
          <${p} icon="refresh" busy=${c} onClick=${$}>Relancer l'analyse</${p}>
        </div>
      </div>
      <div class="grid c4">
        <${N} label="Déclarations à vérifier" value=${l.toReview} tone=${l.toReview?"warn":""} hint=${`score ≥ ${l.review}`} />
        <${N} label="Score moyen" value=${l.average??"—"} hint=${`${l.queue.length} entreprises analysées`} />
        <${N} label="Anomalies nouvelles (4 sem.)" value=${o} />
        <${N} label="dont critiques" value=${v} tone=${v?"bad":""} hint=${l.lastRun?`Dernière analyse ${L(l.lastRun.at)}`:""} />
      </div>
      <${b} title=${`Classement de la semaine du ${O(l.week)}`} flush>
        <${P} rows=${l.queue} rowKey="job" maxHeight=${430} onRow=${d=>e(d.job)} empty="Aucune déclaration analysée pour cette semaine." columns=${[{key:"score",label:"Score",render:d=>t`<${Qs} score=${d.score} />`,width:"64px"},{key:"label",label:"Entreprise",render:d=>t`<div><b>${d.label}</b>${d.toReview?t` <${k} tone="warn">À vérifier</${k}>`:null}</div><div class="faint" style="font-size:11.5px">${[d.sector,d.statut].filter(Boolean).join(" · ")||d.job}</div>`},{key:"previous",label:"Évol.",num:!0,render:d=>d.previous===null?"—":t`<span class=${d.score>d.previous?"bad":d.score<d.previous?"ok":"faint"}>${d.score-d.previous>0?"+":""}${d.score-d.previous}</span>`},{key:"revenue",label:"CA",num:!0,render:d=>d.missing?t`<${k} tone="bad">Manquante</${k}>`:x(d.revenue)},{key:"before",label:"Bénéfice",num:!0,render:d=>x(d.before)},{key:"anomalies",label:"Anom.",num:!0},{key:"factors",label:"Facteurs principaux",render:d=>t`<div style="font-size:12px">${d.factors.slice(0,2).map(m=>t`<div><span class="num faint">+${m.points}</span> ${m.label}</div>`)}</div>`}]} />
      </${b}>
    </div>`}}</${w}>`}function lr({a:e,onClose:n,onDone:a}){let[s,i]=h(e.status==="new"?"reviewed":e.status),[r,u]=h(e.comment||""),[c,$]=E(),l=async()=>{await c(()=>A("analyzer.anomalies.review",{id:e.id,status:s,comment:r}),"Anomalie mise à jour.")&&a()};return t`<${I} title=${e.title} onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}><${p} kind="primary" busy=${$} onClick=${l}>Enregistrer</${p}>`}>
    <${Y} items=${[["Entreprise",e.job_label||e.job],["Semaine",`du ${O(e.week)}`],["Règle",ma[e.rule]||e.rule],["Niveau",t`<${wn} level=${e.level} />`],["Détail",e.details],["Statut actuel",t`<${_n} status=${e.status} />`],e.agent_name?["Examinée par",`${e.agent_name} · ${L(e.reviewed_at)}`]:null]} />
    <div style="height:10px"></div>
    <${f} label="Nouveau statut"><${R} value=${s} options=${Object.entries(xn).map(([o,[v]])=>({value:o,label:v}))} onChange=${o=>i(o.currentTarget.value)} /></${f}>
    <${f} label="Commentaire de l'agent" hint="Obligatoire pour écarter ou transmettre."><${U} rows="3" value=${r} onInput=${o=>u(o.currentTarget.value)} /></${f}>
  </${I}>`}function cr({job:e,onCompany:n}){let[a,s]=h({status:"new",level:"",rule:"",q:""}),i={...a,job:e||void 0};for(let l of Object.keys(i))i[l]||delete i[l];let r=S("analyzer.anomalies.list",i,[]),[u,c]=h(null),$=l=>o=>s({...a,[l]:o.currentTarget.value});return t`<div class="col" style="gap:10px">
    <div class="row wrap">
      <${R} value=${a.status} placeholder="Tous statuts" options=${Object.entries(xn).map(([l,[o]])=>({value:l,label:o}))} onChange=${$("status")} style="width:auto" />
      <${R} value=${a.level} placeholder="Tous niveaux" options=${Object.entries(pa).map(([l,[o]])=>({value:l,label:o}))} onChange=${$("level")} style="width:auto" />
      <${R} value=${a.rule} placeholder="Toutes règles" options=${Object.entries(ma).map(([l,o])=>({value:l,label:o}))} onChange=${$("rule")} style="width:auto" />
      <${Z} value=${a.q} onInput=${l=>s({...a,q:l})} placeholder="Entreprise, intitulé…" />
    </div>
    <${b} flush><${w} state=${r}>${l=>t`<${P} rows=${l} maxHeight=${470} onRow=${c} empty="Aucune anomalie pour ces filtres." columns=${[{key:"week",label:"Semaine",render:o=>fe(o.week),width:"64px"},{key:"job_label",label:"Entreprise",render:o=>t`<a href="#" onClick=${v=>{v.preventDefault(),v.stopPropagation(),n(o.job)}}>${o.job_label||o.job}</a>`},{key:"level",label:"Niveau",render:o=>t`<${wn} level=${o.level} />`},{key:"title",label:"Anomalie",render:o=>t`<div>${o.title}</div><div class="faint" style="font-size:11.5px">${o.details}</div>`},{key:"status",label:"Statut",render:o=>t`<${_n} status=${o.status} />`}]} />`}</${w}></${b}>
    ${u?t`<${lr} a=${u} onClose=${()=>c(null)} onDone=${()=>{c(null),r.reload()}} />`:null}
  </div>`}function ur({job:e,setJob:n}){let[a,s]=h(12),i=S("analyzer.companies",{},[]),r=S(e?"analyzer.company":null,{job:e,weeks:a},[e,a]),u=(i.data||[]).map(c=>({value:c.job,label:`${c.label}${c.score!==null?` (score ${c.score})`:""}`}));return t`<div class="col" style="gap:12px">
    <div class="row wrap">
      <${R} value=${e||""} placeholder="Choisir une entreprise…" options=${u} onChange=${c=>n(c.currentTarget.value)} style="min-width:260px;width:auto" />
      <${Ot} value=${a} onChange=${s} />
    </div>
    ${e?t`<${w} state=${r}>${c=>{let $=c.weeks.map(v=>fe(v.week)),l=v=>c.weeks.map(d=>d[v]===null||d[v]===void 0?NaN:d[v]),o=v=>`${Se(v*100,1)} %`;return t`<div class="col" style="gap:12px">
        <div class="grid c3">
          <${b} title="Score de risque">
            ${c.latest?t`<div class="row" style="gap:16px"><${Nt} value=${c.latest.score} invert label=${`semaine du ${fe(c.latest.week)}`} />
              <div class="col" style="gap:4px;font-size:12.5px">${c.latest.factors.length?c.latest.factors.map(v=>t`<div><span class="num gold">+${v.points}</span> ${v.label}</div>`):t`<span class="faint">Aucun facteur de risque.</span>`}</div></div>`:t`<${B} text="Pas encore analysée." />`}
          </${b}>
          <${b} title="Entreprise"><${Y} items=${[["Nom",c.label],["Secteur",c.sector||"—"],["Statut",c.statut||"—"],["Anomalies (période)",c.anomalies.length]]} /></${b}>
          <${b} title="Évolution du score"><${de} labels=${c.scores.map(v=>fe(v.week))} series=${[{label:"Score",values:c.scores.map(v=>v.score)}]} height=${140} format=${v=>Se(v)} /></${b}>
        </div>
        <${b} title="Montants déclarés">
          <${de} labels=${$} format=${x} series=${[{label:"Chiffre d'affaires",values:l("revenue")},{label:"Charges",values:l("charges")},{label:"Bénéfice avant don",values:l("before")}]} />
        </${b}>
        <div class="grid c2">
          <${b} title="Marge vs médiane du secteur">
            <${de} labels=${$} format=${o} zero=${!1} series=${[{label:"Marge",values:l("margin")},{label:"Médiane du secteur",values:l("sectorMargin"),dashed:!0}]} height=${190} />
          </${b}>
          <${b} title="Ratios">
            <${de} labels=${$} format=${o} series=${[{label:"Charges / CA",values:l("chargesRatio")},{label:"Non déductibles / charges",values:l("nondeductibleRatio")}]} height=${190} />
          </${b}>
        </div>
        <${b} title="Anomalies de la période" flush>
          <${P} rows=${c.anomalies} maxHeight=${260} empty="Aucune anomalie." columns=${[{key:"week",label:"Semaine",render:v=>fe(v.week),width:"64px"},{key:"level",label:"Niveau",render:v=>t`<${wn} level=${v.level} />`},{key:"title",label:"Anomalie",render:v=>t`<div>${v.title}</div><div class="faint" style="font-size:11.5px">${v.details}</div>`},{key:"status",label:"Statut",render:v=>t`<${_n} status=${v.status} />`}]} />
        </${b}>
      </div>`}}</${w}>`:t`<${B} text="Sélectionnez une entreprise pour afficher ses courbes et son score." icon="chart" />`}
  </div>`}function va({investigationId:e,onClose:n}){let a=S("analyzer.grants.investigations",{},[]),[s,i]=h({investigationId:e||"",targetType:"business",targetId:"",hours:"72",reason:""}),[r,u]=h(""),c=S("analyzer.grants.targets",{type:s.targetType,q:r},[s.targetType,r]),[$,l]=E(),o=d=>m=>i({...s,[d]:m.currentTarget.value}),v=async()=>{await $(()=>A("analyzer.grants.request",{...s,hours:Number(s.hours)}),"Demande transmise aux juges.")&&n()};return t`<${I} title="Demander une autorisation d'accès bancaire" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}><${p} kind="primary" busy=${l} disabled=${!s.investigationId||!s.targetId||!s.reason.trim()} onClick=${v}>Envoyer au juge</${p}>`}>
    <${f} label="Dossier d'enquête"><${R} value=${s.investigationId} placeholder="Choisir…" options=${(a.data||[]).map(d=>({value:d.id,label:`${d.number} — ${d.title}`}))} onChange=${o("investigationId")} /></${f}>
    <div class="grid c2">
      <${f} label="Type de cible"><${R} value=${s.targetType} options=${[{value:"business",label:"Entreprise"},{value:"person",label:"Personne"}]} onChange=${d=>i({...s,targetType:d.currentTarget.value,targetId:""})} /></${f}>
      <${f} label="Durée demandée (heures)"><${z} type="number" min="1" value=${s.hours} onInput=${o("hours")} /></${f}>
    </div>
    <${f} label="Cible">
      <${Z} value=${r} onInput=${u} placeholder=${s.targetType==="person"?"Nom (2 lettres min.)…":"Entreprise…"} />
      <${R} value=${s.targetId} placeholder="Choisir…" options=${(c.data||[]).map(d=>({value:d.id,label:d.label}))} onChange=${o("targetId")} />
    </${f}>
    <${f} label="Motif (soupçons, éléments du dossier)"><${U} rows="3" value=${s.reason} onInput=${o("reason")} /></${f}>
  </${I}>`}function Zs({sel:e,setSel:n}){let a=S("analyzer.grants.investigations",{},[]),s=S(e.investigationId?"analyzer.bank.targets":null,{investigationId:e.investigationId},[e.investigationId]),[i,r]=h(!1),u=s.data&&s.data.grants||[];return t`<div class="row wrap" style="align-items:flex-end">
    <${f} label="Dossier d'enquête"><${R} value=${e.investigationId||""} placeholder="Choisir…" style="min-width:240px" options=${(a.data||[]).map(c=>({value:c.id,label:`${c.number} — ${c.title}`}))}
      onChange=${c=>n({investigationId:c.currentTarget.value,targetType:"",targetId:"",days:e.days})} /></${f}>
    <${f} label="Cible autorisée"><${R} value=${e.targetType&&e.targetId?`${e.targetType}|${e.targetId}`:""} style="min-width:220px"
      placeholder=${e.investigationId?u.length?"Choisir…":"Aucune autorisation active":"—"}
      options=${u.map(c=>({value:`${c.target_type}|${c.target_id}`,label:`${c.target_label} · ${c.number} (jusqu'au ${L(c.expires_at)})`}))}
      onChange=${c=>{let[$,...l]=c.currentTarget.value.split("|");n({...e,targetType:$,targetId:l.join("|")})}} /></${f}>
    <${f} label="Période"><${R} value=${String(e.days)} style="width:auto" options=${[7,14,30,60,90].map(c=>({value:String(c),label:`${c} jours`}))} onChange=${c=>n({...e,days:Number(c.currentTarget.value)})} /></${f}>
    <${p} icon="gavel" onClick=${()=>r(!0)}>Demander une autorisation</${p}>
    ${i?t`<${va} investigationId=${e.investigationId} onClose=${()=>r(!1)} />`:null}
  </div>`}var Sn=e=>e.investigationId&&e.targetType&&e.targetId,Vt=e=>({investigationId:e.investigationId,targetType:e.targetType,targetId:e.targetId,days:e.days});function Tn({title:e,items:n,render:a,empty:s}){return t`<${b} title=${t`${e} ${n.length?t`<${k} tone="bad">${n.length}</${k}>`:t`<${k} tone="ok">0</${k}>`}`}>
    ${n.length?t`<div class="col" style="gap:6px;font-size:12.5px;max-height:180px;overflow:auto">${n.map(a)}</div>`:t`<span class="faint">${s}</span>`}
  </${b}>`}function dr({sel:e,setSel:n}){let a=ee(),[s,i]=h({q:"",minAmount:""}),[r,u]=h({q:"",minAmount:""}),c=S(Sn(e)?"analyzer.bank.view":null,{...Vt(e),...r},[e.investigationId,e.targetId,e.days,r.q,r.minAmount]),[$,l]=E(),o=async()=>await $(()=>A("analyzer.snapshots.attach",{...Vt(e)}),"Instantané figé joint au dossier d'enquête."),v=async()=>{let m=await $(()=>A("analyzer.bank.report",Vt(e)));m&&a.openApp("mcca.reports",{template:"audit",prefill:{title:m.title,html:m.html,refType:m.refType,refId:m.refId}})},d=async m=>{let g=await $(()=>A("analyzer.bank.csv",{...Vt(e),kind:m}));g&&An(g)};return t`<div class="col" style="gap:12px">
    <${Zs} sel=${e} setSel=${n} />
    <div class="alert info">Accès verrouillé : poste Orion OS ou site M.C.C.A, autorisation active d'un juge pour la cible ET le dossier d'enquête. Chaque ouverture, recherche et export est journalisé.</div>
    ${Sn(e)?t`<${w} state=${c}>${m=>{let g=m.detections;return t`<div class="col" style="gap:12px">
          <div class="row wrap between">
            <div class="faint" style="font-size:12.5px">Autorisation ${m.grant.number} — ${m.grant.judge_name}, valable jusqu'au ${L(m.grant.expires_at)}</div>
            <div class="row wrap">
              <${p} icon="pin" busy=${l} onClick=${o}>Joindre au dossier d'enquête</${p}>
              <${p} icon="doc" busy=${l} kind="primary" onClick=${v}>Générer un rapport d'audit</${p}>
              <${p} icon="download" busy=${l} onClick=${()=>d("tx")}>CSV mouvements</${p}>
              <${p} icon="download" busy=${l} onClick=${()=>d("weekly")}>CSV réel / déclaré</${p}>
            </div>
          </div>
          <div class="grid c4">
            <${N} label="Entrées" value=${x(m.totals.in)} hint=${`${m.totals.count} mouvements`} />
            <${N} label="Sorties" value=${x(m.totals.out)} />
            <${N} label="Signaux détectés" value=${m.flags} tone=${m.flags?"bad":"ok"} />
            <${N} label="Écart réel − déclaré" value=${m.gap?x(m.gap.real-m.gap.declared):"—"} tone=${m.gap&&m.gap.real>m.gap.declared?"warn":""} hint=${m.gap&&m.gap.declared?`${Se((m.gap.real-m.gap.declared)/m.gap.declared*100,1)} %`:m.target.type==="person"?"sans objet (personne)":""} />
          </div>
          ${m.target.type==="business"?t`<${b} title="Déclaré vs réel (entrées bancaires) par semaine">
            <${de} labels=${m.weekly.map(y=>fe(y.week))} format=${x} series=${[{label:"Entrées réelles",values:m.weekly.map(y=>y.real)},{label:"CA déclaré",values:m.weekly.map(y=>y.declared===null?NaN:y.declared),dashed:!0}]} height=${200} />
            <${P} rows=${m.weekly} rowKey="week" columns=${[{key:"week",label:"Semaine",render:y=>`du ${O(y.week)}`},{key:"real",label:"Réel",num:!0,render:y=>x(y.real)},{key:"declared",label:"Déclaré",num:!0,render:y=>x(y.declared)},{key:"delta",label:"Δ $",num:!0,render:y=>y.delta===null?"—":t`<span class=${y.delta>0?"bad":""}>${x(y.delta)}</span>`},{key:"deltaPct",label:"Δ %",num:!0,render:y=>y.deltaPct===null?"—":`${Se(y.deltaPct,1)} %`}]} />
          </${b}>`:t`<${b} title="Flux hebdomadaires"><${de} labels=${m.weekly.map(y=>fe(y.week))} format=${x} series=${[{label:"Entrées",values:m.weekly.map(y=>y.real)},{label:"Sorties",values:m.weekly.map(y=>y.outflow)}]} height=${200} /></${b}>`}
          <div class="grid c2">
            <${Tn} title="Fractionnement" items=${g.structuring} empty="Aucun fractionnement détecté."
              render=${y=>t`<div>${y.count} ${y.direction==="in"?"entrées":"sorties"} sous le seuil (${x(y.threshold)}) entre le ${L(y.from)} et le ${L(y.to)} — total <b class="num">${x(y.total)}</b></div>`} />
            <${Tn} title="Allers-retours" items=${g.roundTrips} empty="Aucun aller-retour détecté."
              render=${y=>t`<div>${x(y.amount)} ${y.direction==="out-in"?"envoyés à":"reçus de"} <b>${y.counterparty}</b> le ${L(y.first.at)}, ${x(y.returned)} en retour sous ${Se(y.hours,1)} h</div>`} />
            <${Tn} title="Espèces vs CA déclaré" items=${g.cash} empty="Aucun pic d'espèces."
              render=${y=>t`<div>Semaine du ${O(y.week)} : dépôts ${x(y.deposits)}, retraits ${x(y.withdrawals)} — CA déclaré ${x(y.declared)}</div>`} />
            <${Tn} title="Opérations nocturnes répétées" items=${g.night} empty="Aucune série nocturne."
              render=${y=>t`<div>Semaine du ${O(y.week)} : ${y.count} opérations nocturnes, ${x(y.total)}</div>`} />
          </div>
          <${b} title="Mouvements" flush actions=${t`
            <${z} placeholder="Libellé, contrepartie…" value=${s.q} onInput=${y=>i({...s,q:y.currentTarget.value})} style="width:180px" />
            <${z} type="number" placeholder="Montant min." value=${s.minAmount} onInput=${y=>i({...s,minAmount:y.currentTarget.value})} style="width:120px" />
            <${p} size="sm" icon="search" onClick=${()=>u(s)}>Rechercher</${p}>`}>
            <${P} rows=${m.tx} rowKey="at" maxHeight=${380} empty="Aucun mouvement." columns=${[{key:"at",label:"Date",render:y=>L(y.at),width:"130px"},{key:"amount",label:"Montant",num:!0,render:y=>t`<span class=${y.amount<0?"bad":"ok"}>${x(y.amount)}</span>`},{key:"kind",label:"Type"},{key:"label",label:"Libellé"},{key:"counterparty",label:"Contrepartie"}]} />
            ${m.truncated?t`<div class="faint" style="padding:8px 14px">Affichage limité aux 2 000 derniers mouvements (export CSV complet).</div>`:null}
          </${b}>
        </div>`}}</${w}>`:t`<${B} text="Choisissez un dossier d'enquête et une cible autorisée par un juge. Sans autorisation, les transactions restent masquées." icon="lock" />`}
  </div>`}function $r({sel:e,setSel:n}){let a=S(Sn(e)?"analyzer.bank.graph":null,Vt(e),[e.investigationId,e.targetId,e.days]);return t`<div class="col" style="gap:12px">
    <${Zs} sel=${e} setSel=${n} />
    ${Sn(e)?t`<${w} state=${a}>${s=>t`<${b} title=${`Liens financiers — ${s.target.label}`}>
          <${Xs} graph=${s} />
          <div style="height:10px"></div>
          <${P} rows=${s.edges.filter(i=>i.kind!=="role").sort((i,r)=>r.amount-i.amount)} rowKey="from" maxHeight=${220} columns=${[{key:"from",label:"De",render:i=>(s.nodes.find(r=>r.id===i.from)||{}).label||i.from},{key:"to",label:"Vers",render:i=>(s.nodes.find(r=>r.id===i.to)||{}).label||i.to},{key:"amount",label:"Montant",num:!0,render:i=>x(i.amount)},{key:"count",label:"Mouvements",num:!0,render:i=>i.kind==="donation"?"dons déclarés":i.count}]} />
        </${b}>`}</${w}>`:t`<${B} text="Le graphe des liens nécessite une autorisation active d'un juge pour la cible." icon="lock" />`}
  </div>`}function ei({params:e={}}){let n=ee(),a=te(n.role,"mcca.bank"),[s,i]=h(e.tab&&(e.tab!=="bank"&&e.tab!=="graph"||a)?e.tab:"queue"),[r,u]=h(e.job||""),[c,$]=h({investigationId:e.investigationId||"",targetType:e.targetType||"",targetId:e.targetId||"",days:30}),l=v=>{u(v),i("company")},o=[{id:"queue",label:"Déclarations à vérifier"},{id:"anomalies",label:"Anomalies"},{id:"company",label:"Entreprise"},a&&{id:"bank",label:"Mouvements sous mandat"},a&&{id:"graph",label:"Graphe des liens"}].filter(Boolean);return t`<${D} title="Financial Analyzer" sub="Analyse des déclarations de toutes les entreprises et des mouvements bancaires sous autorisation judiciaire — usage interne M.C.C.A.">
    <${W} tabs=${o} value=${s} onChange=${i} />
    <div style="height:12px"></div>
    ${s==="queue"?t`<${rr} onCompany=${l} />`:null}
    ${s==="anomalies"?t`<${cr} onCompany=${l} />`:null}
    ${s==="company"?t`<${ur} job=${r} setJob=${u} />`:null}
    ${s==="bank"?t`<${dr} sel=${c} setSel=${$} />`:null}
    ${s==="graph"?t`<${$r} sel=${c} setSel=${$} />`:null}
  </${D}>`}var ti=e=>`${Se(e*100,1)} %`,Mn=e=>e??NaN;function pr({n:e,onCompany:n}){let a=S("analyzer.stats.global",{weeks:e},[e]);return t`<${w} state=${a}>${s=>t`<div class="col" style="gap:12px">
    <div class="grid c4">
      <${N} label="Recettes fiscales encaissées" value=${x(s.totals.collected)} hint=${`${e} semaines`} />
      <${N} label="CA total déclaré" value=${x(s.totals.revenue)} hint=${`${s.totals.companies} entreprises`} />
      <${N} label="Bénéfice total" value=${x(s.totals.before)} hint=${`marge ${me(s.totals.margin)}`} />
      <${N} label="Déclarations à l'heure" value=${me(s.totals.onTimeRate)} hint=${`${s.totals.declarations} déclarations`} />
      <${N} label="Impayés (échus)" value=${x(s.unpaid.total)} tone=${s.unpaid.total?"bad":""} />
      <${N} label="Subventions versées" value=${x(s.subsidies.paid)} hint=${`${s.subsidies.active} actives · ${x(s.subsidies.weekly)} / sem.`} />
      <${N} label="Trésorerie de l'État" value=${x(s.treasury.balance)} hint=${s.treasury.job} />
      <${N} label="Conformité moyenne" value=${s.complianceAverage??"—"} hint=${s.grades.map(i=>`${i.grade} : ${i.count}`).join(" · ")} />
    </div>
    <div class="grid c2">
      <${b} title="Recettes fiscales par semaine (encaissées)"><${de} labels=${s.weeks.map(i=>fe(i.week))} format=${x} series=${[{label:"Impôts encaissés",values:s.weeks.map(i=>i.collected)}]} height=${200} /></${b}>
      <${b} title="CA et bénéfice déclarés"><${de} labels=${s.weeks.map(i=>fe(i.week))} format=${x} series=${[{label:"CA",values:s.weeks.map(i=>i.revenue)},{label:"Bénéfice",values:s.weeks.map(i=>i.before)}]} height=${200} /></${b}>
      <${b} title="Taux de déclaration à l'heure"><${de} labels=${s.weeks.map(i=>fe(i.week))} format=${ti} series=${[{label:"À l'heure",values:s.weeks.map(i=>Mn(i.onTimeRate))}]} height=${180} /></${b}>
      <${b} title="Solde de la trésorerie"><${de} labels=${s.treasury.history.map(i=>fe(i.week))} format=${x} zero=${!1} series=${[{label:"Solde",values:s.treasury.history.map(i=>Mn(i.balance))}]} height=${180} /></${b}>
      <${b} title="Répartition du CA par secteur"><${jt} items=${s.bySector.slice(0,6).map(i=>({label:i.key,value:i.revenue}))} format=${x} /></${b}>
      <${b} title="Répartition du CA par statut"><${jt} items=${s.byStatut.slice(0,6).map(i=>({label:i.key,value:i.revenue}))} format=${x} /></${b}>
      <${b} title="Subventions versées vs impôts encaissés"><${He} format=${x} items=${[{label:"Impôts encaissés (période)",value:s.subsidies.taxesCollected},{label:"Subventions versées (cumul)",value:s.subsidies.paid}]} /></${b}>
      <${b} title="Principaux impayés"><${He} format=${x} items=${s.unpaid.debtors.map(i=>({label:i.label,value:i.amount,color:"var(--bad)"}))} /></${b}>
    </div>
    <div class="grid c2">
      ${[["Classement CA",s.rankings.revenue,i=>x(i.revenue)],["Classement marge",s.rankings.margin,i=>me(i.margin)],["Classement impôt",s.rankings.tax,i=>x(i.tax)]].map(([i,r,u])=>t`
        <${b} title=${i} flush><${P} rows=${r} rowKey="job" onRow=${c=>n(c.job)} columns=${[{key:"label",label:"Entreprise"},{key:"v",label:"Valeur",num:!0,render:u}]} /></${b}>`)}
      <${b} title="Conformité — entreprises prioritaires" flush><${P} rows=${s.rankings.compliance} rowKey="job" onRow=${i=>n(i.job)} columns=${[{key:"label",label:"Entreprise"},{key:"score",label:"Indice",num:!0},{key:"grade",label:"Note",render:i=>t`<${Cn} grade=${i.grade} />`}]} /></${b}>
    </div>
    <${b} title="Détail par secteur" flush><${P} rows=${s.bySector} rowKey="key" columns=${[{key:"key",label:"Secteur"},{key:"companies",label:"Entreprises",num:!0},{key:"revenue",label:"CA",num:!0,render:i=>x(i.revenue)},{key:"before",label:"Bénéfice",num:!0,render:i=>x(i.before)},{key:"margin",label:"Marge",num:!0,render:i=>me(i.margin)},{key:"tax",label:"Impôt",num:!0,render:i=>x(i.tax)}]} /></${b}>
  </div>`}</${w}>`}function mr({job:e,setJob:n,n:a}){let s=S("analyzer.companies",{},[]),i=S(e?"analyzer.stats.company":null,{job:e,weeks:a},[e,a]);return t`<div class="col" style="gap:12px">
    <${R} value=${e||""} placeholder="Choisir une entreprise…" style="min-width:260px;width:auto" options=${(s.data||[]).map(r=>({value:r.job,label:r.label}))} onChange=${r=>n(r.currentTarget.value)} />
    ${e?t`<${w} state=${i}>${r=>t`<${ni} s=${r} full />`}</${w}>`:t`<${B} text="Sélectionnez une entreprise." icon="chart" />`}
  </div>`}function ni({s:e,full:n=!1}){let a=e.weeks.map(u=>fe(u.week)),s=u=>e.weeks.map(c=>Mn(c[u])),i=e.totals,r=e.evolution||{};return t`<div class="col" style="gap:12px">
    <div class="grid c4">
      <${N} label="Chiffre d'affaires" value=${x(i.revenue)} delta=${r.revenue!==void 0&&r.revenue!==null?{text:`${Ys(r.revenue)} sur 1 sem.`,tone:r.revenue>=0?"ok":"bad"}:null} />
      <${N} label="Bénéfice avant don" value=${x(i.before)} hint=${`marge ${me(i.margin)}`} />
      <${N} label="Impôt" value=${x(i.tax)} hint=${`taux effectif ${me(i.effectiveRate)}`} />
      <${N} label="Charges / CA" value=${me(i.chargesRatio)} hint=${`non déductibles ${x(i.nondeductible)}`} />
    </div>
    <${b} title="Évolution hebdomadaire"><${de} labels=${a} format=${x} series=${[{label:"CA",values:s("revenue")},{label:"Charges",values:s("charges")},{label:"Bénéfice",values:s("before")},{label:"Impôt",values:s("tax")}]} /></${b}>
    <div class="grid c2">
      <${b} title="Ratios"><${de} labels=${a} format=${ti} zero=${!1} series=${[{label:"Marge",values:s("margin")},{label:"Charges / CA",values:s("chargesRatio")},{label:"Taux effectif",values:s("effectiveRate")}]} height=${190} /></${b}>
      <${b} title="Synthèse"><${Y} items=${[["Dons",x(i.donation)],["Bénéfice imposable",x(i.taxable)],["Majorations",x(i.surcharge)],["CA moyen / sem.",`${x(e.averages.revenue)} (σ ${x(e.averages.revenueSd)})`],["Bénéfice moyen / sem.",`${x(e.averages.before)} (σ ${x(e.averages.beforeSd)})`],["Employés",e.employees??"—"],["CA / employé / sem.",x(e.revenuePerEmployee)],["Solde du compte société",x(e.balance)],["Déclarations à l'heure",me(e.punctuality.declaredOnTime)],["Paiements à l'heure",me(e.punctuality.paidOnTime)],["Semaines majorées",e.punctuality.surcharges],["Déclarations",`${e.punctuality.declared} / ${e.punctuality.expected}`]]} /></${b}>
    </div>
    ${n&&e.sectorCompare?t`<${b} title=${`Comparaison au secteur « ${e.sectorCompare.sector} » (${e.sectorCompare.companies} entreprises)`}>
      <${Y} items=${[["Rang CA dans le secteur",`${e.sectorCompare.rankRevenue} / ${e.sectorCompare.companies}`],["Rang marge dans le secteur",e.sectorCompare.rankMargin?`${e.sectorCompare.rankMargin} / ${e.sectorCompare.companies}`:"—"],["Rang CA global",`${e.rankRevenueGlobal} / ${e.companiesGlobal}`],["Marge : médiane (Q1 – Q3)",`${me(e.sectorCompare.marginMedian)} (${me(e.sectorCompare.marginQ1)} – ${me(e.sectorCompare.marginQ3)})`],["CA : médiane (Q1 – Q3)",`${x(e.sectorCompare.revenueMedian)} (${x(e.sectorCompare.revenueQ1)} – ${x(e.sectorCompare.revenueQ3)})`]]} />
    </${b}>`:null}
    ${e.compliance?t`<${vr} c=${e.compliance} />`:null}
    <${b} title="Détail par semaine" flush><${P} rows=${e.weeks} rowKey="week" maxHeight=${320} columns=${[{key:"week",label:"Semaine",render:u=>`du ${O(u.week)}`},{key:"revenue",label:"CA",num:!0,render:u=>u.declared?u.missing?t`<${k} tone="bad">Non déclarée</${k}>`:x(u.revenue):"—"},{key:"charges",label:"Charges",num:!0,render:u=>x(u.charges)},{key:"before",label:"Bénéfice",num:!0,render:u=>x(u.before)},{key:"margin",label:"Marge",num:!0,render:u=>me(u.margin)},{key:"tax",label:"Impôt",num:!0,render:u=>x(u.tax)},{key:"p",label:"Ponctualité",render:u=>u.declared?t`<span class="row" style="gap:4px"><${k} tone=${u.declaredOnTime?"ok":"warn"}>${u.declaredOnTime?"Déclarée à temps":"En retard"}</${k}>${u.status==="paid"?t`<${k} tone=${u.paidOnTime?"ok":"warn"}>${u.paidOnTime?"Payée":"Payée en retard"}</${k}>`:t`<${k}>Non payée</${k}>`}</span>`:"—"}]} /></${b}>
  </div>`}function vr({c:e}){return t`<${b} title="Indice de conformité">
    <div class="row wrap" style="gap:18px;align-items:flex-start">
      <div class="col" style="align-items:center;gap:4px"><${Nt} value=${e.score} /><${Cn} grade=${e.grade} label=${e.label} /></div>
      <div class="col grow" style="gap:4px;font-size:12.5px;min-width:220px">
        ${e.why&&e.why.length?e.why.map(n=>t`<div><span class="num bad">${n.pts}</span> ${n.text}</div>`):t`<span class="ok">Aucun manquement relevé.</span>`}
      </div>
    </div>
  </${b}>`}function br({onCompany:e}){let n=S("analyzer.compliance.list",{},[]);return t`<${b} flush><${w} state=${n}>${a=>t`<${P} rows=${a} rowKey="job" maxHeight=${520} onRow=${s=>e(s.job)} columns=${[{key:"label",label:"Entreprise"},{key:"score",label:"Indice",num:!0},{key:"grade",label:"Note",render:s=>t`<${Cn} grade=${s.grade} label=${s.gradeLabel} />`},{key:"issues",label:"Manquements",num:!0},{key:"openNotices",label:"Mises en demeure",num:!0},{key:"unpaidFines",label:"Amendes impayées",num:!0,render:s=>x(s.unpaidFines)},{key:"book",label:"Comptabilité",render:s=>s.book?t`<${k} tone="ok">Transmise</${k}>`:t`<${k} tone="warn">Absente</${k}>`}]} />`}</${w}></${b}>`}function ai({params:e={}}){let[n,a]=h(e.job?"company":"global"),[s,i]=h(e.job||""),[r,u]=h(12),[c,$]=E(),l=v=>{i(v),a("company")};return t`<${D} title="Statistiques" sub="Chiffres déclarés, fiscalité, ponctualité et conformité des entreprises."
    actions=${t`<${Ot} value=${r} onChange=${u} /><${p} icon="download" busy=${$} onClick=${async()=>{let v=await c(()=>A("analyzer.stats.csv",n==="company"&&s?{scope:"company",job:s,weeks:r}:{scope:"global",weeks:r}));v&&An(v)}}>Export CSV</${p}>`}>
    <${W} tabs=${[{id:"global",label:"Vue globale"},{id:"company",label:"Par entreprise"},{id:"compliance",label:"Conformité"}]} value=${n} onChange=${a} />
    <div style="height:12px"></div>
    ${n==="global"?t`<${pr} n=${r} onCompany=${l} />`:null}
    ${n==="company"?t`<${mr} job=${s} setJob=${i} n=${r} />`:null}
    ${n==="compliance"?t`<${br} onCompany=${l} />`:null}
  </${D}>`}function si(){let e=S("analyzer.business.dashboard",{},[]);return t`<${w} state=${e}>${n=>t`<${D} title=${`Tableau de bord — ${n.label}`} sub="Vos chiffres déclarés sur les 12 dernières semaines et votre indice de conformité.">
    <${ni} s=${n} />
  </${D}>`}</${w}>`}function ii({open:e}){let n=S("analyzer.gov.dashboard",{},[]);return t`<${w} state=${n}>${a=>t`<${D} title="Tableau de bord du Gouvernement" sub="Finances publiques et santé des entreprises (12 semaines).">
    <div class="col" style="gap:12px">
      <div class="grid c4">
        <${N} label="Trésorerie de l'État" value=${x(a.treasury.balance)} />
        <${N} label="Recettes fiscales" value=${x(a.totals.collected)} hint="encaissées sur la période" />
        <${N} label="Impayés" value=${x(a.unpaid.total)} tone=${a.unpaid.total?"bad":""} />
        <${N} label="Subventions versées" value=${x(a.subsidies.paid)} hint=${`${x(a.subsidies.weekly)} / semaine en cours`} />
        <${N} label="CA des entreprises" value=${x(a.totals.revenue)} hint=${`${a.totals.companies} entreprises`} />
        <${N} label="Déclarations à l'heure" value=${me(a.totals.onTimeRate)} />
        <${N} label="Conformité moyenne" value=${a.complianceAverage??"—"} hint=${a.grades.map(s=>`${s.grade} : ${s.count}`).join(" · ")} />
        <${N} label="Marge moyenne" value=${me(a.totals.margin)} />
      </div>
      <${b} title="Recettes fiscales encaissées par semaine"><${de} labels=${a.weeks.map(s=>fe(s.week))} format=${x} series=${[{label:"Impôts encaissés",values:a.weeks.map(s=>s.collected)}]} height=${190} /></${b}>
      ${a.summary?t`<div class="faint">Version résumée : détail complet sur le poste Orion OS ou le site.</div>`:t`<div class="grid c2">
        <${b} title="Solde de la trésorerie"><${de} labels=${a.treasury.history.map(s=>fe(s.week))} format=${x} zero=${!1} series=${[{label:"Solde",values:a.treasury.history.map(s=>Mn(s.balance))}]} height=${180} /></${b}>
        <${b} title="CA par secteur"><${jt} items=${a.bySector.slice(0,6).map(s=>({label:s.key,value:s.revenue}))} format=${x} /></${b}>
        <${b} title="Principaux contributeurs (impôt)"><${He} format=${x} items=${a.rankings.tax.slice(0,8).map(s=>({label:s.label,value:s.tax}))} /></${b}>
        <${b} title="Principaux impayés"><${He} format=${x} items=${a.unpaid.debtors.slice(0,8).map(s=>({label:s.label,value:s.amount,color:"var(--bad)"}))} /></${b}>
      </div>`}
    </div>
  </${D}>`}</${w}>`}var fr={active:["Active","ok"],expired:["Expirée",""],revoked:["Révoquée","bad"]},gr={pending:["En attente","warn"],granted:["Accordée","ok"],refused:["Refusée","bad"],cancelled:["Annulée",""]};function yr({request:e,defaults:n,onClose:a,onDone:s}){let i=S(e?null:"analyzer.grants.investigations",{},[]),[r,u]=h({investigationId:"",targetType:"business",targetId:"",hours:String(e?e.hours:n.defaultHours),reason:e?e.reason:"",note:""}),[c,$]=h(""),l=S(e?null:"analyzer.grants.targets",{type:r.targetType,q:c},[r.targetType,c]),[o,v]=E(),d=g=>y=>u({...r,[g]:y.currentTarget.value}),m=async()=>{let g=e?{requestId:e.id,hours:Number(r.hours),reason:r.reason,note:r.note}:{...r,hours:Number(r.hours)};await o(()=>A("analyzer.grants.issue",g),"Autorisation délivrée.")&&s()};return t`<${I} title=${e?`Accorder la demande de ${e.requester_name}`:"Délivrer une autorisation d'accès bancaire"} onClose=${a}
    footer=${t`<${p} onClick=${a}>Annuler</${p}><${p} kind="primary" busy=${v} disabled=${!r.reason.trim()||!e&&(!r.investigationId||!r.targetId)} onClick=${m}>Délivrer</${p}>`}>
    ${e?t`<${Y} items=${[["Dossier",e.investigation_number],["Cible",e.target_label],["Demandeur",e.requester_name]]} />`:t`
      <${f} label="Dossier d'enquête (ouvert)"><${R} value=${r.investigationId} placeholder="Choisir…" options=${(i.data||[]).map(g=>({value:g.id,label:`${g.number} — ${g.title}${g.target_label?` (${g.target_label})`:""}`}))} onChange=${d("investigationId")} /></${f}>
      <${f} label="Type de cible"><${R} value=${r.targetType} options=${[{value:"business",label:"Entreprise"},{value:"person",label:"Personne"}]} onChange=${g=>u({...r,targetType:g.currentTarget.value,targetId:""})} /></${f}>
      <${f} label="Cible"><${Z} value=${c} onInput=${$} placeholder="Rechercher…" /><${R} value=${r.targetId} placeholder="Choisir…" options=${(l.data||[]).map(g=>({value:g.id,label:g.label}))} onChange=${d("targetId")} /></${f}>`}
    <${f} label=${`Durée (heures, ${n.maxHours} max.)`}><${z} type="number" min="1" max=${n.maxHours} value=${r.hours} onInput=${d("hours")} /></${f}>
    <${f} label="Motif / fondement"><${U} rows="3" value=${r.reason} onInput=${d("reason")} /></${f}>
    ${e?t`<${f} label="Note au demandeur (facultatif)"><${z} value=${r.note} onInput=${d("note")} /></${f}>`:null}
  </${I}>`}function oi(){let e=ee(),n=!!e.role.judge,a=S("analyzer.grants.list",{},[]),[s,i]=h("requests"),[r,u]=h(null),[c,$]=h(!1),[l]=E(),o=async m=>{let g=await F("Refuser la demande",`${m.target_label} — dossier ${m.investigation_number}`,{danger:!0,okLabel:"Refuser",input:{label:"Motif du refus",required:!0}});g&&await l(()=>A("analyzer.grants.refuse",{id:m.id,note:g}),"Demande refusée.")&&a.reload()},v=async m=>{let g=await F("Révoquer l'autorisation",`${m.number} — ${m.target_label}`,{danger:!0,okLabel:"Révoquer",input:{label:"Motif (facultatif)"}});g!==null&&await l(()=>A("analyzer.grants.revoke",{id:m.id,reason:g}),"Autorisation révoquée.")&&a.reload()},d=async m=>{await F("Annuler la demande ?")&&await l(()=>A("analyzer.grants.cancel",{id:m.id}),"Demande annulée.")&&a.reload()};return t`<${D} title="Autorisations d'accès bancaire" sub=${n?"Délivrez ou révoquez l'accès aux mouvements bancaires d'une cible, pour un dossier d'enquête et une durée limitée.":"Suivi de vos demandes adressées aux juges."}
    actions=${n?t`<${p} kind="primary" icon="gavel" onClick=${()=>u({request:null})}>Délivrer une autorisation</${p}>`:e.device!=="tablet"?t`<${p} kind="primary" icon="gavel" onClick=${()=>$(!0)}>Nouvelle demande</${p}>`:null}>
    ${c?t`<${va} onClose=${()=>{$(!1),a.reload()}} />`:null}
    <${w} state=${a}>${m=>t`
      <${W} tabs=${[{id:"requests",label:"Demandes",count:m.requests.filter(g=>g.status==="pending").length},{id:"grants",label:"Autorisations"}]} value=${s} onChange=${i} />
      <div style="height:10px"></div>
      ${s==="requests"?t`<${b} flush><${P} rows=${m.requests} maxHeight=${520} empty="Aucune demande." columns=${[{key:"created_at",label:"Date",render:g=>L(g.created_at),width:"120px"},{key:"target_label",label:"Cible",render:g=>t`<div><b>${g.target_label}</b></div><div class="faint" style="font-size:11.5px">${g.target_type==="business"?"Entreprise":"Personne"} · dossier ${g.investigation_number}</div>`},{key:"requester_name",label:"Demandeur"},{key:"hours",label:"Durée",num:!0,render:g=>`${g.hours} h`},{key:"reason",label:"Motif",render:g=>t`<span style="font-size:12.5px">${g.reason}</span>${g.decision_note?t`<div class="faint" style="font-size:11.5px">Décision : ${g.decision_note}</div>`:null}`},{key:"status",label:"Statut",render:g=>t`<${V} status=${g.status} map=${gr} />`},{key:"act",label:"",render:g=>g.status!=="pending"?null:n?t`<div class="row"><${p} size="sm" kind="primary" onClick=${()=>u({request:g})}>Accorder</${p}><${p} size="sm" kind="danger" onClick=${()=>o(g)}>Refuser</${p}></div>`:g.requester_identifier===e.role.identifier?t`<${p} size="sm" onClick=${()=>d(g)}>Annuler</${p}>`:null}]} /></${b}>`:t`<${b} flush><${P} rows=${m.grants} maxHeight=${520} empty="Aucune autorisation." columns=${[{key:"number",label:"N°",render:g=>t`<code class="mono">${g.number}</code>`},{key:"target_label",label:"Cible",render:g=>t`<div><b>${g.target_label}</b></div><div class="faint" style="font-size:11.5px">${g.target_type==="business"?"Entreprise":"Personne"} · dossier ${g.investigation_number||"—"}</div>`},{key:"judge_name",label:"Juge"},{key:"expires_at",label:"Jusqu'au",render:g=>L(g.expires_at)},{key:"state",label:"État",render:g=>t`<${V} status=${g.state} map=${fr} />`},{key:"act",label:"",render:g=>n&&g.state==="active"?t`<${p} size="sm" kind="danger" onClick=${()=>v(g)}>Révoquer</${p}>`:null}]} /></${b}>`}
      ${r?t`<${yr} request=${r.request} defaults=${m} onClose=${()=>u(null)} onDone=${()=>{u(null),a.reload()}} />`:null}
    `}</${w}>
  </${D}>`}G({id:"mcca.analyzer",title:"Financial Analyzer",icon:"magnifier",group:"mcca",need:"mcca.analyzer",devices:["pc","web"],order:30,component:ei,size:[1180,760]});G({id:"mcca.stats",title:"Statistiques",icon:"chart",group:"mcca",need:"mcca.view",devices:["pc","web"],order:32,component:ai,size:[1180,760]});G({id:"business.dashboard",title:"Tableau de bord",icon:"trend",group:"business",need:"boss",order:5,component:si,size:[1080,720]});G({id:"gov.dashboard",title:"Tableau de bord",icon:"seal",group:"gov",need:"governor",order:5,component:ii,size:[1080,720]});G({id:"justice.bankgrants",title:"Accès bancaires",icon:"bank",group:"justice",need:["judge","mcca.bank"],order:20,component:oi,size:[1e3,660]});var Ut={draft:["Brouillon",""],review:["En relecture","gold"],approved:["Approuvé","info"],signed:["Signé","ok"]},Ct={open:["Ouvert","info"],active:["En cours","gold"],transmitted:["Transmis DOJ","warn"],redress:["Redressement","warn"],closed:["Classé",""]},zn={proposed:["Proposée","warn"],validated:["À payer","gold"],paying:["Paiement en cours","info"],paid:["Payée","ok"],cancelled:["Annulée",""]},fa={open:["En cours","gold"],done:["Respectée","ok"],failed:["Non respectée","bad"]},ga={active:["Valide","ok"],suspended:["Suspendue","warn"],withdrawn:["Retirée","bad"],expired:["Expirée",""]},Ht={Conforme:"ok",Avertissement:"warn","Non conforme":"bad"},Gt={todo:["À faire","info"],doing:["En cours","gold"],done:["Terminée","ok"],cancelled:["Annulée",""]},At={low:["Basse",""],normal:["Normale","info"],high:["Haute","bad"]};function Dn(e,n=!0){if(!e)return"";let a=new Date(Number(e)),s=r=>String(r).padStart(2,"0"),i=`${a.getFullYear()}-${s(a.getMonth()+1)}-${s(a.getDate())}`;return n?`${i}T${s(a.getHours())}:${s(a.getMinutes())}`:i}function ke({value:e,onChange:n,placeholder:a="Choisir une entreprise…",required:s}){let r=(S("jobs.list",{},[]).data||[]).map(u=>({value:u.name,label:u.label||u.name}));return t`<${R} value=${e||""} required=${s} placeholder=${a} options=${r} onChange=${u=>n(u.currentTarget.value)} />`}var ba=null;function ya(){let[e,n]=h(ba||[]);return H(()=>{ba||A("mcca.agents").then(a=>{ba=a,n(a)}).catch(()=>{})},[]),e}function at({value:e,onChange:n,placeholder:a="— Aucun —",exclude:s=[]}){let i=ya();return t`<${R} value=${e||""} placeholder=${a} options=${i.filter(r=>!s.includes(r.identifier)).map(r=>({value:r.identifier,label:`${r.name}${r.grade?" — "+r.grade:""}`}))}
    onChange=${r=>n(r.currentTarget.value)} />`}function Jt({value:e,label:n,onChange:a}){let[s,i]=h(""),[r,u]=h([]);return H(()=>{if(s.length<2){u([]);return}let c=setTimeout(()=>A("people.search",{q:s}).then(u).catch(()=>u([])),250);return()=>clearTimeout(c)},[s]),e?t`<div class="row"><${k} tone="info">${n||e}</${k}><${p} size="sm" kind="ghost" icon="x" onClick=${()=>a(null)} /></div>`:t`<div style="position:relative"><input class="input" placeholder="Nom, prénom ou téléphone…" value=${s} onInput=${c=>i(c.currentTarget.value)} />
    ${r.length?t`<div class="card" style="position:absolute;left:0;right:0;top:38px;z-index:50;padding:4px;max-height:220px;overflow:auto">
      ${r.map(c=>t`<div class="list"><div class="item" onClick=${()=>{a({identifier:c.identifier,name:c.name}),i(""),u([])}}>${c.name} <span class="faint">${c.job||""}</span></div></div>`)}</div>`:null}</div>`}function ri({html:e,title:n="Aperçu imprimable",onClose:a}){let s=xe(null);return t`<${I} wide title=${n} onClose=${a} footer=${t`<${p} onClick=${a}>Fermer</${p}>
    <${p} kind="primary" icon="print" onClick=${()=>{try{s.current.contentWindow.focus(),s.current.contentWindow.print()}catch{$e("Impression indisponible ici.","bad")}}}>Imprimer</${p}>`}>
    <iframe ref=${s} srcdoc=${e} sandbox="allow-modals allow-same-origin" style="width:100%;height:65vh;border:0;border-radius:6px;background:#e7e9ee"></iframe>
  </${I}>`}function li(e,n,a="application/pdf"){let s=atob(e),i=new Uint8Array(s.length);for(let c=0;c<s.length;c++)i[c]=s.charCodeAt(c);let r=URL.createObjectURL(new Blob([i],{type:a})),u=document.createElement("a");u.href=r,u.download=n,document.body.appendChild(u),u.click(),u.remove(),setTimeout(()=>URL.revokeObjectURL(r),5e3)}var ha=({markup:e})=>e?t`<div dangerouslySetInnerHTML=${{__html:e}}></div>`:t`<${B} text="Aucun aperçu." />`;function In({items:e,value:n,onChange:a}){return t`<div class="row wrap" style="gap:6px">${e.map(([s,i])=>t`<${p} size="sm" kind=${n===s?"primary":""} onClick=${()=>a(s)}>${i}</${p}>`)}</div>`}var ci=({d:e,open:n})=>t`<div class="item row between" style="cursor:pointer" onClick=${()=>e.app&&n&&n(e.app,{id:e.id})}>
  <div><b>${e.title}</b><div class="muted" style="font-size:12px">${e.sub||""}</div></div>
  <div class="row">${e.late?t`<${k} tone="bad">En retard</${k}>`:null}<span class="muted">${L(e.at)}</span></div></div>`;function ui({open:e}){let n=S("mcca.home",{},[]);return t`<${w} state=${n}>${a=>t`<${D} title=${`Bonjour ${a.name}`} sub=${a.grade||"M.C.C.A"}>
    <div class="grid c4">
      <${N} label="Dossiers en attente" value=${a.waitingCases} />
      <${N} label="Tickets entreprises" value=${a.waitingTickets} />
      <${N} label="Subventions à instruire" value=${a.subsidies} />
      <${N} label="Encaissé (30 j)" value=${x(a.stats.collected30)} tone="ok" />
      <${N} label="Mises en demeure en cours" value=${a.stats.notices} />
      <${N} label="Amendes impayées" value=${a.stats.unpaid} tone=${a.stats.unpaid?"warn":""} />
      <${N} label="Amendes à valider" value=${a.stats.proposed} />
      <${N} label="Contrôles (30 j)" value=${a.stats.controls30} />
    </div>
    <div class="grid c2" style="margin-top:12px">
      <${b} title="Aujourd'hui" actions=${t`<${p} size="sm" onClick=${()=>e("mcca.agenda")}>Agenda</${p}>`}>
        ${a.today.length?t`<div class="list">${a.today.map(s=>t`<${ci} d=${s} open=${e} />`)}</div>`:t`<${B} text="Rien d'urgent aujourd'hui." />`}
      </${b}>
      <${b} title="Mes tâches">
        ${a.tasks&&a.tasks.length?t`<div class="list">${a.tasks.map(s=>t`<div class="item row between"><span>${s.title}</span><${V} status=${s.status} map=${Gt} /></div>`)}</div>`:t`<${B} text="Aucune tâche." />`}
      </${b}>
      <${b} title="Rédaction">
        <div class="row wrap"><${k} tone="info">${a.drafts} brouillon(s)</${k}><${k} tone="gold">${a.toSign} à signer</${k}><${k}>${a.toReview.length} à relire</${k}>
        <${p} size="sm" onClick=${()=>e("mcca.reports")}>Ouvrir</${p}></div>
      </${b}>
      <${b} title="Notes épinglées">
        ${a.notes&&a.notes.length?t`<div class="list">${a.notes.map(s=>t`<div class="item">${s.body}</div>`)}</div>`:t`<${B} text="Aucune note." />`}
      </${b}>
    </div>
  </${D}>`}</${w}>`}function hr({ev:e,onClose:n,onSaved:a}){let[s,i]=h({kind:"event",title:"",details:"",job:"",startsAt:Dn(Date.now()+36e5),endsAt:"",...e||{}}),[r,u]=E(),c=l=>o=>i({...s,[l]:o.currentTarget?o.currentTarget.value:o});return t`<${I} title="Événement" onClose=${n} footer=${t`<${p} kind="primary" busy=${u} onClick=${()=>r(()=>A("mcca.agenda.save",{...s,startsAt:new Date(s.startsAt).getTime(),endsAt:s.endsAt?new Date(s.endsAt).getTime():null}),"Événement enregistré.").then(l=>l&&a())}>Enregistrer</${p}>`}>
    <${f} label="Titre"><${z} value=${s.title} onInput=${c("title")} /></${f}>
    <div class="grid c2"><${f} label="Début"><${z} type="datetime-local" value=${s.startsAt} onInput=${c("startsAt")} /></${f}>
    <${f} label="Fin"><${z} type="datetime-local" value=${s.endsAt} onInput=${c("endsAt")} /></${f}></div>
    <${f} label="Entreprise (optionnel)"><${ke} value=${s.job} onChange=${c("job")} placeholder="— Aucune —" /></${f}>
    <${f} label="Détails"><${U} value=${s.details} onInput=${c("details")} /></${f}>
  </${I}>`}function kr({onClose:e,onSaved:n}){let[a,s]=h({title:"",details:"",priority:"normal",assignee:"",dueAt:""}),[i,r]=E(),u=$=>l=>s({...a,[$]:l&&l.currentTarget?l.currentTarget.value:l});return t`<${I} title="Nouvelle tâche" onClose=${e} footer=${t`<${p} kind="primary" busy=${r} onClick=${()=>i(()=>A("mcca.tasks.save",{...a,dueAt:a.dueAt?new Date(a.dueAt).getTime():null,assignee:a.assignee||void 0}),"Tâche créée.").then($=>$&&n())}>Créer</${p}>`}>
    <${f} label="Titre"><${z} value=${a.title} onInput=${u("title")} /></${f}>
    <div class="grid c2"><${f} label="Échéance"><${z} type="datetime-local" value=${a.dueAt} onInput=${u("dueAt")} /></${f}>
    <${f} label="Priorité"><${R} value=${a.priority} onChange=${u("priority")} options=${Object.entries(At).map(([$,[l]])=>({value:$,label:l}))} /></${f}></div>
    <${f} label="Assigner à"><${at} value=${a.assignee} onChange=${u("assignee")} /></${f}>
    <${f} label="Détails"><${U} value=${a.details} onInput=${u("details")} /></${f}>
  </${I}>`}function di({open:e}){let n=ee(),a=n&&n.device==="tablet",s=S(a?"mcca.agenda.today":"mcca.agenda.list",{},[]),[i,r]=h(null),[u]=E(),c=(l,o)=>u(()=>A("mcca.tasks.status",{id:l.id,status:o})).then(s.reload),$=async l=>{await F("Supprimer cet événement ?","",{danger:!0})&&u(()=>A("mcca.agenda.delete",{id:l.id}),"Supprimé.").then(s.reload)};return t`<${D} title="Agenda" sub="Échéances automatiques, rendez-vous et tâches"
    actions=${a?null:t`<${p} icon="plus" onClick=${()=>r("event")}>Événement</${p}><${p} icon="plus" onClick=${()=>r("task")}>Tâche</${p}>`}>
    <${w} state=${s}>${l=>t`<div class="grid c2">
      <${b} title="Échéances">${l.deadlines&&l.deadlines.length?t`<div class="list">${l.deadlines.map(o=>t`<${ci} d=${o} open=${e} />`)}</div>`:t`<${B} text="Aucune échéance." />`}</${b}>
      <${b} title="Événements">${l.events&&l.events.length?t`<div class="list">${l.events.map(o=>t`<div class="item row between">
        <div><b>${o.title}</b><div class="muted" style="font-size:12px">${L(o.starts_at)}${o.job_label?` — ${o.job_label}`:""}</div></div>
        ${a?null:t`<${p} size="sm" kind="ghost" onClick=${()=>$(o)}>Suppr.</${p}>`}</div>`)}</div>`:t`<${B} text="Aucun événement." />`}</${b}>
      <${b} title="Tâches">${l.tasks&&l.tasks.length?t`<div class="list">${l.tasks.map(o=>t`<div class="item row between">
        <div><b>${o.title}</b> <${V} status=${o.priority} map=${At} /><div class="muted" style="font-size:12px">${o.due_at?`Échéance ${L(o.due_at)}`:""}${o.assignee_name?` — ${o.assignee_name}`:""}</div></div>
        <${R} value=${o.status} onChange=${v=>c(o,v.currentTarget.value)} options=${Object.entries(Gt).map(([v,[d]])=>({value:v,label:d}))} /></div>`)}</div>`:t`<${B} text="Aucune tâche." />`}</${b}>
    </div>`}</${w}>
    ${i==="event"?t`<${hr} onClose=${()=>r(null)} onSaved=${()=>{r(null),s.reload()}} />`:null}
    ${i==="task"?t`<${kr} onClose=${()=>r(null)} onSaved=${()=>{r(null),s.reload()}} />`:null}
  </${D}>`}function ka({citizen:e=!1}){let[n,a]=h(""),s=S(e?"citizen.laws":"mcca.legal",{q:n},[n]);return t`<${D} title="Référence légale" sub="Textes, manquements, infractions et barèmes">
    <${Z} value=${n} onInput=${a} placeholder="Article, mot-clé…" />
    <div style="height:10px"></div>
    <${w} state=${s}>${i=>t`<div class="col">
      ${i.legal&&i.legal.length?t`<${b} title="Textes">${i.legal.map(r=>t`<div style="margin-bottom:8px"><b class="gold">${r.article}</b> — ${r.text}</div>`)}</${b}>`:null}
      ${i.manquements&&i.manquements.length?t`<${b} title="Manquements"><${P} columns=${[{key:"article",label:"Article"},{key:"label",label:"Manquement"},{key:"sanction",label:"Sanction"}]} rows=${i.manquements} rowKey="article" /></${b}>`:null}
      ${i.offences&&i.offences.length?t`<${b} title="Infractions"><${P} columns=${[{key:"label",label:"Infraction"},{key:"class",label:"Classe"},{key:"min",label:"Min",num:!0,render:r=>x(r.min)},{key:"max",label:"Max",num:!0,render:r=>x(r.max)}]} rows=${i.offences} rowKey="label" /></${b}>`:null}
      ${i.fraud&&i.fraud.length?t`<${b} title="Niveaux de fraude"><${P} columns=${[{key:"label",label:"Niveau"},{key:"rate",label:"Taux",num:!0,render:r=>`${r.rate} %`},{key:"description",label:"Description"}]} rows=${i.fraud} rowKey="label" /></${b}>`:null}
    </div>`}</${w}>
  </${D}>`}var $i=()=>t`<${ka} citizen=${!0} />`;function pi(){let e=S("mcca.budget.list",{},[]),[n,a]=h(null),[s,i]=E(),r=ee(),u=(o,v,d)=>(o.items||[]).filter(m=>m.kind===v).reduce((m,g)=>m+(Number(g[d])||0),0),c=()=>s(()=>A("mcca.budget.save",n),"Budget enregistré.").then(o=>{o&&(a(null),e.reload())}),$=async o=>{await F(`Supprimer « ${o.label} » ?`,"",{danger:!0})&&s(()=>A("mcca.budget.delete",{id:o.id}),"Supprimé.").then(e.reload)},l=(o,v,d)=>a({...n,items:n.items.map((m,g)=>g===o?{...m,[v]:v==="label"||v==="kind"?d:Number(d)||0}:m)});return t`<${w} state=${e}>${o=>t`<${D} title="Budget de l'État" sub=${`Trésorerie actuelle : ${o.treasury===null||o.treasury===void 0?"—":x(o.treasury)}`}
    actions=${t`<${p} icon="plus" onClick=${()=>a({label:"",start:new Date().toISOString().slice(0,10),opening:o.treasury||0,items:(o.template&&o.template.items||[]).map(v=>({planned:0,actual:0,...v})),misc:[],status:"open"})}>Nouvelle période</${p}>`}>
    <${P} columns=${[{key:"label",label:"Période"},{key:"start_date",label:"Du"},{key:"end_date",label:"Au"},{key:"rec",label:"Recettes réalisées",num:!0,render:v=>x(u(v,"Recette","actual"))},{key:"dep",label:"Dépenses réalisées",num:!0,render:v=>x(u(v,"Dépense","actual"))},{key:"status",label:"État",render:v=>t`<${k} tone=${v.status==="open"?"gold":""}>${v.status==="open"?"Ouverte":"Clôturée"}</${k}>`},{key:"x",label:"",render:v=>t`<div class="row"><${p} size="sm" onClick=${d=>{d.stopPropagation(),a({id:v.id,label:v.label,start:v.start_date,end:v.end_date,opening:v.opening,items:v.items||[],misc:v.misc||[],status:v.status})}}>Modifier</${p}>
        ${te(r.role,["mcca.manage","governor"])?t`<${p} size="sm" kind="ghost" onClick=${d=>{d.stopPropagation(),$(v)}}>Suppr.</${p}>`:null}</div>`}]} rows=${o.list} empty="Aucune période budgétaire." />
    ${n?t`<${I} wide title=${n.id?"Modifier la période":"Nouvelle période"} onClose=${()=>a(null)} footer=${t`<${p} kind="primary" busy=${i} onClick=${c}>Enregistrer</${p}>`}>
      <div class="grid c4">
        <${f} label="Nom"><${z} value=${n.label} onInput=${v=>a({...n,label:v.currentTarget.value})} /></${f}>
        <${f} label="Début"><${z} type="date" value=${n.start} onInput=${v=>a({...n,start:v.currentTarget.value})} /></${f}>
        <${f} label="Solde d'ouverture"><${z} type="number" value=${n.opening} onInput=${v=>a({...n,opening:Number(v.currentTarget.value)||0})} /></${f}>
        <${f} label="État"><${R} value=${n.status} onChange=${v=>a({...n,status:v.currentTarget.value})} options=${[{value:"open",label:"Ouverte"},{value:"closed",label:"Clôturée"}]} /></${f}>
      </div>
      <table class="table"><thead><tr><th>Ligne</th><th>Type</th><th class="num">Prévu</th><th class="num">Réalisé</th><th></th></tr></thead><tbody>
        ${n.items.map((v,d)=>t`<tr>
          <td><${z} value=${v.label} onInput=${m=>l(d,"label",m.currentTarget.value)} /></td>
          <td><${R} value=${v.kind} onChange=${m=>l(d,"kind",m.currentTarget.value)} options=${["Recette","Dépense"]} /></td>
          <td><${z} type="number" value=${v.planned} onInput=${m=>l(d,"planned",m.currentTarget.value)} /></td>
          <td><${z} type="number" value=${v.actual} onInput=${m=>l(d,"actual",m.currentTarget.value)} /></td>
          <td><${p} size="sm" kind="ghost" onClick=${()=>a({...n,items:n.items.filter((m,g)=>g!==d)})}>×</${p}></td></tr>`)}
      </tbody></table>
      <${p} size="sm" onClick=${()=>a({...n,items:[...n.items,{label:"",kind:"Dépense",planned:0,actual:0}]})}>Ajouter une ligne</${p}>
    </${I}>`:null}
  </${D}>`}</${w}>`}var xr={company:"Entreprise",person:"Personne",investigation:"Enquête",case:"Dossier",ticket:"Ticket"};function xa({refType:e,refId:n,onSaved:a,field:s=!1,compact:i=!1}){let[r,u]=h(""),[c,$]=h(!1),[l,o]=h(!1),[v,d]=E(),m=ya(),g=/@([a-z0-9._-]*)$/i.exec(r),y=g?m.filter(T=>T.handle&&(T.handle.startsWith(g[1].toLowerCase())||T.name.toLowerCase().includes(g[1].toLowerCase()))).slice(0,6):[],_=()=>v(()=>A("mcca.notes.create",{body:r,refType:e||void 0,refId:n||void 0,visibility:c?"private":"service",pinned:l,field:s}),"Note enregistrée.").then(T=>{T&&(u(""),o(!1),a&&a(T))});return t`<div class="col" style="margin-bottom:12px;position:relative">
    <${U} value=${r} style=${i?"min-height:70px":""} placeholder="Votre note… (@identifiant pour mentionner un collègue)" onInput=${T=>u(T.currentTarget.value)} />
    ${y.length?t`<div class="card" style="padding:4px;position:absolute;top:92px;left:0;z-index:20;min-width:260px">${y.map(T=>t`<div class="list"><div class="item" onClick=${()=>u(r.replace(/@([a-z0-9._-]*)$/i,"@"+T.handle+" "))}>
      <b>@${T.handle}</b> <span class="muted">${T.name}</span></div></div>`)}</div>`:null}
    <div class="row between wrap">
      <div class="row wrap"><${X} label="Privée (moi seul)" checked=${c} onChange=${$} /><${X} label="Épingler" checked=${l} onChange=${o} /></div>
      <${p} kind="primary" icon="check" busy=${d} disabled=${!r.trim()} onClick=${_}>Enregistrer</${p}>
    </div>
  </div>`}var wr=e=>String(e).split(/(@[a-z0-9][a-z0-9._-]+)/gi).map((n,a)=>a%2?t`<b class="gold">${n}</b>`:n);function Rn({notes:e,onChange:n,showRef:a=!1}){let[s]=E(),i=ee();return!e||!e.length?t`<${B} text="Aucune note." icon="note" />`:t`<div class="col">${e.map(r=>t`<div class="card" style=${`padding:10px 12px;${r.pinned?"border-color:var(--gold)":""}`}>
    <div class="row between"><div class="row wrap" style="gap:6px;font-size:12px">
      ${r.pinned?t`<${k} tone="gold">Épinglée</${k}>`:null}${r.visibility==="private"?t`<${k}>Privée</${k}>`:null}${r.field?t`<${k} tone="info">Terrain</${k}>`:null}
      ${a&&r.ref_type?t`<${k} tone="info">${xr[r.ref_type]||r.ref_type} · ${r.ref_label||""}</${k}>`:null}
      <b>${r.author_name}</b><span class="faint">${ce(r.created_at)}</span></div>
      <div class="row" style="gap:2px">
        ${r.visibility==="service"||r.author_identifier===i.role.identifier?t`<${p} size="sm" kind="ghost" icon="pin" title=${r.pinned?"Désépingler":"Épingler"} onClick=${()=>s(()=>A("mcca.notes.update",{id:r.id,pinned:!r.pinned})).then(n)} />`:null}
        ${r.author_identifier===i.role.identifier?t`<${p} size="sm" kind="ghost" icon="trash" onClick=${async()=>{await F("Supprimer cette note ?","",{danger:!0,okLabel:"Supprimer"})&&s(()=>A("mcca.notes.delete",{id:r.id}),"Note supprimée.").then(n)}} />`:null}
      </div></div>
    <div style="white-space:pre-wrap;margin-top:4px">${wr(r.body)}</div>
  </div>`)}</div>`}function mi({params:e={}}){let a=ee().device==="tablet",[s,i]=h(a?"field":"all"),[r,u]=h(""),[c,$]=h({type:"",job:"",person:null}),l=c.type||void 0,o=c.type==="company"?c.job:c.type==="person"?c.person&&c.person.identifier:void 0,v=S("mcca.notes.list",{q:r,scope:s==="all"?void 0:s,refType:o?l:void 0,refId:o},[s,r,l,o]),d=S(e.id?"mcca.notes.get":null,{id:e.id},[e.id]);return H(()=>{e.id&&i("all")},[e.id]),t`<${D} title=${a?"Notes de terrain":"Notes"} sub=${a?"Quick Field Notes — saisie rapide sur le terrain.":"Notes de service, épinglées, mentions et recherche plein texte."}
    actions=${t`<${Z} value=${r} onInput=${u} placeholder="Rechercher dans les notes…" />`}>
    ${d.data?t`<${b} title="Note mentionnée"><${Rn} notes=${[d.data]} showRef onChange=${d.reload} /></${b}>`:null}
    <${b} title="Nouvelle note">
      ${a?null:t`<div class="grid c2" style="margin-bottom:8px">
        <${f} label="Rattacher à"><${R} value=${c.type} placeholder="— Note libre —" onChange=${m=>$({type:m.currentTarget.value,job:"",person:null})}
          options=${[{value:"company",label:"Une entreprise"},{value:"person",label:"Une personne"}]} /></${f}>
        ${c.type==="company"?t`<${f} label="Entreprise"><${ke} value=${c.job} onChange=${m=>$({...c,job:m})} /></${f}>`:null}
        ${c.type==="person"?t`<${f} label="Personne"><${Jt} value=${c.person&&c.person.identifier} label=${c.person&&c.person.name} onChange=${m=>$({...c,person:m})} /></${f}>`:null}
      </div>`}
      <${xa} refType=${o?l:void 0} refId=${o} field=${a} compact=${a} onSaved=${v.reload} />
    </${b}>
    <${In} value=${s} onChange=${i} items=${a?[["field","Terrain"],["mine","Mes notes"],["pinned","Épinglées"]]:[["all","Toutes"],["mine","Mes notes"],["mentions","Mes mentions"],["pinned","Épinglées"],["field","Terrain"],["private","Privées"]]} />
    <${w} state=${v}>${m=>t`<${Rn} notes=${m} showRef onChange=${v.reload} />`}</${w}>
  </${D}>`}function vi({params:e={},open:n}){let[a,s]=h(e.id||null),[i,r]=h("open"),[u,c]=h(""),[$,l]=h(!1);H(()=>{e.id&&s(e.id)},[e.id,e._t]);let o=S(a?null:"mcca.investigations.list",{q:u,mine:i==="mine",all:i==="all"},[i,u,a]);return a?t`<${Ar} id=${a} open=${n} onBack=${()=>s(null)} />`:t`<${D} title="Enquêtes" sub="Dossiers d'enquête du pôle finance — chaque consultation est journalisée."
    actions=${t`<${Z} value=${u} onInput=${c} placeholder="Numéro, titre, cible…" /><${p} kind="primary" icon="plus" onClick=${()=>l(!0)}>Ouvrir une enquête</${p}>`}>
    <${In} value=${i} onChange=${r} items=${[["open","En cours"],["mine","Mes dossiers"],["all","Tous (y compris classés)"]]} />
    <${b} flush><${w} state=${o}>${v=>t`<${P} rows=${v} onRow=${d=>s(d.id)} empty="Aucun dossier." maxHeight=${560} columns=${[{key:"number",label:"Numéro",render:d=>t`<span class="mono">${d.number}</span>`,width:"120px"},{key:"title",label:"Dossier",render:d=>t`<div>${d.confidential?t`<span title="Confidentiel" class="gold">🔒 </span>`:null}${d.title}</div><div class="faint" style="font-size:11.5px">${d.target_label||"Sans cible"}</div>`},{key:"status",label:"Statut",render:d=>t`<${V} status=${d.status} map=${Ct} />`},{key:"priority",label:"Priorité",render:d=>t`<${V} status=${d.priority} map=${At} />`},{key:"lead_name",label:"Référent"},{key:"updated_at",label:"Activité",render:d=>ce(d.updated_at)}]} />`}</${w}></${b}>
    ${$?t`<${_r} onClose=${()=>l(!1)} onCreated=${v=>{l(!1),s(v.id)}} />`:null}
  </${D}>`}function _r({onClose:e,onCreated:n}){let[a,s]=h({title:"",summary:"",targetType:"business",job:"",person:null,confidential:!1,priority:"normal",members:[]}),[i,r]=E(),u=($,l)=>s(o=>({...o,[$]:l}));return t`<${I} title="Ouvrir une enquête" onClose=${e} footer=${t`<${p} onClick=${e}>Annuler</${p}><${p} kind="primary" busy=${r} onClick=${()=>i(()=>A("mcca.investigations.create",{title:a.title,summary:a.summary,confidential:a.confidential,priority:a.priority,members:a.members,targetType:a.targetType,targetId:a.targetType==="business"?a.job:a.targetType==="person"?a.person&&a.person.identifier:void 0}),"Enquête ouverte.").then($=>$&&n($))}>Ouvrir</${p}>`}>
    <${f} label="Intitulé"><${z} value=${a.title} onInput=${$=>u("title",$.currentTarget.value)} placeholder="Ex. : Soupçon de minoration du CA" /></${f}>
    <div class="grid c2">
      <${f} label="Cible"><${R} value=${a.targetType} onChange=${$=>u("targetType",$.currentTarget.value)} options=${[{value:"business",label:"Entreprise"},{value:"person",label:"Personne"},{value:"none",label:"Aucune (pour l'instant)"}]} /></${f}>
      <${f} label="Priorité"><${R} value=${a.priority} onChange=${$=>u("priority",$.currentTarget.value)} options=${[{value:"low",label:"Basse"},{value:"normal",label:"Normale"},{value:"high",label:"Haute"}]} /></${f}>
    </div>
    ${a.targetType==="business"?t`<${f} label="Entreprise"><${ke} value=${a.job} onChange=${$=>u("job",$)} /></${f}>`:null}
    ${a.targetType==="person"?t`<${f} label="Personne"><${Jt} value=${a.person&&a.person.identifier} label=${a.person&&a.person.name} onChange=${$=>u("person",$)} /></${f}>`:null}
    <${f} label="Origine / résumé"><${U} value=${a.summary} onInput=${$=>u("summary",$.currentTarget.value)} /></${f}>
    <${f} label="Co-enquêteur (facultatif)"><${at} value=${a.members[0]||""} onChange=${$=>u("members",$?[$]:[])} /></${f}>
    <${X} label="Dossier confidentiel (visible seulement des enquêteurs désignés et des responsables)" checked=${a.confidential} onChange=${$=>u("confidential",$)} />
  </${I}>`}var Cr={fact:"Fait",piece:"Pièce",entity:"Entité liée",link:"Lien"};function Ar({id:e,onBack:n,open:a}){let s=S("mcca.investigations.get",{id:e},[e]),[i,r]=h("tl"),[u,c]=h(null),[$,l]=E(),o=s.data;if(!o)return t`<${D} title="Enquête"><${w} state=${s}>${()=>null}</${w}></${D}>`;let v=()=>s.reload(),d=async y=>{let _=["transmitted","redress","closed"].includes(y)?await F(`Passer le dossier au statut « ${Ct[y][0]} » ?`,"",{input:{label:"Conclusion / motif",required:!0}}):!0;_===null||_===!1||await $(()=>A("mcca.investigations.update",{id:o.id,status:y,outcome:typeof _=="string"?_:void 0}),"Statut mis à jour.")&&v()},m=o.items.filter(y=>y.kind==="fact"||y.kind==="link");return t`<${D} title=${t`<span class="mono gold" style="font-size:15px">${o.number}</span> ${o.title}`}
    sub=${t`<span class="row wrap" style="gap:6px"><${V} status=${o.status} map=${Ct} />${o.confidential?t`<${k} tone="gold">🔒 Confidentiel</${k}>`:null}
      <${V} status=${o.priority} map=${At} /><span>Référent : ${o.lead_name}</span>${o.target_label?t`<${k} tone="info">${o.target_label}</${k}>`:null}</span>`}
    actions=${t`<${p} kind="ghost" icon="back" onClick=${n}>Liste</${p}>
      ${o.canEdit?t`<${R} value="" placeholder="Changer le statut…" onChange=${y=>y.currentTarget.value&&d(y.currentTarget.value)}
        options=${Object.entries(Ct).filter(([y])=>y!==o.status).map(([y,[_]])=>({value:y,label:_}))} />`:null}
      <${p} icon="pen" onClick=${()=>a("mcca.reports",{template:"enquete",prefill:{refType:"investigation",refId:o.id},job:o.target_type==="business"?o.target_id:void 0})}>Rédiger le rapport</${p}>
      ${o.target_type==="business"?t`<${p} icon="shield" onClick=${()=>a("mcca.controls",{job:o.target_id,investigationId:o.id})}>Lancer un contrôle</${p}>`:null}
      ${o.target_type&&o.hasWarrants?t`<${p} icon="gavel" onClick=${()=>c("warrant")}>Demander un mandat</${p}>`:null}
      ${o.canManage?t`<${p} icon="settings" onClick=${()=>c("edit")}>Modifier</${p}>`:null}`}>
    <div class="grid c4">
      <div class="card stat"><div class="l">Éléments</div><div class="v">${o.items.length}</div></div>
      <div class="card stat"><div class="l">Tâches ouvertes</div><div class="v">${o.tasks.filter(y=>y.status==="todo"||y.status==="doing").length}</div></div>
      <div class="card stat"><div class="l">Mandats</div><div class="v">${o.warrants.length}</div></div>
      <div class="card stat"><div class="l">Documents</div><div class="v">${o.documents.length}</div></div>
    </div>
    <${W} value=${i} onChange=${r} tabs=${[{id:"tl",label:"Chronologie"},{id:"pieces",label:"Pièces & entités",count:o.items.filter(y=>y.kind==="piece"||y.kind==="entity").length},{id:"tasks",label:"Tâches",count:o.tasks.filter(y=>y.status!=="done"&&y.status!=="cancelled").length},{id:"notes",label:"Notes",count:o.notes.length},{id:"links",label:"Mandats & contrôles"},{id:"docs",label:"Documents"},{id:"snap",label:"Analyseur"},{id:"team",label:"Équipe"}]} />
    ${i==="tl"?t`<div class="grid c2">
      <${b} title="Chronologie des faits" actions=${o.canEdit?t`<${p} size="sm" icon="plus" onClick=${()=>c({kind:"fact"})}>Ajouter un fait</${p}>`:null}>
        ${m.length?t`<div class="timeline">${m.map(y=>t`<div class=${"ev "+(y.kind==="link"?"gold":"")}>
          <div class="faint" style="font-size:11.5px">${L(y.at)} · ${y.author_name}</div><div><b>${y.title}</b></div>${y.body?t`<div class="muted" style="white-space:pre-wrap;font-size:13px">${y.body}</div>`:null}
          ${o.canEdit?t`<${p} size="sm" kind="ghost" icon="trash" onClick=${()=>g(y)} />`:null}</div>`)}</div>`:t`<${B} text="Aucun fait." />`}
      </${b}>
      <${b} title="Synthèse"><${Y} items=${[["Ouvert le",O(o.created_at)],["Cible",o.target_label||"—"],["Référent",o.lead_name],["Statut",Ct[o.status][0]],o.outcome&&["Conclusion",o.outcome]]} />
        ${o.summary?t`<p class="muted" style="white-space:pre-wrap">${o.summary}</p>`:null}</${b}>
    </div>`:null}
    ${i==="pieces"?t`<${b} title="Pièces et entités liées" actions=${o.canEdit?t`<${p} size="sm" icon="plus" onClick=${()=>c({kind:"piece"})}>Pièce</${p}><${p} size="sm" icon="plus" onClick=${()=>c({kind:"entity"})}>Entité liée</${p}>`:null}>
      <${P} rows=${o.items.filter(y=>y.kind==="piece"||y.kind==="entity")} empty="Aucune pièce." columns=${[{key:"kind",label:"Type",render:y=>t`<${k} tone=${y.kind==="entity"?"info":""}>${Cr[y.kind]}${y.kind==="entity"?` · ${y.ref_type==="person"?"personne":"entreprise"}`:""}</${k}>`},{key:"title",label:"Intitulé",render:y=>t`<div>${y.title}</div>${y.body?t`<div class="faint" style="font-size:12px">${y.body}</div>`:null}`},{key:"url",label:"Lien",render:y=>y.url?t`<${ie} href=${y.url}>Ouvrir</${ie}>`:"—"},{key:"at",label:"Date",render:y=>O(y.at)},{key:"x",label:"",render:y=>o.canEdit?t`<${p} size="sm" kind="ghost" icon="trash" onClick=${()=>g(y)} />`:null}]} /></${b}>`:null}
    ${i==="tasks"?t`<${b} title="Tâches de l'enquête" actions=${o.canEdit?t`<${p} size="sm" icon="plus" onClick=${()=>c({kind:"task"})}>Nouvelle tâche</${p}>`:null}>
      <${P} rows=${o.tasks} empty="Aucune tâche." columns=${[{key:"title",label:"Tâche",render:y=>t`<div>${y.title}</div>${y.details?t`<div class="faint" style="font-size:12px">${y.details}</div>`:null}`},{key:"assignee_name",label:"Assignée à",render:y=>y.assignee_name||"—"},{key:"due_at",label:"Échéance",render:y=>y.due_at?O(y.due_at):"—"},{key:"status",label:"Statut",render:y=>t`<select class="select" style="min-height:28px;padding:2px 6px" value=${y.status} onChange=${_=>$(()=>A("mcca.tasks.status",{id:y.id,status:_.currentTarget.value})).then(v)}>
          ${Object.entries(Gt).map(([_,[T]])=>t`<option value=${_}>${T}</option>`)}</select>`}]} /></${b}>`:null}
    ${i==="notes"?t`<${b} title="Notes d'enquête">${o.canEdit,t`<${xa} refType="investigation" refId=${o.id} onSaved=${v} />`}<${Rn} notes=${o.notes} onChange=${v} /></${b}>`:null}
    ${i==="links"?t`<div class="col">
      <${b} title="Mandats DOJ" actions=${t`<${p} size="sm" icon="gavel" onClick=${()=>a("justice.warrants",{tab:"requests"})}>Ouvrir les mandats</${p}>`}>
        <${P} rows=${o.warrants} empty="Aucun mandat rattaché." onRow=${y=>a("justice.warrants",{id:y.id})} columns=${[{key:"number",label:"Numéro",render:y=>t`<span class="mono">${y.number}</span>`},{key:"target_label",label:"Cible"},{key:"judge_name",label:"Juge"},{key:"expires_at",label:"Expire",render:y=>y.revoked?t`<${k} tone="bad">Révoqué</${k}>`:L(y.expires_at)}]} />
        ${o.warrantRequests&&o.warrantRequests.length?t`<div class="faint" style="margin-top:8px">Demandes : ${o.warrantRequests.map(y=>t`<${k}>${y.number} · ${y.status}</${k}> `)}</div>`:null}
      </${b}>
      <${b} title="Contrôles liés"><${P} rows=${o.controls} empty="Aucun contrôle." onRow=${y=>a("mcca.controls",{id:y.id})} columns=${[{key:"number",label:"PV",render:y=>t`<span class="mono">${y.number}</span>`},{key:"job_label",label:"Entreprise"},{key:"ctrl_type",label:"Type"},{key:"result",label:"Résultat",render:y=>t`<${k} tone=${Ht[y.result]}>${y.result}</${k}>`},{key:"at",label:"Date",render:y=>O(y.at)}]} /></${b}>
      ${o.grants&&o.grants.length?t`<${b} title="Autorisations d'accès bancaire"><${P} rows=${o.grants} columns=${[{key:"target_label",label:"Cible"},{key:"judge_name",label:"Juge"},{key:"expires_at",label:"Expire",render:y=>y.revoked?"Révoquée":L(y.expires_at)}]} /></${b}>`:null}
    </div>`:null}
    ${i==="docs"?t`<${b} title="Documents" actions=${t`<${p} size="sm" icon="pen" onClick=${()=>a("mcca.reports",{template:"enquete",prefill:{refType:"investigation",refId:o.id}})}>Rédiger</${p}>`}>
      <${P} rows=${o.documents} empty="Aucun document." onRow=${y=>a("mcca.reports",{id:y.id})} columns=${[{key:"number",label:"Numéro",render:y=>t`<span class="mono">${y.number}</span>`},{key:"title",label:"Titre"},{key:"status",label:"État",render:y=>t`<${V} status=${y.status} map=${Ut} />`},{key:"author_name",label:"Rédacteur"}]} /></${b}>`:null}
    ${i==="snap"?t`<${Ir} inv=${o} open=${a} />`:null}
    ${i==="team"?t`<${Dr} inv=${o} onChange=${v} />`:null}
    ${u&&(u.kind==="fact"||u.kind==="piece"||u.kind==="entity")?t`<${Tr} inv=${o} kind=${u.kind} onClose=${()=>c(null)} onDone=${()=>{c(null),v()}} />`:null}
    ${u&&u.kind==="task"?t`<${Sr} inv=${o} onClose=${()=>c(null)} onDone=${()=>{c(null),v()}} />`:null}
    ${u==="warrant"?t`<${Mr} inv=${o} onClose=${()=>c(null)} onDone=${()=>{c(null),v()}} />`:null}
    ${u==="edit"?t`<${zr} inv=${o} onClose=${()=>c(null)} onDone=${()=>{c(null),v()}} />`:null}
  </${D}>`;async function g(y){await F("Supprimer cet élément du dossier ?",y.title,{danger:!0,okLabel:"Supprimer"})&&await $(()=>A("mcca.investigations.removeItem",{id:o.id,itemId:y.id}),"Élément supprimé.")&&v()}}function Tr({inv:e,kind:n,onClose:a,onDone:s}){let[i,r]=h({title:"",body:"",url:"",at:Dn(Date.now()),refType:"business",job:"",person:null}),[u,c]=E(),$=(o,v)=>r(d=>({...d,[o]:v})),l=()=>u(()=>A("mcca.investigations.addItem",{id:e.id,kind:n,title:i.title||(n==="entity"?"—":""),body:i.body,url:i.url||void 0,at:i.at,refType:n==="entity"?i.refType==="person"?"person":"business":void 0,refId:n==="entity"?i.refType==="person"?i.person&&i.person.identifier:i.job:void 0}),"Élément ajouté.").then(o=>o&&s());return t`<${I} title=${{fact:"Ajouter un fait",piece:"Ajouter une pièce",entity:"Lier une personne ou une entreprise"}[n]} onClose=${a}
    footer=${t`<${p} onClick=${a}>Annuler</${p}><${p} kind="primary" busy=${c} onClick=${l}>Ajouter</${p}>`}>
    ${n==="entity"?t`<${f} label="Type"><${R} value=${i.refType} onChange=${o=>$("refType",o.currentTarget.value)} options=${[{value:"business",label:"Entreprise"},{value:"person",label:"Personne"}]} /></${f}>
      ${i.refType==="business"?t`<${ke} value=${i.job} onChange=${o=>$("job",o)} />`:t`<${Jt} value=${i.person&&i.person.identifier} label=${i.person&&i.person.name} onChange=${o=>$("person",o)} />`}`:null}
    <${f} label=${n==="entity"?"Rôle dans l'affaire":"Intitulé"}><${z} value=${i.title} onInput=${o=>$("title",o.currentTarget.value)} /></${f}>
    <${f} label="Détails"><${U} value=${i.body} onInput=${o=>$("body",o.currentTarget.value)} /></${f}>
    ${n==="piece"?t`<${f} label="Lien (https)" hint="Document partagé, capture, relevé…"><${z} value=${i.url} onInput=${o=>$("url",o.currentTarget.value)} placeholder="https://" /></${f}>`:null}
    <${f} label="Date"><${z} type="datetime-local" value=${i.at} onInput=${o=>$("at",o.currentTarget.value)} /></${f}>
  </${I}>`}function Sr({inv:e,onClose:n,onDone:a}){let[s,i]=h({title:"",details:"",assignee:"",dueAt:"",priority:"normal"}),[r,u]=E(),c=(l,o)=>i(v=>({...v,[l]:o})),$=e.members.map(l=>l.identifier);return t`<${I} title="Nouvelle tâche d'enquête" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" busy=${u} onClick=${()=>r(()=>A("mcca.tasks.save",{...s,assignee:s.assignee||void 0,dueAt:s.dueAt||void 0,refType:"investigation",refId:e.id}),"Tâche créée.").then(l=>l&&a())}>Créer</${p}>`}>
    <${f} label="Tâche"><${z} value=${s.title} onInput=${l=>c("title",l.currentTarget.value)} placeholder="Ex. : Convoquer le dirigeant" /></${f}>
    <${f} label="Détails"><${U} value=${s.details} onInput=${l=>c("details",l.currentTarget.value)} /></${f}>
    <div class="grid c2">
      <${f} label="Assignée à"><${R} value=${s.assignee} placeholder="— Moi —" onChange=${l=>c("assignee",l.currentTarget.value)} options=${e.members.map(l=>({value:l.identifier,label:l.name}))} /></${f}>
      <${f} label="Échéance"><${z} type="datetime-local" value=${s.dueAt} onInput=${l=>c("dueAt",l.currentTarget.value)} /></${f}>
    </div>
    ${e.confidential?t`<div class="faint" style="font-size:12px">Dossier confidentiel : seuls les membres (${$.length}) peuvent recevoir une tâche.</div>`:null}
  </${I}>`}function Mr({inv:e,onClose:n,onDone:a}){let[s,i]=h({reason:"",hours:48,transactions:!0,freeze:!1,reference:e.number,docMode:"none"}),[r,u]=E(),c=($,l)=>i(o=>({...o,[$]:l}));return t`<${I} title="Demander un mandat au DOJ" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" icon="gavel" busy=${u} disabled=${ra(s)} onClick=${()=>r(()=>A("warrants.request",{targetType:e.target_type,targetId:e.target_id,investigationId:e.id,...s}),"Demande transmise aux magistrats.").then($=>$&&a())}>Transmettre</${p}>`}>
    <div class="alert info">Cible : <b>${e.target_label}</b> — dossier ${e.number}</div>
    <${f} label="Exposé des motifs" hint="20 caractères minimum."><${U} value=${s.reason} onInput=${$=>c("reason",$.currentTarget.value)} /></${f}>
    <${oa} value=${s} onChange=${$=>i($)} />
    <div class="grid c2">
      <${f} label="Durée (heures)"><${z} type="number" min="1" value=${s.hours} onInput=${$=>c("hours",$.currentTarget.value)} /></${f}>
      <div class="col"><${X} label="Accès aux transactions" checked=${s.transactions} onChange=${$=>c("transactions",$)} /><${X} label="Gel des avoirs" checked=${s.freeze} onChange=${$=>c("freeze",$)} /></div>
    </div>
  </${I}>`}function zr({inv:e,onClose:n,onDone:a}){let[s,i]=h({title:e.title,summary:e.summary||"",priority:e.priority,confidential:e.confidential,lead:e.lead_identifier}),[r,u]=E(),c=($,l)=>i(o=>({...o,[$]:l}));return t`<${I} title="Modifier le dossier" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" busy=${u} onClick=${()=>r(()=>A("mcca.investigations.update",{id:e.id,...s}),"Dossier mis à jour.").then($=>$&&a())}>Enregistrer</${p}>`}>
    <${f} label="Intitulé"><${z} value=${s.title} onInput=${$=>c("title",$.currentTarget.value)} /></${f}>
    <${f} label="Résumé"><${U} value=${s.summary} onInput=${$=>c("summary",$.currentTarget.value)} /></${f}>
    <div class="grid c2">
      <${f} label="Priorité"><${R} value=${s.priority} onChange=${$=>c("priority",$.currentTarget.value)} options=${[{value:"low",label:"Basse"},{value:"normal",label:"Normale"},{value:"high",label:"Haute"}]} /></${f}>
      <${f} label="Référent"><${at} value=${s.lead} onChange=${$=>c("lead",$||e.lead_identifier)} /></${f}>
    </div>
    <${X} label="Dossier confidentiel" checked=${s.confidential} onChange=${$=>c("confidential",$)} />
  </${I}>`}function Dr({inv:e,onChange:n}){let[a,s]=h(""),[i,r]=E(),u=(c,$)=>i(()=>A("mcca.investigations.members",{id:e.id,identifier:$,action:c}),c==="remove"?"Membre retiré.":"Membre ajouté.").then(l=>{l&&(s(""),n())});return t`<${b} title="Équipe d'enquête">
    <${P} rows=${e.members} columns=${[{key:"name",label:"Agent",render:c=>t`${c.name} ${c.identifier===e.lead_identifier?t`<${k} tone="gold">Référent</${k}>`:null}`},{key:"created_at",label:"Depuis",render:c=>O(c.created_at)},{key:"x",label:"",render:c=>e.canEdit&&c.identifier!==e.lead_identifier?t`<${p} size="sm" kind="ghost" icon="x" onClick=${()=>u("remove",c.identifier)} />`:null}]} />
    ${e.canEdit?t`<div class="row" style="margin-top:10px"><div class="grow"><${at} value=${a} onChange=${s} exclude=${e.members.map(c=>c.identifier)} placeholder="Ajouter un co-enquêteur…" /></div>
      <${p} busy=${r} disabled=${!a} icon="plus" onClick=${()=>u("add",a)}>Ajouter</${p}></div>`:null}
  </${b}>`}function Ir({inv:e,open:n}){let a=S(e.hasAnalyzer?"analyzer.snapshots.forInvestigation":null,{investigationId:e.id},[e.id]);return e.hasAnalyzer?t`<${b} title="Instantanés figés de l'analyseur" actions=${t`<${p} size="sm" icon="chart" onClick=${()=>n("mcca.analyzer",{investigationId:e.id})}>Ouvrir l'analyseur</${p}>`}>
    ${a.error?t`<div class="alert warn">${a.error}</div>`:t`<${w} state=${a}>${s=>t`<${P} rows=${s} empty="Aucun instantané." columns=${[{key:"title",label:"Instantané"},{key:"target_label",label:"Cible"},{key:"author_name",label:"Par"},{key:"created_at",label:"Date",render:i=>L(i.created_at)},{key:"hash",label:"Empreinte",render:i=>t`<code class="mono">${String(i.hash||"").slice(0,12)}</code>`}]} />`}</${w}>`}
  </${b}>`:t`<${b}><${B} text="Analyseur financier indisponible." /></${b}>`}var Tt=`.paper{position:relative}.paper .meta{display:flex;justify-content:space-between;font-size:12px;color:#33465F;margin-bottom:14px}
.paper .sign{margin-top:30px;border-top:1px solid #9AA5B4;padding-top:10px;font-size:12.5px}.paper .sign .who{font-weight:700}.paper .sign .code{font-family:var(--font-mono);font-size:11px;color:#52647D}
.paper .wm{position:absolute;top:40%;left:0;right:0;text-align:center;font-size:72px;color:rgba(239,68,68,.12);transform:rotate(-24deg);pointer-events:none;font-weight:700}
.paper blockquote{border-left:3px solid #C5A059;margin:8px 0;padding:4px 12px;color:#33465F;font-style:italic}
.rte-bar{display:flex;flex-wrap:wrap;gap:2px;padding:6px;border:1px solid var(--line-strong);border-bottom:0;border-radius:var(--radius) var(--radius) 0 0;background:var(--panel-2);position:sticky;top:0;z-index:2}
.rte-bar button{background:none;border:1px solid transparent;color:var(--text);height:28px;min-width:28px;padding:0 6px;border-radius:5px;cursor:pointer;font-weight:700;font-size:12.5px;display:inline-flex;align-items:center;justify-content:center}
.rte-bar button:hover{background:rgba(255,255,255,.08);border-color:var(--line)}.rte-bar .sep{width:1px;background:var(--line-strong);margin:3px 4px}
.rte{min-height:380px;border:1px solid var(--line-strong);border-radius:0 0 var(--radius) var(--radius);outline:none}
.rte.paper{max-width:none;border-radius:0 0 var(--radius) var(--radius);box-shadow:none;padding:26px 32px}.rte:focus{border-color:var(--gold)}`,bi=(e,n=null)=>{try{document.execCommand(e,!1,n)}catch{}};function wa({initial:e="",onChange:n,docKey:a}){let s=xe(null),[i,r]=h(!1),u=xe(null);H(()=>{s.current&&(s.current.innerHTML=e||"<p><br></p>")},[a]);let c=()=>n&&s.current&&n(s.current.innerHTML),$=()=>{let y=window.getSelection();y&&y.rangeCount&&(u.current=y.getRangeAt(0))},l=()=>{let y=window.getSelection();u.current&&y&&(y.removeAllRanges(),y.addRange(u.current))},o=(y,_)=>T=>{T.preventDefault(),s.current.focus(),bi(y,_),c()},v=y=>{s.current.focus(),l(),bi("insertHTML",y),c()},d=y=>{y.preventDefault();let _=3,T=3,C=j=>`<tr>${Array.from({length:T},()=>j).join("")}</tr>`;v(`<table><tbody>${C("<th>Titre</th>")}${Array.from({length:_-1},()=>C("<td>&nbsp;</td>")).join("")}</tbody></table><p><br></p>`)},m=y=>{y.preventDefault();let _=window.getSelection(),T=_&&_.anchorNode,C=T&&(T.nodeType===1?T:T.parentElement),j=C&&s.current.contains(C)?C.closest("tr"):null;if(!j)return;let M=document.createElement("tr");for(let q=0;q<j.children.length;q++){let J=document.createElement("td");J.innerHTML="&nbsp;",M.appendChild(J)}j.after(M),c()},g=(y,_,T)=>t`<button type="button" title=${y} onMouseDown=${_}>${T}</button>`;return t`<div>
    <style>${Tt}</style>
    <div class="rte-bar">
      ${g("Paragraphe",o("formatBlock","<p>"),"¶")}${g("Titre 1",o("formatBlock","<h2>"),"H1")}${g("Titre 2",o("formatBlock","<h3>"),"H2")}${g("Titre 3",o("formatBlock","<h4>"),"H3")}
      <span class="sep"></span>
      ${g("Gras",o("bold"),t`<b>G</b>`)}${g("Italique",o("italic"),t`<i>I</i>`)}${g("Souligné",o("underline"),t`<u>S</u>`)}${g("Barré",o("strikeThrough"),t`<s>B</s>`)}
      <span class="sep"></span>
      ${g("Liste à puces",o("insertUnorderedList"),"•")}${g("Liste numérotée",o("insertOrderedList"),"1.")}${g("Citation",o("formatBlock","<blockquote>"),"❝")}
      ${g("Tableau",d,t`<${ne} name="grid" size=${15} />`)}${g("Ajouter une ligne au tableau",m,"+▤")}${g("Ligne de séparation",o("insertHorizontalRule"),"—")}
      <span class="sep"></span>
      ${g("Aligner à gauche",o("justifyLeft"),"⇤")}${g("Centrer",o("justifyCenter"),"↔")}${g("Aligner à droite",o("justifyRight"),"⇥")}${g("Justifier",o("justifyFull"),"≡")}
      <span class="sep"></span>
      ${g("Insérer un article de loi",y=>{y.preventDefault(),$(),r(!0)},t`<${ne} name="scale" size=${15} />`)}
      ${g("Annuler",o("undo"),"↶")}${g("Rétablir",o("redo"),"↷")}${g("Effacer la mise en forme",o("removeFormat"),"⌫")}
    </div>
    <div ref=${s} class="rte paper" contentEditable="true" spellcheck="true" onInput=${c} onBlur=${()=>{$(),c()}} onKeyUp=${$} onMouseUp=${$}></div>
    ${i?t`<${Rr} onClose=${()=>r(!1)} onPick=${y=>{r(!1),v(`<blockquote>Art. ${fi(y.article)} — ${fi(y.text)}</blockquote><p><br></p>`)}} />`:null}
  </div>`}var fi=e=>String(e??"").replace(/[&<>"']/g,n=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[n]);function Rr({onClose:e,onPick:n}){let[a,s]=h(""),i=S("mcca.legal",{q:a},[a]);return t`<${I} title="Insérer un article de loi" onClose=${e}>
    <${Z} value=${a} onInput=${s} placeholder="Article, mot-clé…" />
    <${w} state=${i}>${r=>t`<div class="list" style="max-height:50vh;overflow:auto">${r.legal.map(u=>t`<div class="item" onClick=${()=>n(u)}><b class="gold">Art. ${u.article}</b> — ${u.text}</div>`)}</div>`}</${w}>
  </${I}>`}function gi({params:e={},open:n}){let[a,s]=h(e.id||null),[i,r]=h(null),[u,c]=h("mine"),[$,l]=h(""),[o,v]=h(!1),d=ee(),m=xe("");H(()=>{let _=JSON.stringify(e);m.current!==_&&(m.current=_,e.id&&s(e.id),(e.template||e.prefill)&&r({template:e.template||"libre",...e.prefill||{},job:e.job||e.prefill&&e.prefill.job||""}))},[JSON.stringify(e)]);let g={mine:{mine:!0},review:{toReview:!0},all:{},signed:{status:"signed"}}[u],y=S(a?null:"mcca.reports.list",{...g,q:$},[u,$,a]);return a?t`<${jr} id=${a} open=${n} onBack=${()=>s(null)} />`:t`<${D} title="Rédaction" sub="Rapports, procès-verbaux, courriers officiels — brouillon, relecture par un 2ᵉ agent, signature."
    actions=${t`<${Z} value=${$} onInput=${l} placeholder="Numéro, titre, entreprise…" />
      ${te(d.role,"mcca.manage")?t`<${p} icon="settings" onClick=${()=>v(!0)}>Modèles</${p}>`:null}
      <${p} kind="primary" icon="plus" onClick=${()=>r({template:"libre"})}>Nouveau document</${p}>`}>
    <${W} value=${u} onChange=${c} tabs=${[{id:"mine",label:"Mes documents"},{id:"review",label:"À relire"},{id:"signed",label:"Signés"},{id:"all",label:"Tous"}]} />
    <${b} flush><${w} state=${y}>${_=>t`<${P} rows=${_} onRow=${T=>s(T.id)} empty="Aucun document." maxHeight=${560} columns=${[{key:"number",label:"Numéro",render:T=>t`<span class="mono">${T.number}</span>`,width:"130px"},{key:"title",label:"Titre",render:T=>t`<div>${T.title}</div><div class="faint" style="font-size:11.5px">${[T.job_label,T.ref_label].filter(Boolean).join(" · ")}</div>`},{key:"status",label:"État",render:T=>t`<${V} status=${T.status} map=${Ut} />`},{key:"author_name",label:"Rédacteur"},{key:"updated_at",label:"Modifié",render:T=>ce(T.updated_at)}]} />`}</${w}></${b}>
    ${i?t`<${Er} initial=${i} onClose=${()=>r(null)} onCreated=${_=>{r(null),s(_.id)}} />`:null}
    ${o?t`<${Fr} onClose=${()=>v(!1)} />`:null}
  </${D}>`}function Er({initial:e,onClose:n,onCreated:a}){let s=S("mcca.reports.templates",{},[]),[i,r]=h({template:e.template||"libre",job:e.job||"",title:e.title||"",motif:"",montant:"",echeance:""}),[u,c]=h(null),[$,l]=E(),o=(d,m)=>r(g=>({...g,[d]:m})),v=()=>({template:i.template,job:i.job||void 0,title:i.title||void 0,html:e.html||void 0,refType:e.refType||void 0,refId:e.refId||void 0,extra:{motif:i.motif,montant:i.montant,echeance:i.echeance}});return t`<${I} wide title="Nouveau document" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
      <${p} icon="eye" busy=${l} onClick=${()=>$(async()=>c(await A("mcca.reports.preview",v())))}>Aperçu</${p}>
      <${p} kind="primary" icon="pen" busy=${l} onClick=${()=>$(()=>A("mcca.reports.create",v()),"Brouillon créé.").then(d=>d&&a(d))}>Créer le brouillon</${p}>`}>
    <${w} state=${s}>${d=>{let m={};for(let g of d.templates)(m[g.category]=m[g.category]||[]).push(g);return t`<div class="grid c2">
        <${f} label="Modèle"><select class="select" value=${i.template} onChange=${g=>o("template",g.currentTarget.value)}>
          ${Object.entries(m).map(([g,y])=>t`<optgroup label=${d.categories[g]||g}>${y.map(_=>t`<option value=${_.key}>${_.label}${_.custom?" ★":""}</option>`)}</optgroup>`)}
        </select></${f}>
        <${f} label="Entreprise concernée" hint="Remplit {{entreprise}}, {{dirigeant}}, chiffres de la semaine…"><${ke} value=${i.job} onChange=${g=>o("job",g)} placeholder="— Aucune —" /></${f}>
        <${f} label="Titre (facultatif)"><${z} value=${i.title} onInput=${g=>o("title",g.currentTarget.value)} placeholder="Titre du modèle par défaut" /></${f}>
        <${f} label="Motif / objet"><${z} value=${i.motif} onInput=${g=>o("motif",g.currentTarget.value)} /></${f}>
        <${f} label="Montant ($)"><${z} inputmode="numeric" value=${i.montant} onInput=${g=>o("montant",g.currentTarget.value)} /></${f}>
        <${f} label="Échéance"><${z} type="date" value=${i.echeance} onInput=${g=>o("echeance",g.currentTarget.value)} /></${f}>
      </div>
      ${e.refType?t`<div class="alert info">Rattaché à : <b>${e.refType}</b>${e.html?" — contenu pré-rempli fourni.":""}</div>`:null}
      <details><summary class="muted" style="cursor:pointer">Variables disponibles</summary><div class="row wrap" style="gap:5px;margin-top:8px">${d.variables.map(g=>t`<span title=${g.label}><code class="mono gold">{{${g.key}}}</code></span>`)}</div></details>
      ${u?t`<style>${Tt}</style><div class="paper"><h1 style="font-size:19px">${u.title}</h1><div dangerouslySetInnerHTML=${{__html:u.html}}></div></div>`:null}`}}</${w}>
  </${I}>`}function jr({id:e,onBack:n,open:a}){let s=S("mcca.reports.get",{id:e},[e]),[i,r]=h("edit"),[u,c]=h(null),[$,l]=h(null),[o,v]=E(),d=ee(),m=s.data;if(H(()=>{m&&(c({title:m.title,html:m.html}),r(m.canEdit?"edit":"paper"))},[m&&m.id,m&&m.version,m&&m.status]),!m)return t`<${D} title="Document"><${w} state=${s}>${()=>null}</${w}></${D}>`;let g=u&&(u.title!==m.title||u.html!==m.html),y=async(j,M={},q)=>{let J=await o(()=>A(j,{id:m.id,...M}),q);return J&&s.reload(),J},_=()=>y("mcca.reports.save",{title:u.title,html:u.html},"Brouillon enregistré."),T=async j=>{g&&!await _()||j()},C=async()=>{let j=await o(()=>A("mcca.reports.pdf",{id:m.id}));j&&(j.pdf?li(j.pdf,j.filename,j.mime):l({kind:"print",html:j.html}))};return t`<${D} title=${t`<span class="mono gold" style="font-size:15px">${m.number}</span> ${m.title}`}
    sub=${t`<span class="row wrap" style="gap:6px"><${V} status=${m.status} map=${Ut} />
      <span>v${m.version} · ${m.author_name}</span>${m.reviewer_name?t`<span>· relecture : ${m.reviewer_name}</span>`:null}
      ${m.job_label?t`<${k} tone="info">${m.job_label}</${k}>`:null}${m.ref_label?t`<${k}>${m.ref_label}</${k}>`:null}
      ${m.public?null:t`<${k} tone="warn">Interne</${k}>`}${m.sent_at?t`<${k} tone="ok">Envoyé ${ce(m.sent_at)}</${k}>`:null}</span>`}
    actions=${t`<${p} kind="ghost" icon="back" onClick=${n}>Liste</${p}>
      ${m.canEdit?t`<${p} kind=${g?"primary":""} icon="check" busy=${v} disabled=${!g} onClick=${_}>Enregistrer</${p}>`:null}
      ${m.canRequestReview?t`<${p} icon="send" onClick=${()=>T(()=>l({kind:"review"}))}>Soumettre à relecture</${p}>`:null}
      ${m.canReview?t`<${p} kind="primary" icon="check" onClick=${()=>l({kind:"decide"})}>Relire</${p}>`:null}
      ${m.canSign?t`<${p} kind="primary" icon="seal" busy=${v} onClick=${()=>T(async()=>{await F("Signer le document ?","La signature enregistre votre nom, votre grade et l'horodatage, puis verrouille définitivement le document.",{okLabel:"Signer"})&&y("mcca.reports.sign",{},"Document signé.")})}>Signer</${p}>`:null}
      <${p} icon=${d.device==="web"?"download":"print"} busy=${v} onClick=${()=>T(C)}>${d.device==="web"?"PDF":"Imprimer"}</${p}>
      ${m.canSend?t`<${p} icon="mail" onClick=${()=>l({kind:"send"})}>Envoyer</${p}>`:null}
      ${m.status==="signed"&&m.public&&m.ref_type!=="investigation"?t`<${Ae} kind="document" refId=${m.id} />`:null}
      <${p} icon="link" onClick=${()=>l({kind:"attach"})}>Rattacher</${p}>
      <${p} icon="clock" onClick=${()=>l({kind:"versions"})}>Versions</${p}>
      ${m.canDelete?t`<${p} kind="danger" icon="trash" onClick=${async()=>{await F("Supprimer ce document ?","",{danger:!0,okLabel:"Supprimer"})&&await o(()=>A("mcca.reports.delete",{id:m.id}),"Document supprimé.")&&n()}} />`:null}`}>
    ${m.review_note?t`<div class=${m.status==="draft"?"alert warn":"alert info"}><b>Relecture${m.reviewer_name?" — "+m.reviewer_name:""} :</b> ${m.review_note}</div>`:null}
    ${m.status==="signed"?t`<div class="alert ok">Signé par <b>${m.signed_name}</b>${m.signed_grade?", "+m.signed_grade:""} le ${L(m.signed_at)} — document verrouillé. Code d'intégrité <code class="mono">${m.integrity}</code>.</div>`:null}
    ${m.status==="review"&&!m.canReview?t`<div class="alert info">En attente de relecture par ${m.reviewer_name||"un autre agent"}.</div>`:null}
    ${m.canEdit?t`<${W} value=${i} onChange=${r} tabs=${[{id:"edit",label:"Rédaction"},{id:"paper",label:"Aperçu officiel"}]} />`:null}
    ${i==="edit"&&m.canEdit&&u?t`<div class="col">
        <${f} label="Titre"><${z} value=${u.title} onInput=${j=>c({...u,title:j.currentTarget.value})} /></${f}>
        <${wa} docKey=${`${m.id}:${m.version}`} initial=${m.html} onChange=${j=>c(M=>({...M,html:j}))} />
      </div>`:t`<div style="background:var(--bg-2);padding:16px;border-radius:8px"><style>${Tt}</style><${ha} markup=${m.paper} /></div>`}
    ${$&&$.kind==="print"?t`<${ri} html=${$.html} onClose=${()=>l(null)} />`:null}
    ${$&&$.kind==="review"?t`<${Nr} doc=${m} onClose=${()=>l(null)} onDone=${()=>{l(null),s.reload()}} />`:null}
    ${$&&$.kind==="decide"?t`<${Lr} doc=${m} onClose=${()=>l(null)} onDone=${()=>{l(null),s.reload()}} />`:null}
    ${$&&$.kind==="send"?t`<${Pr} doc=${m} onClose=${()=>l(null)} onDone=${()=>{l(null),s.reload()}} />`:null}
    ${$&&$.kind==="attach"?t`<${qr} doc=${m} open=${a} onClose=${()=>l(null)} onDone=${()=>{l(null),s.reload()}} />`:null}
    ${$&&$.kind==="versions"?t`<${Br} doc=${m} onClose=${()=>l(null)} onRestored=${()=>{l(null),s.reload()}} />`:null}
  </${D}>`}function Nr({doc:e,onClose:n,onDone:a}){let[s,i]=h(""),[r,u]=E();return t`<${I} title="Soumettre à relecture" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" busy=${u} onClick=${()=>r(()=>A("mcca.reports.requestReview",{id:e.id,reviewer:s||void 0}),"Document soumis à relecture.").then(c=>c&&a())}>Soumettre</${p}>`}>
    <div class="muted">Un 2ᵉ agent doit relire et approuver le document avant sa signature. Sans relecteur désigné, n'importe quel agent habilité peut le relire.</div>
    <${f} label="Relecteur (facultatif)"><${at} value=${s} onChange=${i} exclude=${[e.author_identifier]} placeholder="— Tout agent habilité —" /></${f}>
  </${I}>`}function Lr({doc:e,onClose:n,onDone:a}){let[s,i]=h(""),[r,u]=E(),c=$=>r(()=>A("mcca.reports.review",{id:e.id,decision:$,note:s}),$==="approve"?"Document approuvé.":"Document renvoyé au rédacteur.").then(l=>l&&a());return t`<${I} wide title=${`Relecture — ${e.number}`} onClose=${n} footer=${t`<${p} onClick=${n}>Fermer</${p}>
    <${p} kind="danger" busy=${u} disabled=${s.trim().length<3} onClick=${()=>c("reject")}>Renvoyer en brouillon</${p}>
    <${p} kind="primary" busy=${u} onClick=${()=>c("approve")}>Approuver</${p}>`}>
    <div style="max-height:46vh;overflow:auto;background:var(--bg-2);padding:12px;border-radius:8px"><style>${Tt}</style><${ha} markup=${e.paper} /></div>
    <${f} label="Remarques" hint="Obligatoires pour un renvoi."><${U} value=${s} onInput=${$=>i($.currentTarget.value)} /></${f}>
  </${I}>`}function Pr({doc:e,onClose:n,onDone:a}){let[s,i]=h(e.job||""),[r,u]=E();return t`<${I} title="Envoyer à une entreprise" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" icon="send" busy=${u} disabled=${!s} onClick=${()=>r(()=>A("mcca.reports.send",{id:e.id,job:s}),"Document envoyé à l'entreprise.").then(c=>c&&a())}>Envoyer</${p}>`}>
    <div class="muted">Le document signé est déposé dans l'Espace entreprise (documents reçus) et la direction est notifiée.</div>
    <${f} label="Entreprise destinataire"><${ke} value=${s} onChange=${i} /></${f}>
  </${I}>`}function qr({doc:e,onClose:n,onDone:a}){let[s,i]=h("investigation"),[r,u]=h(""),c=S(s==="investigation"?"mcca.investigations.options":null,{},[s]),[$,l]=E();return t`<${I} title="Rattacher le document" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" busy=${l} disabled=${!r} onClick=${()=>$(()=>A("mcca.reports.attach",{id:e.id,refType:s,refId:r}),"Document rattaché.").then(o=>o&&a())}>Rattacher</${p}>`}>
    <${f} label="Rattacher à"><${R} value=${s} onChange=${o=>{i(o.currentTarget.value),u("")}} options=${[{value:"investigation",label:"Un dossier d'enquête"},{value:"case",label:"Un dossier citoyen (identifiant)"}]} /></${f}>
    ${s==="investigation"?t`<${f} label="Enquête" hint="Un document rattaché à une enquête devient interne (jamais transmis ni projeté)."><${R} value=${r} placeholder="Choisir…" onChange=${o=>u(o.currentTarget.value)}
          options=${(c.data||[]).map(o=>({value:o.id,label:`${o.number} — ${o.title}`}))} /></${f}>`:t`<${f} label="Identifiant du dossier citoyen"><${z} value=${r} onInput=${o=>u(o.currentTarget.value.trim())} /></${f}>`}
  </${I}>`}function Br({doc:e,onClose:n,onRestored:a}){let[s,i]=h(null),r=S(s?"mcca.reports.version":null,{id:e.id,version:s},[s]),[u,c]=E();return t`<${I} wide title=${`Versions — ${e.number}`} onClose=${n}>
    <div class="split" style="grid-template-columns:minmax(220px,280px) 1fr">
      <div class="list card flush">${e.versions.map($=>t`<div class=${"item"+(s===$.version?" on":"")} onClick=${()=>i($.version)}>
        <b>v${$.version}</b> <span class="muted">${$.note}</span><div class="faint" style="font-size:11.5px">${$.author_name} · ${L($.created_at)}</div></div>`)}</div>
      <div>${s?t`<${w} state=${r}>${$=>t`<div class="col">
        ${e.canEdit&&$.version!==e.version?t`<div class="row end"><${p} busy=${c} icon="refresh" onClick=${()=>u(()=>A("mcca.reports.restore",{id:e.id,version:$.version}),"Version restaurée.").then(l=>l&&a())}>Restaurer cette version</${p}></div>`:null}
        <style>${Tt}</style><div class="paper" style="max-height:52vh;overflow:auto"><h1 style="font-size:18px">${$.title}</h1><div dangerouslySetInnerHTML=${{__html:$.html}}></div></div></div>`}</${w}>`:t`<${B} text="Choisissez une version." />`}</div>
    </div>
  </${I}>`}function Fr({onClose:e}){let n=S("mcca.reports.templates",{},[]),[a,s]=h(null),[i,r]=E();return a?t`<${I} wide title=${a.isNew?"Nouveau modèle":`Modèle — ${a.label}`} onClose=${()=>s(null)} footer=${t`
      ${!a.isNew&&a.custom?t`<${p} kind="danger" busy=${r} onClick=${()=>i(()=>A("mcca.reports.templates.reset",{key:a.key}),"Modèle remis par défaut.").then(()=>{s(null),n.reload()})}>Remettre par défaut</${p}>`:null}
      <${p} onClick=${()=>s(null)}>Annuler</${p}>
      <${p} kind="primary" busy=${r} onClick=${()=>i(()=>A("mcca.reports.templates.save",a),"Modèle enregistré.").then(u=>{u&&(s(null),n.reload())})}>Enregistrer</${p}>`}>
      <div class="grid c3">
        <${f} label="Clé"><${z} value=${a.key} disabled=${!a.isNew} onInput=${u=>s({...a,key:u.currentTarget.value})} /></${f}>
        <${f} label="Nom"><${z} value=${a.label} onInput=${u=>s({...a,label:u.currentTarget.value})} /></${f}>
        <${f} label="Catégorie"><${R} value=${a.category} onChange=${u=>s({...a,category:u.currentTarget.value})} options=${Object.entries(n.data.categories).map(([u,c])=>({value:u,label:c}))} /></${f}>
      </div>
      <${f} label="Titre par défaut (variables acceptées)"><${z} value=${a.title} onInput=${u=>s({...a,title:u.currentTarget.value})} /></${f}>
      <${X} label="Modèle actif" checked=${a.active!==!1} onChange=${u=>s({...a,active:u})} />
      <${wa} docKey=${a.key+(a.isNew?":new":"")} initial=${a.body} onChange=${u=>s(c=>({...c,body:u}))} />
      <div class="faint" style="font-size:12px">Variables : ${n.data.variables.map(u=>`{{${u.key}}}`).join(" ")}</div>
    </${I}>`:t`<${I} wide title="Modèles de documents" onClose=${e} footer=${t`<${p} kind="primary" icon="plus" onClick=${()=>s({isNew:!0,key:"",label:"",category:"courrier",title:"",body:"<p></p>",active:!0})}>Nouveau modèle</${p}>`}>
    <${w} state=${n}>${u=>t`<${P} rows=${u.templates} rowKey="key" onRow=${c=>s({...c,active:!0})} columns=${[{key:"label",label:"Modèle",render:c=>t`${c.label} ${c.custom?t`<${k} tone="gold">personnalisé</${k}>`:null}`},{key:"category",label:"Catégorie",render:c=>u.categories[c.category]||c.category},{key:"public",label:"Diffusion",render:c=>c.public?t`<${k} tone="info">Transmissible</${k}>`:t`<${k}>Interne</${k}>`}]} />`}</${w}>
  </${I}>`}function Or({ref:e,onClose:n,onSaved:a}){let[s,i]=h({kind:"fin",job:"",ctrlType:e.ctrlTypes[0]||"",result:e.results[0]||"",notes:"",checks:{},manquements:[],conflict:!1,activite:"",lieu:"",constats:"",observations:"",suite:1,nextDays:0}),[r,u]=E(),c=o=>v=>i({...s,[o]:v&&v.currentTarget?v.currentTarget.type==="checkbox"?v.currentTarget.checked:v.currentTarget.value:v}),$=()=>r(()=>A("mcca.controls.save",s),"Contrôle enregistré.").then(o=>o&&a(o)),l=o=>i({...s,manquements:s.manquements.includes(o)?s.manquements.filter(v=>v!==o):[...s.manquements,o]});return t`<${I} wide title="Nouveau contrôle" onClose=${n} footer=${t`<${p} kind="primary" busy=${u} disabled=${!s.job} onClick=${$}>Enregistrer le PV</${p}>`}>
    <div class="grid c3">
      <${f} label="Type"><${R} value=${s.kind} onChange=${c("kind")} options=${[{value:"fin",label:"Financier"},{value:"hyg",label:"Hygiène et sécurité"}]} /></${f}>
      <${f} label="Entreprise"><${ke} value=${s.job} onChange=${c("job")} required /></${f}>
      <${f} label="Résultat"><${R} value=${s.result} onChange=${c("result")} options=${e.results} /></${f}>
    </div>
    ${s.kind==="fin"?t`
      <${f} label="Nature du contrôle"><${R} value=${s.ctrlType} onChange=${c("ctrlType")} options=${e.ctrlTypes} /></${f}>
      <${b} title="Points de contrôle">${e.checks.map(o=>t`<div class="row between" style="margin-bottom:6px"><span>${o.label}</span>
        <${R} value=${s.checks[o.id]||"na"} onChange=${v=>i({...s,checks:{...s.checks,[o.id]:v.currentTarget.value}})} options=${[{value:"ok",label:"Conforme"},{value:"ko",label:"Non conforme"},{value:"na",label:"N/A"}]} /></div>`)}</${b}>
      <${b} title="Manquements constatés">${e.manquements.map(o=>t`<${X} label=${`${o.article} — ${o.label}`} checked=${s.manquements.includes(o.article)} onChange=${()=>l(o.article)} />`)}</${b}>
    `:t`
      <${X} label="J'atteste l'absence de conflit d'intérêts" checked=${s.conflict} onChange=${o=>i({...s,conflict:o})} />
      <div class="grid c2">
        <${f} label="Activité"><${R} value=${s.activite} placeholder="—" onChange=${c("activite")} options=${e.hygiene.activities||[]} /></${f}>
        <${f} label="Lieu"><${z} value=${s.lieu} onInput=${c("lieu")} /></${f}>
      </div>
      <${f} label="Constats"><${U} value=${s.constats} onInput=${c("constats")} /></${f}>
      <${f} label="Suite donnée"><${R} value=${s.suite} onChange=${o=>i({...s,suite:Number(o.currentTarget.value)})} options=${(e.hygiene.suites||[]).map((o,v)=>({value:v+1,label:typeof o=="string"?o:o.label}))} /></${f}>
      <${f} label="Observations"><${U} value=${s.observations} onInput=${c("observations")} /></${f}>
    `}
    <div class="grid c2">
      <${f} label="Notes"><${U} value=${s.notes} onInput=${c("notes")} /></${f}>
      <${f} label="Contre-visite dans (jours, 0 = aucune)"><${z} type="number" min="0" max="90" value=${s.nextDays} onInput=${c("nextDays")} /></${f}>
    </div>
  </${I}>`}function Vr({open:e}){let n=S("mcca.controls.ref",{},[]),a=S("mcca.controls.list",{},[]),[s,i]=h(!1),[r,u]=h(null),c=ee();return t`<${b} title="Contrôles" actions=${te(c.role,"mcca.controls")&&n.data?t`<${p} icon="plus" onClick=${()=>i(!0)}>Nouveau contrôle</${p}>`:null}>
    <${w} state=${a}>${$=>t`<${P} onRow=${l=>u(l.id)} columns=${[{key:"number",label:"N°"},{key:"job_label",label:"Entreprise"},{key:"ctrl_type",label:"Type"},{key:"result",label:"Résultat",render:l=>t`<${k} tone=${Ht[l.result]||""}>${l.result}</${k}>`},{key:"agent_name",label:"Agent"},{key:"at",label:"Date",render:l=>L(l.at||l.created_at)}]} rows=${$} empty="Aucun contrôle." />`}</${w}>
    ${s?t`<${Or} ref=${n.data} onClose=${()=>i(!1)} onSaved=${()=>{i(!1),a.reload()}} />`:null}
    ${r?t`<${Ur} id=${r} onClose=${()=>u(null)} open=${e} />`:null}
  </${b}>`}function Ur({id:e,onClose:n,open:a}){let s=S("mcca.controls.get",{id:e},[e]);return t`<${I} wide title="Procès-verbal de contrôle" onClose=${n}>
    <${w} state=${s}>${i=>t`<div>
      <${Y} items=${[["N°",i.number],["Entreprise",i.job_label],["Type",i.ctrl_type],["Résultat",i.result],["Agent",i.agent_name],["Date",L(i.at||i.created_at)]]} />
      ${i.data&&i.data.manquements&&i.data.manquements.length?t`<p><b>Manquements :</b> ${i.data.manquements.join(", ")}</p>`:null}
      ${i.data&&i.data.notes?t`<p style="white-space:pre-wrap">${i.data.notes}</p>`:null}
      ${i.data&&i.data.constats?t`<p style="white-space:pre-wrap"><b>Constats :</b> ${i.data.constats}</p>`:null}
      <div class="row"><${p} onClick=${()=>a&&a("mcca.reports",{template:"controle",prefill:{controlId:i.id,job:i.job}})}>Rédiger un rapport</${p}></div>
    </div>`}</${w}>
  </${I}>`}function Hr(){let e=S("mcca.notices.list",{},[]),[n,a]=h(null),[s,i]=E(),r=ee(),u=async(l,o)=>{let v=await F(o==="done"?"Mise en demeure respectée ?":"Mise en demeure non respectée ?","",{input:"Commentaire (optionnel)"});v===!1||v===null||s(()=>A("mcca.notices.close",{id:l.id,state:o,note:typeof v=="string"?v:""}),"Mise à jour.").then(e.reload)},c=()=>s(()=>A("mcca.notices.create",n),"Mise en demeure émise.").then(l=>{l&&(a(null),e.reload())}),$=te(r.role,"mcca.controls");return t`<${b} title="Mises en demeure" actions=${$?t`<${p} icon="plus" onClick=${()=>a({job:"",motif:"",days:""})}>Nouvelle</${p}>`:null}>
    <${w} state=${e}>${l=>t`<${P} columns=${[{key:"number",label:"N°"},{key:"job_label",label:"Entreprise"},{key:"motif",label:"Motif"},{key:"due_at",label:"Échéance",render:o=>t`${O(o.due_at)} ${o.overdue?t`<${k} tone="bad">Dépassée</${k}>`:null}`},{key:"state",label:"État",render:o=>t`<${V} status=${o.state} map=${fa} />`},{key:"x",label:"",render:o=>o.state==="open"&&$?t`<div class="row"><${p} size="sm" onClick=${()=>u(o,"done")}>Respectée</${p}><${p} size="sm" kind="danger" onClick=${()=>u(o,"failed")}>Non respectée</${p}></div>`:null}]} rows=${l} empty="Aucune mise en demeure." />`}</${w}>
    ${n?t`<${I} title="Mise en demeure" onClose=${()=>a(null)} footer=${t`<${p} kind="primary" busy=${i} disabled=${!n.job||!n.motif} onClick=${c}>Émettre</${p}>`}>
      <${f} label="Entreprise"><${ke} value=${n.job} onChange=${l=>a({...n,job:l})} /></${f}>
      <${f} label="Motif"><${U} value=${n.motif} onInput=${l=>a({...n,motif:l.currentTarget.value})} /></${f}>
      <${f} label="Délai (jours)" hint="Vide = délai par défaut"><${z} type="number" min="1" max="30" value=${n.days} onInput=${l=>a({...n,days:l.currentTarget.value})} /></${f}>
    </${I}>`:null}
  </${b}>`}function Gr(){let[e,n]=h("all"),a=S("mcca.sanctions.list",{status:e},[e]),[s,i]=h(null),[r,u]=E(),c=ee(),$=te(c.role,"mcca.taxWaive"),l=async(d,m)=>{let g=await F(m==="validate"?`Valider l'amende ${d.number} (${x(d.amount)}) ?`:`Annuler l'amende ${d.number} ?`,"",{danger:m==="cancel",input:"Commentaire (optionnel)"});g===!1||g===null||r(()=>A("mcca.sanctions.decide",{id:d.id,action:m,note:typeof g=="string"?g:""}),"Décision enregistrée.").then(a.reload)},o=async d=>{await F(`Marquer ${d.number} comme payée hors système ?`)&&r(()=>A("mcca.sanctions.markPaid",{id:d.id}),"Amende soldée.").then(a.reload)},v=()=>r(()=>A("mcca.sanctions.create",s),"Amende proposée.").then(d=>{d&&(i(null),a.reload())});return t`<${b} title="Amendes" actions=${t`<${R} value=${e} onChange=${d=>n(d.currentTarget.value)} options=${[{value:"all",label:"Toutes"},...Object.entries(zn).map(([d,[m]])=>({value:d,label:m}))]} />
      ${te(c.role,"mcca.controls")?t`<${p} icon="plus" onClick=${()=>i({job:"",motif:"",amount:""})}>Proposer</${p}>`:null}`}>
    <${w} state=${a}>${d=>t`<${P} columns=${[{key:"number",label:"N°"},{key:"job_label",label:"Entreprise"},{key:"motif",label:"Motif"},{key:"amount",label:"Montant",num:!0,render:m=>x(m.amount)},{key:"status",label:"Statut",render:m=>t`<${V} status=${m.status} map=${zn} /> ${m.late?t`<${k} tone="bad">Retard</${k}>`:null}`},{key:"x",label:"",render:m=>$?t`<div class="row">
        ${m.status==="proposed"?t`<${p} size="sm" kind="primary" onClick=${()=>l(m,"validate")}>Valider</${p}>`:null}
        ${m.status==="validated"?t`<${p} size="sm" onClick=${()=>o(m)}>Payée</${p}>`:null}
        ${["proposed","validated"].includes(m.status)?t`<${p} size="sm" kind="ghost" onClick=${()=>l(m,"cancel")}>Annuler</${p}>`:null}</div>`:null}]} rows=${d} empty="Aucune amende." />`}</${w}>
    ${s?t`<${I} title="Proposer une amende" onClose=${()=>i(null)} footer=${t`<${p} kind="primary" busy=${u} disabled=${!s.job||!s.motif||!s.amount} onClick=${v}>Proposer</${p}>`}>
      <p class="muted">L'amende devra être validée par un responsable avant d'être exigible.</p>
      <${f} label="Entreprise"><${ke} value=${s.job} onChange=${d=>i({...s,job:d})} /></${f}>
      <${f} label="Montant ($)"><${z} type="number" min="1" value=${s.amount} onInput=${d=>i({...s,amount:d.currentTarget.value})} /></${f}>
      <${f} label="Motif"><${U} value=${s.motif} onInput=${d=>i({...s,motif:d.currentTarget.value})} /></${f}>
    </${I}>`:null}
  </${b}>`}function Jr(){let e=S("mcca.licences.list",{},[]),[n,a]=h(null),[s,i]=E(),r=ee(),u=te(r.role,"mcca.controls"),c=async(l,o)=>{let v=await F({suspend:"Suspendre la licence ?",withdraw:"Retirer la licence ?",restore:"Rétablir la licence ?"}[o],"",{danger:o!=="restore",input:"Motif"});v===!1||v===null||s(()=>A("mcca.licences.state",{id:l.id,action:o,reason:typeof v=="string"?v:""}),"Licence mise à jour.").then(e.reload)},$=()=>s(()=>A("mcca.licences.create",n),"Licence délivrée.").then(l=>{l&&(a(null),e.reload())});return t`<${b} title="Licences de compétition" actions=${u?t`<${p} icon="plus" onClick=${()=>a({job:"",holder:"",event:""})}>Délivrer</${p}>`:null}>
    <${w} state=${e}>${l=>t`<${P} columns=${[{key:"number",label:"N°"},{key:"job_label",label:"Entreprise"},{key:"holder",label:"Titulaire"},{key:"event",label:"Compétition"},{key:"ends_at",label:"Fin",render:o=>O(o.ends_at)},{key:"state",label:"État",render:o=>t`<${V} status=${o.state} map=${ga} />`},{key:"sheets",label:"Feuilles",num:!0,render:o=>(o.sheets||[]).length},{key:"x",label:"",render:o=>u?t`<div class="row">
        ${o.state==="active"?t`<${p} size="sm" onClick=${()=>c(o,"suspend")}>Suspendre</${p}><${p} size="sm" kind="danger" onClick=${()=>c(o,"withdraw")}>Retirer</${p}>`:null}
        ${o.state==="suspended"?t`<${p} size="sm" onClick=${()=>c(o,"restore")}>Rétablir</${p}>`:null}</div>`:null}]} rows=${l} empty="Aucune licence." />`}</${w}>
    ${n?t`<${I} title="Délivrer une licence" onClose=${()=>a(null)} footer=${t`<${p} kind="primary" busy=${i} onClick=${$}>Délivrer</${p}>`}>
      <${f} label="Entreprise"><${ke} value=${n.job} onChange=${l=>a({...n,job:l})} /></${f}>
      <${f} label="Titulaire"><${z} value=${n.holder} onInput=${l=>a({...n,holder:l.currentTarget.value})} /></${f}>
      <${f} label="Nature de la compétition"><${z} value=${n.event} onInput=${l=>a({...n,event:l.currentTarget.value})} /></${f}>
    </${I}>`:null}
  </${b}>`}var Wr=[{id:"controls",label:"Contrôles / PV"},{id:"notices",label:"Mises en demeure"},{id:"sanctions",label:"Amendes"},{id:"licences",label:"Licences"}];function Wt(e){return function({params:a={},open:s}){let[i,r]=h(a.tab||e);return t`<${D} title="Contrôles et sanctions" sub="La saisie de fonds se fait uniquement en jeu (Séquestres)">
      <${W} tabs=${Wr} value=${i} onChange=${r} />
      <div style="height:10px"></div>
      ${i==="controls"?t`<${Vr} open=${s} />`:i==="notices"?t`<${Hr} />`:i==="sanctions"?t`<${Gr} />`:t`<${Jr} />`}
    </${D}>`}}function yi(){let e=S("business.compliance",{},[]),[n,a]=E(),s=async i=>{await F(`Payer l'amende ${i.number} (${x(i.amount)}) depuis le compte de l'entreprise ?`)&&n(()=>A("business.compliance.pay",{id:i.id}),"Paiement lancé.").then(e.reload)};return t`<${w} state=${e}>${i=>t`<${D} title="Conformité" sub=${i.label}>
    <div class="grid c3">
      <${N} label="Reste à payer" value=${x(i.toPay)} tone=${i.toPay?"warn":"ok"} />
      <${N} label="Mises en demeure en cours" value=${i.notices.filter(r=>r.state==="open").length} />
      <${N} label="Contrôles reçus" value=${i.controls.length} />
    </div>
    <${b} title="Amendes"><${P} columns=${[{key:"number",label:"N°"},{key:"motif",label:"Motif"},{key:"amount",label:"Montant",num:!0,render:r=>x(r.amount)},{key:"due_at",label:"Échéance",render:r=>O(r.due_at)},{key:"status",label:"Statut",render:r=>t`<${V} status=${r.status} map=${zn} /> ${r.late?t`<${k} tone="bad">Retard</${k}>`:null}`},{key:"x",label:"",render:r=>r.status==="validated"?t`<${p} size="sm" kind="primary" busy=${a} onClick=${()=>s(r)}>Payer</${p}>`:null}]} rows=${i.sanctions} empty="Aucune amende." /></${b}>
    <${b} title="Mises en demeure"><${P} columns=${[{key:"number",label:"N°"},{key:"motif",label:"Motif"},{key:"due_at",label:"Échéance",render:r=>O(r.due_at)},{key:"state",label:"État",render:r=>t`<${V} status=${r.state} map=${fa} />`}]} rows=${i.notices} empty="Aucune mise en demeure." /></${b}>
    <${b} title="Contrôles"><${P} columns=${[{key:"number",label:"N°"},{key:"ctrl_type",label:"Type"},{key:"result",label:"Résultat",render:r=>t`<${k} tone=${Ht[r.result]||""}>${r.result}</${k}>`},{key:"at",label:"Date",render:r=>O(r.at)}]} rows=${i.controls} empty="Aucun contrôle." /></${b}>
    ${i.licences.length?t`<${b} title="Licences"><${P} columns=${[{key:"number",label:"N°"},{key:"holder",label:"Titulaire"},{key:"event",label:"Compétition"},{key:"state",label:"État",render:r=>t`<${V} status=${r.state} map=${ga} />`},{key:"ends_at",label:"Fin",render:r=>O(r.ends_at)}]} rows=${i.licences} /></${b}>`:null}
    ${i.documents.length?t`<${b} title="Documents officiels reçus"><${P} columns=${[{key:"number",label:"N°"},{key:"title",label:"Titre"},{key:"sent_at",label:"Reçu le",render:r=>O(r.sent_at)},{key:"signed_name",label:"Signé par"}]} rows=${i.documents} /></${b}>`:null}
  </${D}>`}</${w}>`}var st=["pc","web"],Kt=["pc","tablet","web"];G({id:"mcca.home",title:"Ma journée",icon:"home",group:"mcca",need:"mcca",devices:st,component:ui,order:1,size:[1e3,680]});G({id:"mcca.agenda",title:"Agenda",icon:"calendar",group:"mcca",need:"mcca",devices:Kt,component:di,order:5,size:[1e3,640]});G({id:"mcca.reports",title:"Rédaction",icon:"file",group:"mcca",need:"mcca.reports",devices:st,component:gi,order:10,size:[1120,720]});G({id:"mcca.investigations",title:"Enquêtes",icon:"search",group:"mcca",need:"mcca.investigations",devices:st,component:vi,order:12,size:[1120,720]});G({id:"mcca.notes",title:"Notes",icon:"note",group:"mcca",need:"mcca.notes",devices:Kt,component:mi,order:14,size:[900,640]});G({id:"mcca.controls",title:"Contrôles et sanctions",icon:"shield",group:"mcca",need:"mcca.view",devices:st,component:Wt("controls"),order:16,size:[1120,700]});G({id:"mcca.notices",title:"Mises en demeure",icon:"alert",group:"mcca",need:"mcca.view",devices:st,component:Wt("notices"),order:17,hidden:!0,size:[1120,700]});G({id:"mcca.sanctions",title:"Amendes",icon:"alert",group:"mcca",need:"mcca.view",devices:st,component:Wt("sanctions"),order:18,hidden:!0,size:[1120,700]});G({id:"mcca.licences",title:"Licences",icon:"file",group:"mcca",need:"mcca.view",devices:st,component:Wt("licences"),order:19,hidden:!0,size:[1120,700]});G({id:"mcca.budget",title:"Budget",icon:"chart",group:"gov",need:["mcca.budget","governor"],devices:st,component:pi,order:30,size:[1100,700]});G({id:"mcca.legal",title:"Référence légale",icon:"book",group:"mcca",need:"mcca",devices:Kt,component:ka,order:40,size:[900,680]});G({id:"citizen.laws",title:"Lois et règlements",icon:"book",group:"citizen",need:"any",devices:Kt,component:$i,order:40});G({id:"business.compliance",title:"Conformité",icon:"shield",group:"business",need:"boss",devices:Kt,component:yi,order:30});var hi=`
.dui { position: fixed; inset: 0; overflow: hidden; background: #000; color: var(--text); font-family: var(--font); user-select: none; }
.dui-black { position: fixed; inset: 0; background: #000; }
.dui-screen { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px;
  background: radial-gradient(ellipse at center, var(--navy-850) 0%, var(--navy-950) 75%); }
.dui-screen .t { font: 700 46px var(--font-serif); letter-spacing: .04em; color: var(--white); }
.dui-screen .s { font: 600 22px var(--font-mono); letter-spacing: .18em; color: var(--gold); }
.dui-screen .a { font-size: 28px; color: var(--muted); }
.dui-screen .c { position: absolute; bottom: 26px; right: 34px; font: 600 26px var(--font-mono); color: var(--faint); }
.dui-screen .l { position: absolute; bottom: 26px; left: 34px; font: 600 18px var(--font-mono); color: var(--faint); letter-spacing: .14em; }
.dui-screen.idle .t { opacity: .55; }
.dui-band { position: absolute; top: 0; left: 0; right: 0; height: 46px; display: flex; align-items: center; gap: 14px; padding: 0 26px;
  background: var(--navy-900); border-bottom: 2px solid var(--gold); font: 600 16px var(--font-mono); letter-spacing: .16em; color: var(--gold); }
.mir { position: absolute; inset: 0; display: flex; flex-direction: column; background: var(--paper); color: var(--ink); }
.mir-head { display: flex; align-items: center; gap: 18px; padding: 22px 40px; background: var(--navy-900); color: var(--white); border-bottom: 4px solid var(--gold); }
.mir-head .k { font: 600 15px var(--font-mono); letter-spacing: .2em; color: var(--gold); }
.mir-head .h { font: 700 34px var(--font-serif); }
.mir-body { flex: 1; padding: 34px 48px; overflow: hidden; }
.mir-kv { display: grid; grid-template-columns: minmax(220px, 34%) 1fr; gap: 14px 26px; font-size: 26px; }
.mir-kv dt { color: var(--slate-500); }
.mir-kv dd { margin: 0; font-weight: 600; font-variant-numeric: tabular-nums; }
.mir-text { margin-top: 26px; font-size: 22px; line-height: 1.45; white-space: pre-wrap; }
.mir-foot { padding: 14px 40px; font: 600 14px var(--font-mono); letter-spacing: .14em; color: var(--slate-500); border-top: 1px solid rgba(0,0,0,.12); }
.mirror-preview { position: relative; width: 100%; aspect-ratio: 16 / 9; border: 1px solid var(--line-strong); border-radius: var(--radius); overflow: hidden; background: #000; }
.mirror-preview .mir-head { padding: 10px 16px; gap: 10px } .mirror-preview .mir-head .h { font-size: 16px } .mirror-preview .mir-head .k { font-size: 9px }
.mirror-preview .mir-body { padding: 12px 18px } .mirror-preview .mir-kv { font-size: 12px; gap: 5px 12px } .mirror-preview .mir-text { font-size: 11px; margin-top: 10px }
.mirror-preview .mir-foot { padding: 6px 16px; font-size: 8px }
`,Kr={number:"Référence",company:"Entreprise",label:"Entreprise",job_label:"Entreprise",name:"Nom",statut:"Statut juridique",sector:"Secteur",status:"Statut",state:"État",motif:"Motif",reason:"Motif",week:"Semaine",revenue:"Chiffre d'affaires",charges:"Charges",taxable:"Base imposable",tax:"Impôt",surcharge:"Majoration",total:"Total",amount:"Montant",weeks:"Durée (semaines)",due_at:"Échéance",decided_at:"Décision du",paid_at:"Payé le",created_at:"Émis le",declared_at:"Déclaré le",registered_at:"Immatriculée le",address:"Adresse",phone:"Téléphone",lawyer:"Représentant",rate:"Taux",late:"En retard",overdue:"Délai dépassé",title:"Objet"},Qr=/^(revenue|charges|taxable|tax|surcharge|total|amount|deductible|nondeductible|donation|amount_proposed|amount_requested|balance)$/,Yr=new Set(["header","body","html","text","id"]);function Xr(e,n){return n==null||n===""?"—":typeof n=="boolean"?n?"Oui":"Non":Qr.test(e)&&Number.isFinite(Number(n))?x(n):/_at$/.test(e)&&Number(n)>1e11?O(Number(n)):e==="rate"&&Number.isFinite(Number(n))?`${Number(n)<=1?Math.round(Number(n)*1e3)/10:n} %`:typeof n=="object"?Array.isArray(n)?n.map(a=>typeof a=="object"?JSON.stringify(a):String(a)).join(", "):"":String(n)}var Zr={tax_summary:"Résumé d'imposition",company_public:"Fiche publique entreprise",subsidy_notice:"Avis de subvention",sanction:"Avis de sanction",notice:"Mise en demeure",document:"Document officiel"};function _a({kind:e,data:n}){let a=n&&typeof n=="object"?n:{},s=Object.entries(a).filter(([u,c])=>!Yr.has(u)&&(typeof c!="object"||c===null||Array.isArray(c))),i=typeof a.text=="string"?a.text:typeof a.body=="string"?a.body:"",r=a.header&&typeof a.header=="object"?a.header:{};return t`<div class="mir">
    <div class="mir-head"><${ye} size=${58} /><div>
      <div class="k">${r.gov||"GOUVERNEMENT DE SAN ANDREAS"} · ${r.department||"DEPARTMENT OF THE TREASURY"}</div>
      <div class="h">${a.title&&typeof a.title=="string"?a.title:Zr[e]||"Information"}</div>
    </div></div>
    <div class="mir-body">
      <dl class="mir-kv">${s.filter(([u])=>u!=="title").slice(0,14).map(([u,c])=>t`<dt>${Kr[u]||u.replace(/_/g," ")}</dt><dd>${Xr(u,c)}</dd>`)}</dl>
      ${i?t`<div class="mir-text">${i.replace(/<[^>]*>/g," ").slice(0,1800)}</div>`:null}
    </div>
    <div class="mir-foot">DOCUMENT PUBLIC · ÉCRAN VISITEUR · ${L(Date.now())}</div>
  </div>`}function ki(e){H(()=>{let n=a=>{let s=a.data;if(typeof s=="string")try{s=JSON.parse(s)}catch{return}s&&typeof s=="object"&&e(s)};return window.addEventListener("message",n),()=>window.removeEventListener("message",n)},[])}function xi(){H(()=>{let e=document.createElement("style");return e.textContent=hi,document.head.appendChild(e),document.body.style.background="#000",()=>e.remove()},[])}function el(){let[e,n]=h(Date.now());return H(()=>{let a=setInterval(()=>n(Date.now()),15e3);return()=>clearInterval(a)},[]),new Date(e).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}function wi(){xi();let e=el(),[n,a]=h({active:!1,agent:"",label:new URLSearchParams(location.search).get("label")||"",off:!1});return ki(s=>{s.type==="state"&&a(i=>({...i,...s}))}),n.off?t`<div class="dui-black"></div>`:t`<div class="dui"><div class=${n.active?"dui-screen":"dui-screen idle"}>
    <div class="dui-band">SECURE GOV-NET // LEVEL 3 CLEARANCE</div>
    <${ye} size=${210} />
    <div class="t">ORION OS</div>
    ${n.active?t`<div class="s">SESSION EN COURS</div><div class="a">${n.agent?"Agent "+n.agent:"Agent habilité"}</div>`:t`<div class="s">EN VEILLE</div><div class="a">Poste réservé au Pôle Finance — M.C.C.A</div>`}
    <div class="l">${n.label||"POSTE ORION OS"}</div>
    <div class="c">${e}</div>
  </div></div>`}function _i(){xi();let[e,n]=h({hidden:!0,kind:null,data:null});return ki(a=>{a.type==="mirror"?n({hidden:!!a.hidden,kind:a.kind||null,data:a.data||null}):a.type==="hide"&&n({hidden:!0,kind:null,data:null})}),e.hidden?t`<div class="dui-black"></div>`:e.kind?t`<div class="dui"><${_a} kind=${e.kind} data=${e.data} /></div>`:t`<div class="dui"><div class="dui-screen idle"><${ye} size=${190} /><div class="t">GOUVERNEMENT</div><div class="s">ÉCRAN VISITEUR</div></div></div>`}var Ci=hi;var Ai=!1;function tl(){H(()=>{if(Ai)return;Ai=!0;let e=document.createElement("style");e.textContent=Ci,document.head.appendChild(e)},[])}function nl(){tl();let e=ee(),n=S("devices.screen.state"),[a,s]=E(),i=(u,c,$)=>a(()=>A(u,c),$).then(l=>(n.reload(),l)),r=async()=>{n.data&&n.data.screen&&!await F("Déplacer l'écran visiteur ?","L'écran actuel sera remplacé (masqué par défaut).")||await Et("placeScreen",{})};return t`<${D} title="Affichage externe" sub="2ᵉ écran visiteur : seuls des documents publics peuvent y être projetés.">
    <${w} state=${n}>${u=>{let c=u.screen;return t`<div class="grid c2">
        <${b} title="Écran visiteur" actions=${c?t`<${k} tone=${c.hidden?"":"ok"}>${c.hidden?"Écran noir":"Affiché"}</${k}>`:null}>
          ${c?t`
            <div class="col">
              <${p} kind=${c.hidden?"primary":"danger"} icon=${c.hidden?"eye":"power"} busy=${s}
                onClick=${()=>i("devices.screen.hide",{hidden:!c.hidden},c.hidden?"Écran affiché.":"Écran masqué.")}>
                ${c.hidden?"Rallumer l'écran":"Masquer / Écran noir"}</${p}>
              <${Y} items=${[["Poste",u.post.label],["Contenu",c.content?c.content.label:"Aucun"],c.content&&["Projeté par",`${c.content.by||"—"} · ${L(c.content.at)}`]]} />
              <div class="row wrap">
                ${c.content?t`<${p} size="sm" icon="x" busy=${s} onClick=${()=>i("devices.mirror.clear",{},"Projection retirée.")}>Retirer le contenu</${p}>`:null}
                ${e.device==="pc"?t`<${p} size="sm" icon="pin" onClick=${r}>Déplacer l'écran</${p}>`:null}
                <${p} size="sm" kind="ghost" icon="trash" busy=${s} onClick=${async()=>{await F("Retirer l'écran visiteur ?","",{danger:!0,okLabel:"Retirer"})&&i("devices.screen.remove",{},"Écran retiré.")}}>Retirer l'écran</${p}>
              </div>
            </div>`:t`<div class="col">
              <div class="alert info">Aucun écran visiteur n'est posé pour ce poste. Placez-le face au bureau, à moins de quelques mètres.</div>
              <div class="row"><${p} kind="primary" icon="monitor" onClick=${r}>Poser l'écran visiteur</${p}></div>
            </div>`}
        </${b}>
        <${b} title="Aperçu">
          ${c&&!c.hidden&&c.content?t`<div class="mirror-preview"><${_a} kind=${c.content.kind} data=${c.content.data} /></div>`:t`<div class="mirror-preview"></div>`}
          <div class="faint" style="font-size:12px;margin-top:8px">Contenus projetables : ${u.kinds.length?u.kinds.map($=>$.label).join(", "):"—"}.
            Utilisez le bouton « Projeter » dans les applications concernées. Aucune donnée d'enquête, d'analyse ou de note interne ne peut être affichée.</div>
        </${b}>
      </div>`}}</${w}>
    ${!n.loading&&!n.data&&!n.error?t`<${B} />`:null}
  </${D}>`}G({id:"system.display",title:"Affichage externe",icon:"cast",group:"system",need:"mcca",devices:["pc"],component:nl,order:90,size:[920,560]});function Qt(){let[e,n]=h({loading:!0,data:null,error:null}),a=async()=>{try{n({loading:!1,data:await A("session.open"),error:null})}catch(s){n({loading:!1,data:null,error:s.message,code:s.code})}};return H(()=>{a()},[]),{...e,reload:a}}function En({seconds:e=!1}){let[n,a]=h(new Date);return H(()=>{let s=setInterval(()=>a(new Date),1e3);return()=>clearInterval(s)},[]),t`<span class="num">${n.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit",second:e?"2-digit":void 0})}</span>`}function St({network:e}){let n=e&&e.mode,a={online:["ONLINE VPS","ok","wifi"],offline:["VPS HORS LIGNE","warn","wifiOff"],local:["LOCAL AUTONOME","info","network"],web:["SITE GOUV-NET","gold","wifi"]},[s,i,r]=a[n]||["—","","network"];return t`<span class=${se("badge",i)} title=${e&&e.lastSync?"Dernière synchro "+ce(e.lastSync):""}><${ne} name=${r} size=${13} />${s}</span>`}function Mt({unread:e=0,onOpenLink:n}){let[a,s]=h(!1),[i,r]=h(e),u=S(a?"notifications.list":null,{},[a]);H(()=>r(e),[e]);let c=async()=>{try{await A("notifications.read",{all:!0}),r(0),u.reload()}catch($){$e($.message,"bad")}};return t`<div style="position:relative">
    <${p} kind="ghost" size="sm" icon="bell" onClick=${()=>s(!a)}>${i?t`<span class="badge bad" style="padding:0 6px">${i}</span>`:null}</${p}>
    ${a?t`<div class="card" style="position:absolute;right:0;top:34px;width:340px;max-height:420px;overflow:auto;z-index:4000;box-shadow:var(--shadow)">
      <div class="row between"><h3 class="card-title" style="margin:0">Notifications</h3><${p} size="sm" kind="ghost" onClick=${c}>Tout lire</${p}></div>
      ${(u.data||[]).map($=>t`<div style=${`padding:8px 0;border-bottom:1px solid var(--line);${$.read_at?"opacity:.6":""}`} onClick=${()=>{$.link&&n&&(n($.link),s(!1))}}>
        <div style="font-weight:600">${$.title}</div><div class="muted" style="font-size:12.5px">${$.body}</div><div class="faint" style="font-size:11px">${ce($.created_at)}</div></div>`)}
      ${u.data&&!u.data.length?t`<div class="empty">Aucune notification.</div>`:null}
    </div>`:null}
  </div>`}function zt(e){let n=/^app:([\w.-]+)(?:\?(.*))?$/.exec(String(e||""));return n?{appId:n[1],params:Object.fromEntries(new URLSearchParams(n[2]||""))}:null}var Ca=10;function jn({session:e,onExit:n}){let a=yt(e),[s,i]=h([]),[r,u]=h(!1),[c,$]=h(""),l=xe(null),o=(C,j={})=>{let M=_e(C);!M||!a.includes(M)||(u(!1),i(q=>{let J=q.find(ve=>ve.appId===C&&!M.multi);if(J)return q.map(ve=>ve===J?{...ve,params:{...j,_t:Date.now()},min:!1,z:++Ca}:ve);let[K,ge]=M.size||[1040,680],oe=q.length%6,Q=l.current?l.current.getBoundingClientRect():{width:1600,height:900};return[...q,{wid:Math.random().toString(36).slice(2),appId:C,params:j,x:Math.max(10,Math.min(124+oe*34,Q.width-K-10)),y:Math.max(10,24+oe*28),w:Math.min(K,Q.width-20),h:Math.min(ge,Q.height-20),z:++Ca,max:Q.width<1100,min:!1}]}))},v=(C,j)=>i(M=>M.map(q=>q.wid===C?{...q,...j}:q)),d=C=>i(j=>j.filter(M=>M.wid!==C)),m=C=>v(C,{z:++Ca,min:!1});H(()=>{let C=j=>{j.key==="Escape"&&!document.querySelector(".modal-bg")&&r&&u(!1)};return window.addEventListener("keydown",C),()=>window.removeEventListener("keydown",C)},[r]);let g={...e,openApp:o},y={};for(let C of a)C.hidden||(y[C.group]=y[C.group]||[]).push(C);let _=c?a.filter(C=>!C.hidden&&C.title.toLowerCase().includes(c.toLowerCase())):null,T=s.filter(C=>!C.min).sort((C,j)=>j.z-C.z)[0];return t`<${ze.Provider} value=${g}><div class="os">
    <div class="os-top">
      <${ye} size=${26} />
      <div class="classif">SECURE GOV-NET // LEVEL 3 CLEARANCE</div>
      <div class="grow"></div>
      <span class="faint" style="font-size:12px">${e.post?"Poste : "+e.post:"Session web"}</span>
      <${St} network=${e.network} />
      <${Mt} unread=${e.unread} onOpenLink=${C=>{let j=zt(C);j&&o(j.appId,j.params)}} />
      <span style="font-size:12.5px"><b>${e.role.name}</b> <span class="faint">· ${e.role.governor?"Gouverneur":e.role.service&&e.role.service.gradeLabel||e.role.gradeLabel}</span></span>
      <${En} />
      <${p} kind="ghost" size="sm" icon="power" title="Fermer la session" onClick=${n} />
    </div>
    <div class="os-desk" ref=${l} onMouseDown=${C=>{C.target===C.currentTarget&&u(!1)}}>
      <div class="os-wall"><${ye} size=${190} /><div class="os-wall-t">U.S. FIELD OPERATIONS TERMINAL</div><div class="os-wall-s">ORION OS · Pôle Finance — M.C.C.A</div></div>
      <div class="os-icons">${a.filter(C=>C.desktop!==!1&&!C.hidden).slice(0,14).map(C=>t`<button class="os-icon" onDblClick=${()=>o(C.id)} onClick=${j=>{j.detail===1&&window.matchMedia("(pointer:coarse)").matches&&o(C.id)}}>
        <span class="os-icon-i"><${ne} name=${C.icon} size=${24} /></span><span>${C.title}</span></button>`)}</div>
      ${s.map(C=>t`<${Si} key=${C.wid} w=${C} desk=${l} active=${T&&T.wid===C.wid} onFocus=${()=>m(C.wid)} onClose=${()=>d(C.wid)} onPatch=${j=>v(C.wid,j)}>
        ${(()=>{let M=_e(C.appId).component;return t`<${M} params=${C.params} open=${o} close=${()=>d(C.wid)} session=${g} />`})()}
      </${Si}>`)}
      ${r?t`<div class="os-menu" onMouseDown=${C=>C.stopPropagation()}>
        <input class="input" placeholder="Rechercher une application…" value=${c} onInput=${C=>$(C.currentTarget.value)} autoFocus />
        <div class="os-menu-list">${_?_.map(C=>t`<${Ti} a=${C} open=${o} />`):Object.entries(y).map(([C,j])=>t`<div class="os-menu-g">${gt[C]||C}</div>${j.map(M=>t`<${Ti} a=${M} open=${o} />`)}`)}</div>
      </div>`:null}
    </div>
    <div class="os-task">
      <button class=${se("os-start",r&&"on")} onClick=${()=>{$(""),u(!r)}}><${ye} size=${22} /><span>ORION</span></button>
      ${s.map(C=>{let j=_e(C.appId);return t`<button class=${se("os-tab",T&&T.wid===C.wid&&"on",C.min&&"min")}
        onClick=${()=>T&&T.wid===C.wid?v(C.wid,{min:!0}):m(C.wid)}><${ne} name=${j.icon} size=${15} /><span class="ellipsis">${j.title}</span></button>`})}
    </div>
    <${bt} /><${ft} />
  </div></${ze.Provider}>`}var Ti=({a:e,open:n})=>t`<button class="os-menu-i" onClick=${()=>n(e.id)}><${ne} name=${e.icon} /><span>${e.title}</span></button>`;function Si({w:e,desk:n,active:a,onFocus:s,onClose:i,onPatch:r,children:u}){let c=_e(e.appId),$=(o,v)=>{if(e.max&&v==="move")return;o.preventDefault(),s();let d=o.clientX,m=o.clientY,g={x:e.x,y:e.y,w:e.w,h:e.h},y=n.current.getBoundingClientRect(),_=C=>{let j=C.clientX-d,M=C.clientY-m;r(v==="move"?{x:Math.max(-g.w+120,Math.min(y.width-120,g.x+j)),y:Math.max(0,Math.min(y.height-40,g.y+M))}:{w:Math.max(420,g.w+j),h:Math.max(300,g.h+M)})},T=()=>{window.removeEventListener("mousemove",_),window.removeEventListener("mouseup",T)};window.addEventListener("mousemove",_),window.addEventListener("mouseup",T)},l=e.max?`inset:0;z-index:${e.z}`:`left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;z-index:${e.z}`;return t`<div class=${se("os-win",a&&"on",e.min&&"hide",e.max&&"max")} style=${l} onMouseDown=${s}>
    <div class="os-win-bar" onMouseDown=${o=>$(o,"move")} onDblClick=${()=>r({max:!e.max})}>
      <${ne} name=${c.icon} size=${15} /><span class="grow ellipsis">${c.title}</span>
      <button onMouseDown=${o=>o.stopPropagation()} onClick=${()=>r({min:!0})}><${ne} name="min" size=${14} /></button>
      <button onMouseDown=${o=>o.stopPropagation()} onClick=${()=>r({max:!e.max})}><${ne} name=${e.max?"restore":"max"} size=${13} /></button>
      <button class="x" onMouseDown=${o=>o.stopPropagation()} onClick=${i}><${ne} name="x" size=${14} /></button>
    </div>
    <div class="os-win-body">${u}</div>
    ${e.max?null:t`<div class="os-win-rs" onMouseDown=${o=>$(o,"size")}></div>`}
  </div>`}var Mi=`
.os { position: fixed; inset: 0; display: flex; flex-direction: column; background: radial-gradient(1200px 700px at 50% 40%, #13243F 0%, var(--navy-950) 70%); user-select: none; }
.os input, .os textarea, .os .os-win-body { user-select: text; }
.os-top { height: 38px; flex: none; display: flex; align-items: center; gap: 12px; padding: 0 12px; background: rgba(7, 15, 29, .92); border-bottom: 1px solid rgba(212, 175, 55, .35); }
.os-desk { position: relative; flex: 1; overflow: hidden; }
.os-wall { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; opacity: .22; pointer-events: none; }
.os-wall-t { font: 700 15px var(--font-mono); letter-spacing: .3em; color: var(--gold); } .os-wall-s { font: 13px var(--font-serif); letter-spacing: .12em; color: var(--white); }
.os-icons { position: absolute; left: 14px; top: 14px; bottom: 14px; display: grid; grid-auto-flow: column; grid-template-rows: repeat(auto-fill, 92px); gap: 6px; }
.os-icon { width: 92px; height: 88px; background: none; border: 1px solid transparent; border-radius: 8px; color: var(--white); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; cursor: pointer; font-size: 11.5px; text-align: center; text-shadow: 0 1px 2px #000; }
.os-icon:hover { background: rgba(212, 175, 55, .1); border-color: rgba(212, 175, 55, .3); }
.os-icon-i { width: 44px; height: 44px; border-radius: 10px; display: flex; align-items: center; justify-content: center; background: linear-gradient(160deg, var(--slate-700), var(--navy-850)); border: 1px solid rgba(212, 175, 55, .45); color: var(--gold); }
.os-win { position: absolute; display: flex; flex-direction: column; background: var(--bg); border: 1px solid var(--line-strong); border-radius: 8px; box-shadow: 0 18px 50px rgba(0, 0, 0, .55); overflow: hidden; min-width: 420px; }
.os-win.on { border-color: rgba(212, 175, 55, .55); }
.os-win.max { border-radius: 0; }
.os-win-bar { height: 34px; flex: none; display: flex; align-items: center; gap: 8px; padding: 0 4px 0 12px; background: var(--slate-800); border-bottom: 1px solid var(--line); font-weight: 600; font-size: 13px; cursor: default; }
.os-win.on .os-win-bar { background: linear-gradient(90deg, #1B2A44, var(--slate-800)); }
.os-win-bar button { width: 32px; height: 26px; border: 0; background: none; color: var(--muted); border-radius: 4px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.os-win-bar button:hover { background: rgba(255, 255, 255, .08); color: var(--text); } .os-win-bar button.x:hover { background: #B42318; color: #fff; }
.os-win-body { flex: 1; overflow: auto; position: relative; }
.os-win-rs { position: absolute; right: 0; bottom: 0; width: 14px; height: 14px; cursor: nwse-resize; }
.os-task { height: 42px; flex: none; display: flex; align-items: center; gap: 4px; padding: 0 8px; background: rgba(7, 15, 29, .95); border-top: 1px solid rgba(212, 175, 55, .35); }
.os-start { display: flex; align-items: center; gap: 8px; height: 32px; padding: 0 12px 0 6px; background: none; border: 1px solid transparent; border-radius: 6px; color: var(--gold); font: 700 12px var(--font-mono); letter-spacing: .2em; cursor: pointer; }
.os-start:hover, .os-start.on { background: var(--gold-dim); border-color: rgba(212, 175, 55, .4); }
.os-tab { display: flex; align-items: center; gap: 7px; height: 32px; max-width: 200px; padding: 0 12px; background: rgba(255, 255, 255, .04); border: 1px solid transparent; border-bottom: 2px solid transparent; border-radius: 5px; color: var(--muted); cursor: pointer; font-size: 12.5px; }
.os-tab.on { color: var(--text); background: rgba(255, 255, 255, .08); border-bottom-color: var(--gold); } .os-tab.min { opacity: .65; }
.os-menu { position: absolute; left: 8px; bottom: 8px; width: 380px; max-height: 70%; display: flex; flex-direction: column; gap: 8px; padding: 12px; background: rgba(16, 29, 51, .98); border: 1px solid rgba(212, 175, 55, .4); border-radius: 10px; box-shadow: var(--shadow); z-index: 99999; }
.os-menu-list { overflow: auto; display: flex; flex-direction: column; }
.os-menu-g { font: 700 10.5px var(--font-mono); letter-spacing: .12em; color: var(--gold); text-transform: uppercase; padding: 10px 8px 4px; }
.os-menu-i { display: flex; align-items: center; gap: 10px; padding: 8px; background: none; border: 0; color: var(--text); text-align: left; border-radius: 6px; cursor: pointer; }
.os-menu-i:hover { background: var(--gold-dim); }
`;function Aa({session:e,onExit:n,initialApp:a,groups:s}){let i=yt(e).filter(m=>!s||s.includes(m.group)||m.group==="system"),[r,u]=h(a&&_e(a)&&i.includes(_e(a))?[{appId:a,params:{}}]:[]),c=r[r.length-1],$=(m,g={})=>{let y=_e(m);y&&i.includes(y)&&u(_=>[..._,{appId:m,params:g}])},l=()=>u(m=>m.slice(0,-1)),o={...e,openApp:$},v={};for(let m of i)m.hidden||(v[m.group]=v[m.group]||[]).push(m);let d=c&&_e(c.appId);return t`<${ze.Provider} value=${o}><div class="tab-frame"><div class="tab">
    <div class="tab-top">
      <${ye} size=${22} /><span class="classif">U.S. FIELD OPERATIONS TERMINAL</span><div class="grow"></div>
      <${St} network=${e.network} />
      <${Mt} unread=${e.unread} onOpenLink=${m=>{let g=zt(m);g&&$(g.appId,g.params)}} />
      <${En} />
    </div>
    ${d?t`<div class="tab-bar"><${p} kind="ghost" size="sm" icon="back" onClick=${l}>Retour</${p}><b class="grow ellipsis">${d.title}</b><${p} kind="ghost" size="sm" icon="home" onClick=${()=>u([])} /></div>
      <div class="tab-body">${t`<${d.component} params=${c.params} open=${$} close=${l} session=${o} />`}</div>`:t`<div class="tab-body tab-home">
      <div class="tab-hello"><div><div class="faint" style="font-size:12px">Bienvenue</div><div style="font:600 20px var(--font-serif)">${e.role.name}</div>
        <div class="muted" style="font-size:12.5px">${[e.role.service&&e.role.service.label,e.role.boss&&"Direction · "+e.role.boss.label,e.role.judge&&"Magistrat",e.role.governor&&"Gouverneur"].filter(Boolean).join(" · ")||"Citoyen"}</div></div></div>
      ${Object.entries(v).map(([m,g])=>t`<div class="tab-g">${gt[m]||m}</div><div class="tab-grid">${g.map(y=>t`<button class="tab-app" onClick=${()=>$(y.id)}><span class="tab-app-i"><${ne} name=${y.icon} size=${26} /></span><span>${y.title}</span></button>`)}</div>`)}
      ${i.length?null:t`<div class="empty">Aucune application disponible.</div>`}
    </div>`}
    <div class="tab-home-bar"><button onClick=${()=>r.length?u([]):n()} title=${r.length?"Accueil":"Ranger la tablette"}></button></div>
    <${bt} /><${ft} />
  </div></div></${ze.Provider}>`}var zi=`
.tab-frame { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; }
.tab { width: min(1180px, 92vw); height: min(780px, 88vh); background: var(--bg); border: 14px solid #05090F; border-radius: 28px; box-shadow: 0 0 0 2px #2A3A55, 0 30px 80px rgba(0, 0, 0, .7); display: flex; flex-direction: column; overflow: hidden; position: relative; }
.tab-top { height: 36px; flex: none; display: flex; align-items: center; gap: 10px; padding: 0 14px; background: var(--navy-950); border-bottom: 1px solid rgba(212, 175, 55, .3); font-size: 12.5px; }
.tab-bar { height: 44px; flex: none; display: flex; align-items: center; gap: 8px; padding: 0 10px; border-bottom: 1px solid var(--line); background: var(--slate-800); }
.tab-body { flex: 1; overflow: auto; }
.tab-home { padding: 18px 22px 40px; background: radial-gradient(900px 500px at 50% 0%, #15284A 0%, var(--bg) 70%); }
.tab-hello { display: flex; align-items: center; gap: 14px; margin-bottom: 8px; }
.tab-g { font: 700 10.5px var(--font-mono); letter-spacing: .14em; color: var(--gold); text-transform: uppercase; margin: 18px 0 8px; }
.tab-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(108px, 1fr)); gap: 10px; }
.tab-app { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 14px 6px; background: rgba(255, 255, 255, .03); border: 1px solid var(--line); border-radius: 14px; color: var(--text); cursor: pointer; font-size: 12px; text-align: center; }
.tab-app:hover { border-color: rgba(212, 175, 55, .5); background: var(--gold-dim); }
.tab-app-i { width: 52px; height: 52px; border-radius: 14px; display: flex; align-items: center; justify-content: center; background: linear-gradient(160deg, var(--slate-700), var(--navy-850)); border: 1px solid rgba(212, 175, 55, .45); color: var(--gold); }
.tab-home-bar { height: 22px; flex: none; display: flex; align-items: center; justify-content: center; background: var(--navy-950); }
.tab-home-bar button { width: 120px; height: 5px; border-radius: 4px; border: 0; background: var(--slate-500); cursor: pointer; }
`;function Di(){let[e,n]=h(!!mt.token);return H(()=>rs(()=>n(!1)),[]),e?t`<${sl} onLogout=${()=>{cs(),n(!1)}} />`:t`<${al} onDone=${()=>n(!0)} />`}function al({onDone:e}){let[n,a]=h(""),[s,i]=h(""),[r,u]=h(""),[c,$]=h(!1);return t`<div class="login-bg"><form class="login-card" onSubmit=${async o=>{o.preventDefault(),$(!0),u("");try{await ls(n.trim(),s),e()}catch(v){u(v.message)}finally{$(!1)}}}>
    <div class="row" style="gap:14px"><${ye} size=${58} /><div><div class="classif">SECURE GOV-NET</div><div style="font:600 22px var(--font-serif)">Portail du Gouvernement</div><div class="muted" style="font-size:12.5px">État de San Andreas · Accès réservé</div></div></div>
    <${f} label="Identifiant"><${z} value=${n} onInput=${o=>a(o.currentTarget.value)} autoComplete="username" placeholder="prenom.nom" required /></${f}>
    <${f} label="Mot de passe" hint="Le mot de passe se choisit en jeu : tablette → Mon compte → Accès au site."><${z} type="password" value=${s} onInput=${o=>i(o.currentTarget.value)} autoComplete="current-password" required /></${f}>
    ${r?t`<div class="alert bad">${r}</div>`:null}
    <${p} kind="primary" busy=${c} type="submit" style="justify-content:center;height:38px">Se connecter</${p}>
    <div class="faint" style="font-size:11.5px;text-align:center">Toute connexion est journalisée. Usage frauduleux passible de poursuites.</div>
  </form></div>`}function sl({onLogout:e}){let n=Qt(),[a,s]=h(null),[i,r]=h(!1),[u,c]=h(!1);if(n.loading)return t`<${Ce} text="Ouverture de la session…" />`;if(n.error)return t`<div class="login-bg"><div class="login-card"><div class="alert bad">${n.error}</div><${p} onClick=${e}>Retour</${p}></div></div>`;let $={...n.data,refresh:n.reload},l=yt($);if(i)return t`<${jn} session=${$} onExit=${()=>r(!1)} />`;let o=(y,_={})=>{let T=_e(y);T&&l.includes(T)&&(s({appId:y,params:{..._,_t:Date.now()}}),c(!1))},v={...$,openApp:o},d={};for(let y of l)y.hidden||(d[y.group]=d[y.group]||[]).push(y);let m=a?_e(a.appId):l[0],g=a?a.params:{};return t`<${ze.Provider} value=${v}><div class="web">
    <header class="web-top">
      <button class="btn ghost sm web-burger" onClick=${()=>c(!u)}><${ne} name="menu" /></button>
      <${ye} size=${30} /><div><div class="classif" style="font-size:9.5px">SECURE GOV-NET</div><div style="font:600 15px var(--font-serif)">Portail du Gouvernement</div></div>
      <div class="grow"></div>
      <${St} network=${$.network} />
      ${$.role.mcca||$.role.governor?t`<${p} size="sm" icon="monitor" onClick=${()=>r(!0)}>Orion OS</${p}>`:null}
      <${Mt} unread=${$.unread} onOpenLink=${y=>{let _=zt(y);_&&o(_.appId,_.params)}} />
      <span style="font-size:13px"><b>${$.role.name}</b></span>
      <${p} size="sm" kind="ghost" icon="logout" onClick=${e}>Quitter</${p}>
    </header>
    <div class="web-main">
      <nav class=${se("web-nav",u&&"open")}>${Object.entries(d).map(([y,_])=>t`<div class="web-g">${gt[y]||y}</div>${_.map(T=>t`<button class=${se("web-i",m&&m.id===T.id&&"on")} onClick=${()=>o(T.id)}><${ne} name=${T.icon} /><span>${T.title}</span></button>`)}`)}</nav>
      <main class="web-body">${m?t`<${m.component} key=${m.id} params=${g} open=${o} close=${()=>s(null)} session=${v} />`:t`<div class="empty">Aucune application disponible pour votre compte.</div>`}</main>
    </div>
    <${bt} /><${ft} />
  </div></${ze.Provider}>`}var Ii=`
.login-bg { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; padding: 16px; background: radial-gradient(1000px 600px at 50% 30%, #15284A, var(--navy-950)); }
.login-card { width: min(430px, 100%); display: flex; flex-direction: column; gap: 14px; padding: 26px; background: var(--panel); border: 1px solid rgba(212, 175, 55, .4); border-top: 4px solid var(--gold); border-radius: 10px; box-shadow: var(--shadow); }
.web { position: fixed; inset: 0; display: flex; flex-direction: column; background: var(--bg); }
.web-top { height: 54px; flex: none; display: flex; align-items: center; gap: 12px; padding: 0 16px; background: var(--navy-950); border-bottom: 2px solid var(--gold); }
.web-main { flex: 1; display: flex; min-height: 0; }
.web-nav { width: 250px; flex: none; overflow: auto; padding: 10px 8px; border-right: 1px solid var(--line); background: var(--bg-2); }
.web-g { font: 700 10.5px var(--font-mono); letter-spacing: .12em; color: var(--gold); text-transform: uppercase; padding: 12px 10px 5px; }
.web-i { display: flex; align-items: center; gap: 10px; width: 100%; padding: 8px 10px; background: none; border: 0; border-radius: 6px; color: var(--muted); cursor: pointer; text-align: left; }
.web-i:hover { background: rgba(255, 255, 255, .04); color: var(--text); } .web-i.on { background: var(--gold-dim); color: var(--text); box-shadow: inset 3px 0 0 var(--gold); }
.web-body { flex: 1; overflow: auto; min-width: 0; }
.web-burger { display: none; }
@media (max-width: 860px) { .web-burger { display: inline-flex; } .web-nav { position: fixed; top: 54px; bottom: 0; left: 0; z-index: 3000; transform: translateX(-100%); transition: transform .2s; } .web-nav.open { transform: none; } }
`;function Ri({name:e="",handle:n="",ready:a,onDone:s,variant:i="os"}){let[r,u]=h(0),[c,$]=h(0),[l,o]=h("type"),v=h(()=>Array.from({length:24},()=>"0123456789ABCDEF"[Math.floor(Math.random()*16)]).join(""))[0],d=n||"agent";return H(()=>{let g=d.length+v.length,y=Math.max(12,Math.floor(1200/g)),_=0,T=setInterval(()=>{_++,_<=d.length?u(_):$(_-d.length),_>=g&&(clearInterval(T),o("verify"))},y);return()=>clearInterval(T)},[]),H(()=>{if(l==="verify"&&a){o("ok");let m=setTimeout(s,380);return()=>clearTimeout(m)}},[l,a]),t`<div class=${"aa "+i}><div class="aa-card">
    <${ye} size=${76} />
    <div class="classif" style="font-size:12px">SECURE GOV-NET // ENCRYPTED</div>
    <div class="aa-t">${i==="tablet"?"U.S. FIELD OPERATIONS TERMINAL":"ORION OS — AUTHENTIFICATION"}</div>
    <div class="aa-f"><span>IDENTIFIANT</span><code>${d.slice(0,r)}${l==="type"&&r<d.length?t`<i class="aa-c"></i>`:null}</code></div>
    <div class="aa-f"><span>JETON</span><code>${"•".repeat(c)}${l==="type"&&r>=d.length?t`<i class="aa-c"></i>`:null}</code></div>
    <div class="aa-s">${l==="type"?"Saisie sécurisée…":l==="verify"?t`<span class="spinner" style="width:12px;height:12px"></span> Vérification de l'habilitation…`:t`<span class="ok">✔ Accès autorisé${e?" — "+e:""}</span>`}</div>
  </div></div>`}var Ei=`
.aa { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; background: radial-gradient(900px 600px at 50% 40%, #13243F, var(--navy-950) 75%); z-index: 9000; }
.aa.tablet { background: transparent; }
.aa.tablet .aa-card { box-shadow: 0 0 0 14px #05090F, 0 30px 80px rgba(0, 0, 0, .7); }
.aa-card { width: 440px; display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 30px 30px 22px; background: rgba(16, 29, 51, .96); border: 1px solid rgba(212, 175, 55, .45); border-radius: 12px; }
.aa-t { font: 600 15px var(--font-serif); letter-spacing: .06em; }
.aa-f { width: 100%; display: grid; grid-template-columns: 96px 1fr; align-items: center; gap: 10px; }
.aa-f span { font: 700 10.5px var(--font-mono); letter-spacing: .12em; color: var(--muted); }
.aa-f code { display: block; height: 34px; line-height: 34px; padding: 0 10px; background: var(--navy-950); border: 1px solid var(--line-strong); border-radius: 5px; font: 14px var(--font-mono); color: var(--gold); letter-spacing: .08em; overflow: hidden; white-space: nowrap; }
.aa-c { display: inline-block; width: 8px; height: 16px; background: var(--gold); vertical-align: middle; animation: blink .7s steps(1) infinite; }
@keyframes blink { 50% { opacity: 0; } }
.aa-s { height: 20px; display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--muted); }
`;var Ni=document.createElement("style");Ni.textContent=Mi+zi+Ii+Ei+`
.embed .tab-frame { position: fixed; inset: 0; } .embed .tab { width: 100%; height: 100%; border: 0; border-radius: 0; box-shadow: none; }
.embed .tab-home-bar { display: none; }`;document.head.appendChild(Ni);var Xt=new URLSearchParams(location.search),ji=Xt.get("mode");function il({shell:e,app:n,groups:a,onExit:s}){let i=Qt(),[r,u]=h(!1);if(i.error)return t`<div class="aa"><div class="aa-card"><div class="alert bad">${i.error}</div><${p} onClick=${s}>Fermer</${p}></div></div>`;if(!r)return t`<${Ri} variant=${e==="os"?"os":"tablet"} name=${i.data?i.data.role.name:""} handle=${i.data?i.data.account.handle:""} ready=${!!i.data} onDone=${()=>u(!0)} />`;let c={...i.data,refresh:i.reload};return e==="os"?t`<${jn} session=${c} onExit=${s} />`:t`<${Aa} session=${c} onExit=${s} initialApp=${n} groups=${a} />`}function ol(){let[e,n]=h(null);H(()=>{let s=r=>{let u=r.data||{};u.action==="open"?n({shell:u.shell==="os"?"os":"tablet",app:u.app||null,groups:u.group?String(u.group).split(","):null,key:Date.now()}):u.action==="close"&&n(null)};window.addEventListener("message",s);let i=r=>{r.key!=="Escape"||!e||document.querySelector(".modal-bg")||document.querySelector(".os-menu")||a()};return window.addEventListener("keydown",i),()=>{window.removeEventListener("message",s),window.removeEventListener("keydown",i)}},[e]);let a=()=>{n(null),Et("close")};return e?t`<${il} key=${e.key} shell=${e.shell} app=${e.app} groups=${e.groups} onExit=${a} />`:null}function rl(){let e=Qt();return H(()=>{let n=()=>{window.FwApp&&window.FwApp.on&&window.FwApp.on("show",()=>e.reload&&e.reload())};window.FwApp?n():document.addEventListener("fwapp:loaded",n,{once:!0})},[]),e.loading?t`<${Ce} />`:e.error?t`<div class="alert bad" style="margin:20px">${e.error}</div>`:t`<${Aa} session=${{...e.data,device:"tablet",refresh:e.reload}} initialApp=${Xt.get("app")} groups=${Xt.get("group")?Xt.get("group").split(","):null} onExit=${()=>{}} />`}var Yt=document.getElementById("app");ji==="screen"?rt(t`<${wi} />`,Yt):ji==="mirror"?rt(t`<${_i} />`,Yt):Ue&&Xt.get("embed")?(document.body.classList.add("embed","solid"),rt(t`<${rl} />`,Yt)):Ue?rt(t`<${ol} />`,Yt):(document.body.classList.add("solid"),rt(t`<${Di} />`,Yt));})();
