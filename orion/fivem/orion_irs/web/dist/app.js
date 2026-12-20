(()=>{var Wt,X,aa,Ks,Fe,ea,sa,ia,hn,Ot,Ct,oa,_n,xn,kn,ra,Ht={},Gt=[],Qs=/acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i,Kt=Array.isArray;function Ee(e,n){for(var a in n)e[a]=n[a];return e}function Cn(e){e&&e.parentNode&&e.parentNode.removeChild(e)}function nt(e,n,a){var s,i,o,d={};for(o in n)o=="key"?s=n[o]:o=="ref"?i=n[o]:d[o]=n[o];if(arguments.length>2&&(d.children=arguments.length>3?Wt.call(arguments,2):a),typeof e=="function"&&e.defaultProps!=null)for(o in e.defaultProps)d[o]===void 0&&(d[o]=e.defaultProps[o]);return Vt(e,d,s,i,null)}function Vt(e,n,a,s,i){var o={type:e,props:n,key:a,ref:s,__k:null,__:null,__b:0,__e:null,__c:null,constructor:void 0,__v:i??++aa,__i:-1,__u:0};return i==null&&X.vnode!=null&&X.vnode(o),o}function St(e){return e.children}function Ut(e,n){this.props=e,this.context=n}function tt(e,n){if(n==null)return e.__?tt(e.__,e.__i+1):null;for(var a;n<e.__k.length;n++)if((a=e.__k[n])!=null&&a.__e!=null)return a.__e;return typeof e.type=="function"?tt(e):null}function Ys(e){if(e.__P&&e.__d){var n=e.__v,a=n.__e,s=[],i=[],o=Ee({},n);o.__v=n.__v+1,X.vnode&&X.vnode(o),Sn(e.__P,o,n,e.__n,e.__P.namespaceURI,32&n.__u?[a]:null,s,a??tt(n),!!(32&n.__u),i),o.__v=n.__v,o.__.__k[o.__i]=o,$a(s,o,i),n.__e=n.__=null,o.__e!=a&&la(o)}}function la(e){if((e=e.__)!=null&&e.__c!=null)return e.__e=e.__c.base=null,e.__k.some(function(n){if(n!=null&&n.__e!=null)return e.__e=e.__c.base=n.__e}),la(e)}function wn(e){(!e.__d&&(e.__d=!0)&&Fe.push(e)&&!Jt.__r++||ea!=X.debounceRendering)&&((ea=X.debounceRendering)||sa)(Jt)}function Jt(){try{for(var e,n=1;Fe.length;)Fe.length>n&&Fe.sort(ia),e=Fe.shift(),n=Fe.length,Ys(e)}finally{Fe.length=Jt.__r=0}}function da(e,n,a,s,i,o,d,u,$,r,l){var p,c,m,f,h,C,A=s&&s.__k||Gt,k=n.length;for($=Xs(a,n,A,$,k),p=0;p<k;p++)(m=a.__k[p])!=null&&(c=m.__i!=-1&&A[m.__i]||Ht,m.__i=p,C=Sn(e,m,c,i,o,d,u,$,r,l),f=m.__e,m.ref&&c.ref!=m.ref&&(c.ref&&An(c.ref,null,m),l.push(m.ref,m.__c||f,m)),h==null&&f!=null&&(h=f),4&m.__u?($=ca(m,$,e),c.__e&&(c.__e=null)):typeof m.type=="function"&&C!==void 0?$=C:f&&($=f.nextSibling),m.__u&=-7);return a.__e=h,$}function Xs(e,n,a,s,i){var o,d,u,$,r,l=a.length,p=l,c=0;for(e.__k=new Array(i),o=0;o<i;o++)(d=n[o])!=null&&typeof d!="boolean"&&typeof d!="function"?(typeof d=="string"||typeof d=="number"||typeof d=="bigint"||d.constructor==String?d=e.__k[o]=Vt(null,d,null,null,null):Kt(d)?d=e.__k[o]=Vt(St,{children:d},null,null,null):d.constructor===void 0&&d.__b>0?d=e.__k[o]=Vt(d.type,d.props,d.key,d.ref?d.ref:null,d.__v):e.__k[o]=d,$=o+c,d.__=e,d.__b=e.__b+1,u=null,(r=d.__i=Zs(d,a,$,p))!=-1&&(p--,(u=a[r])&&(u.__u|=2)),u==null||u.__v==null?(r==-1&&(i>l?c--:i<l&&c++),typeof d.type!="function"&&(d.__u|=4)):r!=$&&(r==$-1?c--:r==$+1?c++:(r>$?c--:c++,d.__u|=4))):e.__k[o]=null;if(p)for(o=0;o<l;o++)(u=a[o])!=null&&!(2&u.__u)&&(u.__e==s&&(s=tt(u)),ma(u,u));return s}function ca(e,n,a){var s,i;if(typeof e.type=="function"){for(s=e.__k,i=0;s&&i<s.length;i++)s[i]&&(s[i].__=e,n=ca(s[i],n,a));return n}e.__e!=n&&(n&&e.type&&!n.parentNode&&(n=tt(e)),n=a.insertBefore(e.__e,n||null));do n=n&&n.nextSibling;while(n!=null&&n.nodeType==8);return n}function Zs(e,n,a,s){var i,o,d,u=e.key,$=e.type,r=n[a],l=r!=null&&(2&r.__u)==0;if(r===null&&u==null||l&&u==r.key&&$==r.type)return a;if(s>(l?1:0)){for(i=a-1,o=a+1;i>=0||o<n.length;)if((r=n[d=i>=0?i--:o++])!=null&&!(2&r.__u)&&u==r.key&&$==r.type)return d}return-1}function ta(e,n,a){n[0]=="-"?e.setProperty(n,a??""):e[n]=a==null?"":typeof a!="number"||Qs.test(n)?a:a+"px"}function Ft(e,n,a,s,i){var o,d;e:if(n=="style")if(typeof a=="string")e.style.cssText=a;else{if(typeof s=="string"&&(e.style.cssText=s=""),s)for(n in s)a&&n in a||ta(e.style,n,"");if(a)for(n in a)s&&a[n]==s[n]||ta(e.style,n,a[n])}else if(n[0]=="o"&&n[1]=="n")o=n!=(n=n.replace(oa,"$1")),d=n.toLowerCase(),n=d in e||n=="onFocusOut"||n=="onFocusIn"?d.slice(2):n.slice(2),e.l||(e.l={}),e.l[n+o]=a,a?s?a[Ct]=s[Ct]:(a[Ct]=_n,e.addEventListener(n,o?kn:xn,o)):e.removeEventListener(n,o?kn:xn,o);else{if(i=="http://www.w3.org/2000/svg")n=n.replace(/xlink(H|:h)/,"h").replace(/sName$/,"s");else if(n!="width"&&n!="height"&&n!="href"&&n!="list"&&n!="form"&&n!="tabIndex"&&n!="download"&&n!="rowSpan"&&n!="colSpan"&&n!="role"&&n!="popover"&&n in e)try{e[n]=a??"";break e}catch{}typeof a=="function"||(a==null||a===!1&&n[4]!="-"?e.removeAttribute(n):e.setAttribute(n,n=="popover"&&a==1?"":a))}}function na(e){return function(n){if(this.l){var a=this.l[n.type+e];if(n[Ot]==null)n[Ot]=_n++;else if(n[Ot]<a[Ct])return;return a(X.event?X.event(n):n)}}}function Sn(e,n,a,s,i,o,d,u,$,r){var l,p,c,m,f,h,C,A,k,R,L,N,G,J,ve,Z,U=n.type;if(n.constructor!==void 0)return null;128&a.__u&&($=!!(32&a.__u),o=[u=n.__e=a.__e]),(l=X.__b)&&l(n);e:if(typeof U=="function"){p=d.length;try{if(k=n.props,R=U.prototype&&U.prototype.render,L=(l=U.contextType)&&s[l.__c],N=l?L?L.props.value:l.__:s,a.__c?A=(c=n.__c=a.__c).__=c.__E:(R?n.__c=c=new U(k,N):(n.__c=c=new Ut(k,N),c.constructor=U,c.render=ti),L&&L.sub(c),c.state||(c.state={}),c.__n=s,m=c.__d=!0,c.__h=[],c._sb=[]),R&&c.__s==null&&(c.__s=c.state),R&&U.getDerivedStateFromProps!=null&&(c.__s==c.state&&(c.__s=Ee({},c.__s)),Ee(c.__s,U.getDerivedStateFromProps(k,c.__s))),f=c.props,h=c.state,c.__v=n,m)R&&U.getDerivedStateFromProps==null&&c.componentWillMount!=null&&c.componentWillMount(),R&&c.componentDidMount!=null&&c.__h.push(c.componentDidMount);else{if(R&&U.getDerivedStateFromProps==null&&k!==f&&c.componentWillReceiveProps!=null&&c.componentWillReceiveProps(k,N),n.__v==a.__v||!c.__e&&c.shouldComponentUpdate!=null&&c.shouldComponentUpdate(k,c.__s,N)===!1){n.__v!=a.__v&&(c.props=k,c.state=c.__s,c.__d=!1),n.__e=a.__e,n.__k=a.__k,n.__k.some(function(ge){ge&&(ge.__=n)}),Gt.push.apply(c.__h,c._sb),c._sb=[],c.__h.length&&d.push(c),u=tt(a);break e}c.componentWillUpdate!=null&&c.componentWillUpdate(k,c.__s,N),R&&c.componentDidUpdate!=null&&c.__h.push(function(){c.componentDidUpdate(f,h,C)})}if(c.context=N,c.props=k,c.__P=e,c.__e=!1,G=X.__r,J=0,R)c.state=c.__s,c.__d=!1,G&&G(n),l=c.render(c.props,c.state,c.context),Gt.push.apply(c.__h,c._sb),c._sb=[];else do c.__d=!1,G&&G(n),l=c.render(c.props,c.state,c.context),c.state=c.__s;while(c.__d&&++J<25);c.state=c.__s,c.getChildContext!=null&&(s=Ee(Ee({},s),c.getChildContext())),R&&!m&&c.getSnapshotBeforeUpdate!=null&&(C=c.getSnapshotBeforeUpdate(f,h)),ve=l!=null&&l.type===St&&l.key==null?pa(l.props.children):l,u=da(e,Kt(ve)?ve:[ve],n,a,s,i,o,d,u,$,r),c.base=n.__e,n.__u&=-161,c.__h.length&&d.push(c),A&&(c.__E=c.__=null)}catch(ge){if(d.length=p,n.__v=null,$||o!=null){if(ge.then){for(n.__u|=$?160:128;u&&u.nodeType==8&&u.nextSibling;)u=u.nextSibling;o!=null&&(o[o.indexOf(u)]=null),n.__e=u}else if(o!=null)for(Z=o.length;Z--;)Cn(o[Z])}else n.__e=a.__e;n.__k==null&&(n.__k=a.__k||[]),ge.then||ua(n),X.__e(ge,n,a)}}else o==null&&n.__v==a.__v?(n.__k=a.__k,n.__e=a.__e):u=n.__e=ei(a.__e,n,a,s,i,o,d,$,r);return(l=X.diffed)&&l(n),128&n.__u?void 0:u}function ua(e){e&&(e.__c&&(e.__c.__e=!0),e.__k&&e.__k.some(ua))}function $a(e,n,a){for(var s=0;s<a.length;s++)An(a[s],a[++s],a[++s]);X.__c&&X.__c(n,e),e.some(function(i){try{e=i.__h,i.__h=[],e.some(function(o){o.call(i)})}catch(o){X.__e(o,i.__v)}})}function pa(e){return typeof e!="object"||e==null||e.__b>0?e:Kt(e)?e.map(pa):e.constructor!==void 0?null:Ee({},e)}function ei(e,n,a,s,i,o,d,u,$){var r,l,p,c,m,f,h,C=a.props||Ht,A=n.props,k=n.type;if(k=="svg"?i="http://www.w3.org/2000/svg":k=="math"?i="http://www.w3.org/1998/Math/MathML":i||(i="http://www.w3.org/1999/xhtml"),o!=null){for(r=0;r<o.length;r++)if((m=o[r])&&"setAttribute"in m==!!k&&(k?m.localName==k:m.nodeType==3)){e=m,o[r]=null;break}}if(e==null){if(k==null)return document.createTextNode(A);e=document.createElementNS(i,k,A.is&&A),u&&(X.__m&&X.__m(n,o),u=!1),o=null}if(k==null)C===A||u&&e.data==A||(e.data=A);else{if(o=k=="textarea"&&A.defaultValue!=null?null:o&&Wt.call(e.childNodes),!u&&o!=null)for(C={},r=0;r<e.attributes.length;r++)C[(m=e.attributes[r]).name]=m.value;for(r in C)m=C[r],r=="dangerouslySetInnerHTML"?p=m:r=="children"||r in A||r=="value"&&"defaultValue"in A||r=="checked"&&"defaultChecked"in A||Ft(e,r,null,m,i);for(r in A)m=A[r],r=="children"?c=m:r=="dangerouslySetInnerHTML"?l=m:r=="value"?f=m:r=="checked"?h=m:u&&typeof m!="function"||C[r]===m||Ft(e,r,m,C[r],i);if(l)u||p&&(l.__html==p.__html||l.__html==e.innerHTML)||(e.innerHTML=l.__html),n.__k=[];else if(p&&(e.innerHTML=""),da(n.type=="template"?e.content:e,Kt(c)?c:[c],n,a,s,k=="foreignObject"?"http://www.w3.org/1999/xhtml":i,o,d,o?o[0]:a.__k&&tt(a,0),u,$),o!=null)for(r=o.length;r--;)Cn(o[r]);u&&k!="textarea"||(r="value",k=="progress"&&f==null?e.removeAttribute("value"):f!=null&&(f!==e[r]||k=="progress"&&!f||k=="option"&&f!=C[r])&&Ft(e,r,f,C[r],i),r="checked",h!=null&&h!=e[r]&&Ft(e,r,h,C[r],i))}return e}function An(e,n,a){try{if(typeof e=="function"){var s=typeof e.__u=="function";s&&e.__u(),s&&n==null||(e.__u=e(n))}else e.current=n}catch(i){X.__e(i,a)}}function ma(e,n,a){var s,i;if(X.unmount&&X.unmount(e),(s=e.ref)&&(s.current&&s.current!=e.__e||An(s,null,n)),(s=e.__c)!=null){if(s.componentWillUnmount)try{s.componentWillUnmount()}catch(o){X.__e(o,n)}s.base=s.__P=s.__n=null}if(s=e.__k)for(i=0;i<s.length;i++)s[i]&&ma(s[i],n,a||typeof e.type!="function");a||Cn(e.__e),e.__c=e.__=e.__e=void 0}function ti(e,n,a){return this.constructor(e,a)}function at(e,n,a){var s,i,o,d;n==document&&(n=document.documentElement),X.__&&X.__(e,n),i=(s=typeof a=="function")?null:a&&a.__k||n.__k,o=[],d=[],Sn(n,e=(!s&&a||n).__k=nt(St,null,[e]),i||Ht,Ht,n.namespaceURI,!s&&a?[a]:i?null:n.firstChild?Wt.call(n.childNodes):null,o,!s&&a?a:i?i.__e:n.firstChild,s,d),$a(o,e,d),e.props.children=null}function va(e){function n(a){var s,i;return this.getChildContext||(s=new Set,(i={})[n.__c]=this,this.getChildContext=function(){return i},this.componentWillUnmount=function(){s=null},this.shouldComponentUpdate=function(o){this.props.value!=o.value&&s.forEach(function(d){d.__e=!0,wn(d)})},this.sub=function(o){s.add(o);var d=o.componentWillUnmount;o.componentWillUnmount=function(){s&&s.delete(o),d&&d.call(o)}}),a.children}return n.__c="__cC"+ra++,n.__=e,n.Provider=n.__l=(n.Consumer=function(a,s){return a.children(s)}).contextType=n,n}Wt=Gt.slice,X={__e:function(e,n,a,s){for(var i,o,d;n=n.__;)if((i=n.__c)&&!i.__)try{if((o=i.constructor)&&o.getDerivedStateFromError!=null&&(i.setState(o.getDerivedStateFromError(e)),d=i.__d),i.componentDidCatch!=null&&(i.componentDidCatch(e,s||{}),d=i.__d),d)return i.__E=i}catch(u){e=u}throw e}},aa=0,Ks=function(e){return e!=null&&e.constructor===void 0},Ut.prototype.setState=function(e,n){var a;a=this.__s!=null&&this.__s!=this.state?this.__s:this.__s=Ee({},this.state),typeof e=="function"&&(e=e(Ee({},a),this.props)),e&&Ee(a,e),e!=null&&this.__v&&(n&&this._sb.push(n),wn(this))},Ut.prototype.forceUpdate=function(e){this.__v&&(this.__e=!0,e&&this.__h.push(e),wn(this))},Ut.prototype.render=St,Fe=[],sa=typeof Promise=="function"?Promise.prototype.then.bind(Promise.resolve()):setTimeout,ia=function(e,n){return e.__v.__b-n.__v.__b},Jt.__r=0,hn=Math.random().toString(8),Ot="__d"+hn,Ct="__a"+hn,oa=/(PointerCapture)$|Capture$/i,_n=0,xn=na(!1),kn=na(!0),ra=0;var dt,ae,Mn,ba,At=0,_a=[],le=X,fa=le.__b,ga=le.__r,ya=le.diffed,ha=le.__c,xa=le.unmount,ka=le.__;function Yt(e,n){le.__h&&le.__h(ae,e,At||n),At=0;var a=ae.__H||(ae.__H={__:[],__h:[]});return e>=a.__.length&&a.__.push({}),a.__[e]}function y(e){return At=1,ni(Aa,e)}function ni(e,n,a){var s=Yt(dt++,2);if(s.t=e,!s.__c&&(s.__=[a?a(n):Aa(void 0,n),function(u){var $=s.__N?s.__N[0]:s.__[0],r=s.t($,u);$!==r&&(s.__N=[r,s.__[1]],s.__c.setState({}))}],s.__c=ae,!ae.__f)){var i=function(u,$,r){if(!s.__c.__H)return!0;var l=!1,p=s.__c.props!==u;if(s.__c.__H.__.some(function(m){if(m.__N){l=!0;var f=m.__[0];m.__=m.__N,m.__N=void 0,f!==m.__[0]&&(p=!0)}}),o){var c=o.call(this,u,$,r);return l?c||p:c}return!l||p};ae.__f=!0;var o=ae.shouldComponentUpdate,d=ae.componentWillUpdate;ae.componentWillUpdate=function(u,$,r){if(this.__e){var l=o;o=void 0,i(u,$,r),o=l}d&&d.call(this,u,$,r)},ae.shouldComponentUpdate=i}return s.__N||s.__}function H(e,n){var a=Yt(dt++,3);!le.__s&&Sa(a.__H,n)&&(a.__=e,a.u=n,ae.__H.__h.push(a))}function st(e){return At=5,it(function(){return{current:e}},[])}function it(e,n){var a=Yt(dt++,7);return Sa(a.__H,n)&&(a.__=e(),a.__H=n,a.__h=e),a.__}function zn(e,n){return At=8,it(function(){return e},n)}function Ca(e){var n=ae.context[e.__c],a=Yt(dt++,9);return a.c=e,n?(a.__==null&&(a.__=!0,n.sub(ae)),n.props.value):e.__}function ai(){for(var e;e=_a.shift();){var n=e.__H;if(e.__P&&n)try{n.__h.some(Qt),n.__h.some(Tn),n.__h=[]}catch(a){n.__h=[],le.__e(a,e.__v)}}}le.__b=function(e){ae=null,fa&&fa(e)},le.__=function(e,n){e&&n.__k&&n.__k.__m&&(e.__m=n.__k.__m),ka&&ka(e,n)},le.__r=function(e){ga&&ga(e),dt=0;var n=(ae=e.__c).__H;n&&(Mn===ae?(n.__h=[],ae.__h=[],n.__.some(function(a){a.__N&&(a.__=a.__N),a.u=a.__N=void 0})):(n.__h.some(Qt),n.__h.some(Tn),n.__h=[],dt=0)),Mn=ae},le.diffed=function(e){ya&&ya(e);var n=e.__c;n&&n.__H&&(n.__H.__h.length&&(_a.push(n)!==1&&ba===le.requestAnimationFrame||((ba=le.requestAnimationFrame)||si)(ai)),n.__H.__.some(function(a){a.u&&(a.__H=a.u,a.u=void 0)})),Mn=ae=null},le.__c=function(e,n){n.some(function(a){try{a.__h.some(Qt),a.__h=a.__h.filter(function(s){return!s.__||Tn(s)})}catch(s){n.some(function(i){i.__h&&(i.__h=[])}),n=[],le.__e(s,a.__v)}}),ha&&ha(e,n)},le.unmount=function(e){xa&&xa(e);var n,a=e.__c;a&&a.__H&&(a.__H.__.some(function(s){try{Qt(s)}catch(i){n=i}}),a.__H=void 0,n&&le.__e(n,a.__v))};var wa=typeof requestAnimationFrame=="function";function si(e){var n,a=function(){clearTimeout(s),wa&&cancelAnimationFrame(n),setTimeout(e)},s=setTimeout(a,35);wa&&(n=requestAnimationFrame(a))}function Qt(e){var n=ae,a=e.__c;typeof a=="function"&&(e.__c=void 0,a()),ae=n}function Tn(e){var n=ae;e.__c=e.__(),ae=n}function Sa(e,n){return!e||e.length!==n.length||n.some(function(a,s){return a!==e[s]})}function Aa(e,n){return typeof n=="function"?n(e):n}var Ta=function(e,n,a,s){var i;n[0]=0;for(var o=1;o<n.length;o++){var d=n[o++],u=n[o]?(n[0]|=d?1:2,a[n[o++]]):n[++o];d===3?s[0]=u:d===4?s[1]=Object.assign(s[1]||{},u):d===5?(s[1]=s[1]||{})[n[++o]]=u:d===6?s[1][n[++o]]+=u+"":d?(i=e.apply(u,Ta(e,u,a,["",null])),s.push(i),u[0]?n[0]|=2:(n[o-2]=0,n[o]=i)):s.push(u)}return s},Ma=new Map;function ct(e){var n=Ma.get(this);return n||(n=new Map,Ma.set(this,n)),(n=Ta(this,n.get(e)||(n.set(e,n=function(a){for(var s,i,o=1,d="",u="",$=[0],r=function(c){o===1&&(c||(d=d.replace(/^\s*\n\s*|\s*\n\s*$/g,"")))?$.push(0,c,d):o===3&&(c||d)?($.push(3,c,d),o=2):o===2&&d==="..."&&c?$.push(4,c,0):o===2&&d&&!c?$.push(5,0,!0,d):o>=5&&((d||!c&&o===5)&&($.push(o,0,d,i),o=6),c&&($.push(o,c,0,i),o=6)),d=""},l=0;l<a.length;l++){l&&(o===1&&r(),r(l));for(var p=0;p<a[l].length;p++)s=a[l][p],o===1?s==="<"?(r(),$=[$],o=3):d+=s:o===4?d==="--"&&s===">"?(o=1,d=""):d=s+d[0]:u?s===u?u="":d+=s:s==='"'||s==="'"?u=s:s===">"?(r(),o=1):o&&(s==="="?(o=5,i=d,d=""):s==="/"&&(o<5||a[l][p+1]===">")?(r(),o===3&&($=$[0]),o=$,($=$[0]).push(2,0,o),o=0):s===" "||s==="	"||s===`
`||s==="\r"?(r(),o=2):d+=s),o===3&&d==="!--"&&(o=4,$=$[0])}return r(),$}(e)),n),arguments,[])).length>1?n:n[0]}var Oe=typeof window<"u"&&typeof window.GetParentResourceName=="function",za=Oe?window.GetParentResourceName():"orion_irs",Dn="orion.token",ut={get token(){try{return sessionStorage.getItem(Dn)||""}catch{return""}},set token(e){try{e?sessionStorage.setItem(Dn,e):sessionStorage.removeItem(Dn)}catch{}}},Da=Oe?"":location.pathname.replace(/\/[^/]*$/,"").replace(/\/$/,""),je=class extends Error{constructor(n,a){super(n),this.code=a}},Xt=new Set,Ra=e=>(Xt.add(e),()=>Xt.delete(e));async function S(e,n={}){let a;try{if(Oe)a=await(await fetch(`https://${za}/rpc`,{method:"POST",headers:{"Content-Type":"application/json; charset=UTF-8"},body:JSON.stringify({method:e,params:n})})).json();else{let s=await fetch(`${Da}/api/orion/rpc`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${ut.token}`},body:JSON.stringify({method:e,params:n})});if(s.status===401)throw ut.token="",Xt.forEach(i=>i()),new je("Session expirée, reconnectez-vous.","auth");a=await s.json()}}catch(s){throw s instanceof je?s:new je(Oe?"Pas de réponse du serveur.":"Serveur injoignable.","network")}if(!a)throw new je("Pas de réponse du serveur.","network");if(a.error)throw new je(a.error,a.code);return a.data}async function Mt(e,n={}){if(!Oe)return null;try{return await(await fetch(`https://${za}/${e}`,{method:"POST",headers:{"Content-Type":"application/json; charset=UTF-8"},body:JSON.stringify(n)})).json()}catch{return null}}async function Ia(e,n){let a=await fetch(`${Da}/api/orion/auth/login`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({handle:e,password:n})}),s=await a.json().catch(()=>({}));if(!a.ok||!s.token)throw new je(s.error||"Identifiants incorrects.","auth");return ut.token=s.token,s}function Ea(){ut.token="",Xt.forEach(e=>e())}var Rn=ct.bind(nt),In={x:"M6 6l12 12M18 6 6 18",check:"m5 12 5 5 9-10",plus:"M12 5v14M5 12h14",minus:"M5 12h14",search:"M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM20 20l-4-4",inbox:"M4 13l2-8h12l2 8M4 13v6h16v-6M4 13h5l1 2h4l1-2h5",folder:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",file:"M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6",doc:"M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5",pen:"M4 20h4L19 9l-4-4L4 16zM13 7l4 4",user:"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6",users:"M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.5a3 3 0 0 1 0 6M18 14.5c2 .6 3.5 2.3 3.5 5",building:"M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5M9 10h.01M15 10h.01M9 13h.01M15 13h.01",bank:"M3 10h18L12 4zM5 10v8M9 10v8M15 10v8M19 10v8M3 20h18",chart:"M4 20V10M10 20V4M16 20v-7M22 20H2",trend:"M3 17l6-6 4 4 8-8M15 7h6v6",shield:"M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",seal:"M12 2l2.4 2.1 3.2-.4.9 3.1 2.8 1.6-1.2 3 1.2 3-2.8 1.6-.9 3.1-3.2-.4L12 22l-2.4-2.1-3.2.4-.9-3.1-2.8-1.6 1.2-3-1.2-3 2.8-1.6.9-3.1 3.2.4z",scale:"M12 3v18M5 21h14M4 8h16M7 8l-3 7h6zM17 8l-3 7h6z",coins:"M9 8c3.9 0 7-1.3 7-3s-3.1-3-7-3-7 1.3-7 3 3.1 3 7 3zM2 5v4c0 1.7 3.1 3 7 3M2 9v4c0 1.7 3.1 3 7 3M2 13v4c0 1.7 3.1 3 7 3M15 12c3.9 0 7-1.3 7-3M22 9v10c0 1.7-3.1 3-7 3s-7-1.3-7-3v-6",receipt:"M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3",calendar:"M4 6h16v15H4zM4 10h16M8 3v5M16 3v5",clock:"M12 7v5l3 2M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z",bell:"M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0",mail:"M3 6h18v12H3zM3 7l9 7 9-7",chat:"M4 4h16v12H7l-3 3z",note:"M5 3h10l4 4v14H5zM15 3v4h4M8 12h8M8 16h6",pin:"M12 21s-7-6.2-7-12a7 7 0 1 1 14 0c0 5.8-7 12-7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",lock:"M6 11h12v10H6zM8 11V7a4 4 0 1 1 8 0v4",unlock:"M6 11h12v10H6zM8 11V7a4 4 0 0 1 7.5-2",eye:"M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",eyeOff:"M3 3l18 18M10.6 10.6a3 3 0 0 0 4.2 4.2M9.9 5.2A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7c1.6 0 3-.4 4.3-1",monitor:"M3 4h18v12H3zM8 20h8M12 16v4",tablet:"M6 2h12a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2",settings:"M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",power:"M12 3v9M6.3 6.3a8 8 0 1 0 11.4 0",logout:"M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11",home:"M3 11 12 4l9 7v9H3zM9 20v-6h6v6",grid:"M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",menu:"M4 6h16M4 12h16M4 18h16",back:"M15 6l-6 6 6 6",next:"M9 6l6 6-6 6",down:"M6 9l6 6 6-6",up:"M6 15l6-6 6 6",max:"M5 5h14v14H5z",min:"M5 18h14",restore:"M8 8h11v11H8zM5 16V5h11",alert:"M12 3 2 21h20zM12 10v4M12 17h.01",info:"M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 11v5M12 8h.01",flag:"M5 21V4M5 4h11l-2 4 2 4H5",link:"M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1",download:"M12 3v12M7 10l5 5 5-5M4 21h16",upload:"M12 21V9M7 14l5-5 5 5M4 3h16",print:"M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z",trash:"M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14",refresh:"M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7",send:"M4 12 20 4l-6 16-3-7z",star:"M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",target:"M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zM12 12h.01",magnifier:"M10 4a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM21 21l-6.5-6.5M8 10h4M10 8v4",briefcase:"M3 8h18v12H3zM8 8V5h8v3M3 13h18",wifi:"M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01",wifiOff:"M3 3l18 18M8.5 16a5 5 0 0 1 7 0M5 12.5a10 10 0 0 1 5-2.7M2 9a15 15 0 0 1 5.5-3.3M14 9.6a10 10 0 0 1 5 2.9M17.5 6.2A15 15 0 0 1 22 9M12 19.5h.01",network:"M12 3v6M5 21v-4h14v4M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 15v2",cast:"M3 8V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6M3 12a8 8 0 0 1 8 8M3 16a4 4 0 0 1 4 4M3 20h.01",megaphone:"M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1zM17 9a4 4 0 0 1 0 6",hand:"M8 13V5a1.5 1.5 0 0 1 3 0v6M11 10V4a1.5 1.5 0 0 1 3 0v6M14 10V5.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7 6 6 0 0 1-5-3l-2.6-4.4a1.5 1.5 0 0 1 2.6-1.5L8 15",gavel:"M14 4l6 6M4 20l8-8M11 7l6 6M9 9l6-6 6 6-6 6zM3 21h8",tasks:"M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"};function ee({name:e,size:n=18,stroke:a=1.8,style:s,title:i}){let o=In[e]||In.info;return Rn`<svg viewBox="0 0 24 24" width=${n} height=${n} fill="none" stroke="currentColor" stroke-width=${a}
    stroke-linecap="round" stroke-linejoin="round" style=${s} aria-hidden=${i?void 0:"true"}>${i?Rn`<title>${i}</title>`:null}<path d=${o} /></svg>`}var Xo=Object.keys(In);function be({size:e=34,text:n="GOVERNMENT OF SAN ANDREAS"}){let a="sealpath"+e;return Rn`<svg class="seal" viewBox="0 0 100 100" width=${e} height=${e} aria-hidden="true">
    <circle cx="50" cy="50" r="48" fill="#0B1628" stroke="#D4AF37" stroke-width="2.5" />
    <circle cx="50" cy="50" r="38" fill="none" stroke="#D4AF37" stroke-width="1" />
    <defs><path id=${a} d="M50,50 m-42,0 a42,42 0 1,1 84,0 a42,42 0 1,1 -84,0" /></defs>
    <text font-size="7.2" fill="#D4AF37" font-family="Georgia,serif" letter-spacing="1.6"><textPath href=${"#"+a}>${n} • DEPT. OF FINANCE •</textPath></text>
    <path d="M50 24 l5 10 11 1.6-8 7.8 1.9 11L50 49.2 40.1 54.4 42 43.4l-8-7.8L45 34z" fill="#D4AF37" />
    <path d="M30 62h40M33 67h34M36 72h28" stroke="#D4AF37" stroke-width="2.2" stroke-linecap="round" />
  </svg>`}var se=ct.bind(nt),$t=["var(--c1)","var(--c2)","var(--c3)","var(--c4)","var(--c5)","var(--c6)"],En=new Intl.NumberFormat("fr-FR",{maximumFractionDigits:1}),Zt=e=>{let n=Math.abs(e);return n>=1e6?En.format(e/1e6)+" M":n>=1e3?En.format(e/1e3)+" k":En.format(e)};function ii(e,n,a=4){e===n&&(n=e+1);let s=n-e,i=s/a,o=10**Math.floor(Math.log10(i)),d=[1,2,2.5,5,10].map(l=>l*o).find(l=>s/l<=a)||10*o,u=Math.floor(e/d)*d,$=Math.ceil(n/d)*d,r=[];for(let l=u;l<=$+d/2;l+=d)r.push(+l.toFixed(10));return r}function de({labels:e=[],series:n=[],height:a=220,format:s=Zt,zero:i=!0}){let[o,d]=y(null),u=640,$=a,r=52,l=12,p=12,c=26,m=n.flatMap(L=>L.values).filter(Number.isFinite);if(!m.length||e.length<1)return se`<div class="empty">Pas encore de données.</div>`;let f=ii(i?Math.min(0,...m):Math.min(...m),Math.max(...m)),h=f[0],C=f[f.length-1],A=L=>r+(e.length===1?(u-r-l)/2:L/(e.length-1)*(u-r-l)),k=L=>p+(1-(L-h)/(C-h||1))*($-p-c),R=Math.ceil(e.length/8);return se`<div style="position:relative">
    <svg viewBox=${`0 0 ${u} ${$}`} width="100%" style="display:block" onMouseLeave=${()=>d(null)}>
      ${f.map(L=>se`<g><line x1=${r} x2=${u-l} y1=${k(L)} y2=${k(L)} stroke="var(--line)" /><text x=${r-6} y=${k(L)+4} text-anchor="end" font-size="10.5" fill="var(--faint)">${Zt(L)}</text></g>`)}
      ${e.map((L,N)=>N%R===0?se`<text x=${A(N)} y=${$-7} text-anchor="middle" font-size="10.5" fill="var(--faint)">${L}</text>`:null)}
      ${n.map((L,N)=>{let G=L.values.map((J,ve)=>Number.isFinite(J)?`${A(ve)},${k(J)}`:null).filter(Boolean).join(" ");return se`<polyline points=${G} fill="none" stroke=${L.color||$t[N%6]} stroke-width="2" stroke-dasharray=${L.dashed?"5 4":""} stroke-linejoin="round" />`})}
      ${o!==null?se`<line x1=${A(o)} x2=${A(o)} y1=${p} y2=${$-c} stroke="var(--line-strong)" />`:null}
      ${o!==null?n.map((L,N)=>Number.isFinite(L.values[o])?se`<circle cx=${A(o)} cy=${k(L.values[o])} r="3.5" fill=${L.color||$t[N%6]} />`:null):null}
      ${e.map((L,N)=>se`<rect x=${A(N)-(u-r-l)/Math.max(1,e.length-1)/2} y=${p} width=${(u-r-l)/Math.max(1,e.length-1)} height=${$-p-c} fill="transparent" onMouseEnter=${()=>d(N)} />`)}
    </svg>
    ${n.length>1?se`<div class="row wrap" style="gap:14px;font-size:12px;margin-top:4px">${n.map((L,N)=>se`<span class="row" style="gap:6px"><i style=${`width:12px;height:3px;background:${L.color||$t[N%6]};display:inline-block`}></i>${L.label}</span>`)}</div>`:null}
    ${o!==null?se`<div class="card" style=${"position:absolute;top:0;right:0;padding:6px 10px;font-size:12px;pointer-events:none"}>
      <div class="faint">${e[o]}</div>${n.map(L=>se`<div>${L.label} : <b class="num">${Number.isFinite(L.values[o])?s(L.values[o]):"—"}</b></div>`)}</div>`:null}
  </div>`}function Ve({items:e=[],format:n=Zt,max:a}){if(!e.length)return se`<div class="empty">Pas encore de données.</div>`;let s=a||Math.max(...e.map(i=>Math.abs(i.value)||0))||1;return se`<div class="col" style="gap:7px">${e.map((i,o)=>se`<div>
    <div class="row between" style="font-size:12.5px"><span class="ellipsis">${i.label}</span><span class="num">${n(i.value)}${i.note?se` <span class="faint">${i.note}</span>`:null}</span></div>
    <div style="height:7px;background:var(--bg-2);border-radius:4px;overflow:hidden"><div style=${`height:100%;width:${Math.max(1,Math.abs(i.value)/s*100)}%;background:${i.color||(i.value<0?"var(--bad)":$t[o%6])}`}></div></div>
  </div>`)}</div>`}function Tt({items:e=[],size:n=150,format:a=Zt}){let s=e.reduce((d,u)=>d+Math.max(0,u.value||0),0);if(!s)return se`<div class="empty">Pas encore de données.</div>`;let i=0,o=15.915;return se`<div class="row" style="gap:16px;align-items:center">
    <svg viewBox="0 0 42 42" width=${n} height=${n}>${e.map((d,u)=>{let $=Math.max(0,d.value)/s*100,r=25-i;return i+=$,se`<circle cx="21" cy="21" r=${o} fill="none" stroke=${$t[u%6]} stroke-width="6" stroke-dasharray=${`${$} ${100-$}`} stroke-dashoffset=${r}><title>${d.label} : ${a(d.value)}</title></circle>`})}</svg>
    <div class="col" style="gap:4px;font-size:12.5px">${e.map((d,u)=>se`<span class="row" style="gap:7px"><i style=${`width:10px;height:10px;border-radius:2px;background:${$t[u%6]};display:inline-block`}></i>${d.label} <b class="num">${Math.round(d.value/s*100)} %</b></span>`)}</div>
  </div>`}function zt({value:e=0,label:n="",invert:a=!1,size:s=120}){let i=Math.max(0,Math.min(100,Number(e)||0)),o=a?100-i:i,d=o>=75?"var(--ok)":o>=50?"var(--warn)":"var(--bad)",u=i/100*Math.PI,$=40,r=50-$*Math.cos(u),l=50-$*Math.sin(u);return se`<svg viewBox="0 0 100 60" width=${s} height=${s*.6}>
    <path d="M10 50 A40 40 0 0 1 90 50" fill="none" stroke="var(--bg-2)" stroke-width="9" stroke-linecap="round" />
    <path d=${`M10 50 A40 40 0 0 1 ${r.toFixed(2)} ${l.toFixed(2)}`} fill="none" stroke=${d} stroke-width="9" stroke-linecap="round" />
    <text x="50" y="47" text-anchor="middle" font-size="17" font-weight="700" fill="var(--text)">${Math.round(i)}</text>
    ${n?se`<text x="50" y="58" text-anchor="middle" font-size="7.5" fill="var(--faint)">${n}</text>`:null}
  </svg>`}var t=ct.bind(nt);var oi=new Intl.NumberFormat("fr-FR"),x=e=>e==null||Number.isNaN(Number(e))?"—":`${oi.format(Math.round(Number(e)))} $`,Ce=(e,n=0)=>e==null||Number.isNaN(Number(e))?"—":new Intl.NumberFormat("fr-FR",{maximumFractionDigits:n,minimumFractionDigits:n}).format(Number(e)),$e=(e,n=1)=>e==null||!Number.isFinite(Number(e))?"—":`${Ce(Number(e)*100,n)} %`,F=e=>e?new Date(typeof e=="string"&&/^\d{4}-\d{2}-\d{2}$/.test(e)?e+"T12:00:00":Number(e)||e).toLocaleDateString("fr-FR"):"—",E=e=>e?new Date(Number(e)||e).toLocaleString("fr-FR",{dateStyle:"short",timeStyle:"short"}):"—";function ye(e){if(!e)return"—";let n=Math.round((Date.now()-Number(e))/1e3);return n<60?"à l'instant":n<3600?`il y a ${Math.floor(n/60)} min`:n<86400?`il y a ${Math.floor(n/3600)} h`:n<7*86400?`il y a ${Math.floor(n/86400)} j`:F(e)}var te=(...e)=>e.filter(Boolean).join(" "),Ae=va(null),ue=()=>Ca(Ae);function re(e,n){return e?!n||n==="any"||n==="citizen"?!0:Array.isArray(n)?n.some(a=>re(e,a)):n==="boss"?!!e.boss:n==="gov"?!!e.service||e.governor:n==="mcca"?e.mcca||e.governor:n.startsWith("mcca.")?e.governor||e.mcca&&!!(e.perms||{})[n.slice(5)]:n.startsWith("service.")?e.governor||!!e.service&&!!(e.service.perms||{})[n.slice(8)]:n==="staff"?e.mcca||e.judge||e.governor:!!e[n]:!1}function M(e,n={},a=[]){let[s,i]=y({data:null,error:null,loading:!!e}),o=st(0),d=zn(async()=>{if(!e){i({data:null,error:null,loading:!1});return}let u=++o.current;i($=>({...$,loading:!0,error:null}));try{let $=await S(e,n);u===o.current&&i({data:$,error:null,loading:!1})}catch($){u===o.current&&i({data:null,error:$.message||String($),loading:!1})}},[e,JSON.stringify(n)]);return H(()=>{d()},[d,...a]),{...s,reload:d,setData:u=>i($=>({...$,data:typeof u=="function"?u($.data):u}))}}function j(){let[e,n]=y(!1);return[zn(async(s,i)=>{n(!0);try{let o=await s();return i&&pe(i,"ok"),o}catch(o){pe(o.message||String(o),"bad");return}finally{n(!1)}},[]),e]}var en=null;function pe(e,n=""){en&&en({text:e,kind:n,id:Math.random()})}function pt(){let[e,n]=y([]);return H(()=>(en=a=>{n(s=>[...s.slice(-4),a]),setTimeout(()=>n(s=>s.filter(i=>i.id!==a.id)),4200)},()=>{en=null}),[]),t`<div class="toasts">${e.map(a=>t`<div key=${a.id} class=${te("toast",a.kind)}>${a.text}</div>`)}</div>`}function b({kind:e="",size:n="",icon:a,children:s,busy:i,...o}){return t`<button type="button" class=${te("btn",e,n)} disabled=${i||o.disabled} ...${o}>
    ${i?t`<span class="spinner" style="width:13px;height:13px"></span>`:a?t`<${ee} name=${a} />`:null}${s}</button>`}function g({label:e,hint:n,error:a,children:s,style:i}){return t`<div class="field" style=${i}>${e?t`<label>${e}</label>`:null}${s}${a?t`<div class="err">${a}</div>`:n?t`<div class="hint">${n}</div>`:null}</div>`}var T=e=>t`<input class="input" ...${e} />`,K=e=>t`<textarea class="textarea" ...${e}></textarea>`;function I({options:e=[],placeholder:n,...a}){return t`<select class="select" ...${a}>
    ${n!==void 0?t`<option value="">${n}</option>`:null}
    ${e.map(s=>typeof s=="object"?t`<option value=${s.value}>${s.label}</option>`:t`<option value=${s}>${s}</option>`)}
  </select>`}var ie=({label:e,checked:n,onChange:a})=>t`<label class="check"><input type="checkbox" checked=${n} onChange=${s=>a(s.currentTarget.checked)} />${e}</label>`;function v({title:e,actions:n,children:a,class:s,flush:i,style:o}){return t`<section class=${te("card",i&&"flush",s)} style=${o}>
    ${e||n?t`<div class="row between" style=${i?"padding:12px 14px 0":""}><h3 class="card-title" style="margin:0">${e}</h3>${n?t`<div class="row">${n}</div>`:null}</div>`:null}
    ${e||n?t`<div style="height:10px"></div>`:null}
    ${a}
  </section>`}function z({title:e,sub:n,actions:a,children:s}){return t`<div class="page">
    <div class="page-head"><div><h1>${e}</h1>${n?t`<div class="sub">${n}</div>`:null}</div>${a?t`<div class="row wrap">${a}</div>`:null}</div>
    ${s}
  </div>`}function D({label:e,value:n,delta:a,tone:s,hint:i}){return t`<div class="card stat"><div class="l">${e}</div><div class=${te("v",s)}>${n}</div>${a?t`<div class=${te("d",a.tone)}>${a.text}</div>`:null}${i?t`<div class="d faint">${i}</div>`:null}</div>`}var w=({tone:e="",children:n})=>t`<span class=${te("badge",e)}>${n}</span>`;function P({columns:e,rows:n,onRow:a,selected:s,empty:i="Aucun élément.",rowKey:o="id",maxHeight:d}){return!n||!n.length?t`<${B} text=${i} />`:t`<div class="table-wrap" style=${d?`max-height:${d}px`:""}><table class="table">
    <thead><tr>${e.map(u=>t`<th class=${u.num?"num":""} style=${u.width?`width:${u.width}`:""}>${u.label}</th>`)}</tr></thead>
    <tbody>${n.map((u,$)=>t`<tr key=${u[o]??$} class=${te(a&&"click",s&&u[o]===s&&"sel")} onClick=${a?()=>a(u):void 0}>
      ${e.map(r=>t`<td class=${r.num?"num":""}>${r.render?r.render(u):u[r.key]??"—"}</td>`)}
    </tr>`)}</tbody>
  </table></div>`}var B=({text:e="Rien à afficher.",icon:n="inbox"})=>t`<div class="empty"><${ee} name=${n} />${e}</div>`,we=({text:e="Chargement…"})=>t`<div class="loading"><span class="spinner"></span>${e}</div>`,Ue=({error:e,onRetry:n})=>t`<div class="alert bad row between"><span>${e}</span>${n?t`<${b} size="sm" onClick=${n}>Réessayer</${b}>`:null}</div>`;function _({state:e,children:n,empty:a}){return e.loading&&!e.data?t`<${we} />`:e.error?t`<${Ue} error=${e.error} onRetry=${e.reload} />`:a&&(!e.data||Array.isArray(e.data)&&!e.data.length)?t`<${B} text=${a} />`:n(e.data)}function Q({tabs:e,value:n,onChange:a}){return t`<div class="tabs">${e.map(s=>t`<button class=${s.id===n?"on":""} onClick=${()=>a(s.id)}>${s.label}${s.count?t` <span class="badge gold">${s.count}</span>`:null}</button>`)}</div>`}function q({title:e,onClose:n,children:a,footer:s,wide:i}){return H(()=>{let o=d=>{d.key==="Escape"&&n&&n()};return window.addEventListener("keydown",o),()=>window.removeEventListener("keydown",o)},[n]),t`<div class="modal-bg" onMouseDown=${o=>{o.target===o.currentTarget&&n&&n()}}>
    <div class=${te("modal",i&&"wide")}>
      <div class="modal-head"><h2>${e}</h2>${n?t`<${b} kind="ghost" size="sm" icon="x" onClick=${n} />`:null}</div>
      <div class="modal-body">${a}</div>
      ${s?t`<div class="modal-foot">${s}</div>`:null}
    </div></div>`}var tn=null;function O(e,n="",{danger:a=!1,okLabel:s="Confirmer",input:i=null}={}){return new Promise(o=>{tn?tn({title:e,text:n,danger:a,okLabel:s,input:i,resolve:o}):o(window.confirm(e))})}function mt(){let[e,n]=y(null),[a,s]=y("");if(H(()=>(tn=d=>{s(""),n(d)},()=>{tn=null}),[]),!e)return null;let i=d=>{e.resolve(d),n(null)},o=!!e.input;return t`<${q} title=${e.title} onClose=${()=>i(o?null:!1)} footer=${t`
    <${b} onClick=${()=>i(o?null:!1)}>Annuler</${b}>
    <${b} kind=${e.danger?"danger":"primary"} disabled=${o&&e.input.required&&!a.trim()} onClick=${()=>i(o?a.trim():!0)}>${e.okLabel}</${b}>`}>
    ${e.text?t`<div>${e.text}</div>`:null}
    ${o?t`<${g} label=${e.input.label}><${K} value=${a} onInput=${d=>s(d.currentTarget.value)} placeholder=${e.input.placeholder||""} /></${g}>`:null}
  </${q}>`}var Y=({items:e})=>t`<dl class="kv">${e.filter(Boolean).map(([n,a])=>t`<dt>${n}</dt><dd>${a??"—"}</dd>`)}</dl>`;function ne({value:e,onInput:n,placeholder:a="Rechercher…",style:s}){return t`<div style=${`position:relative;${s||""}`}><span style="position:absolute;left:9px;top:8px;opacity:.6"><${ee} name="search" size=${16} /></span>
    <input class="input" style="padding-left:32px" value=${e} onInput=${i=>n(i.currentTarget.value)} placeholder=${a} /></div>`}function V({status:e,map:n}){let s=(n||ri)[e]||[e,""];return t`<${w} tone=${s[1]}>${s[0]}</${w}>`}var ri={draft:["Brouillon",""],submitted:["Déposé","info"],review:["En instruction","gold"],missing:["Pièces manquantes","warn"],accepted:["Accepté","ok"],refused:["Refusé","bad"],closed:["Clos",""],pending:["En attente","warn"],paid:["Payé","ok"],active:["Actif","ok"],expired:["Expiré",""],revoked:["Révoqué","bad"],open:["Ouvert","info"],done:["Terminé","ok"],failed:["Échec","bad"],signed:["Signé","ok"],validated:["Validé","ok"],cancelled:["Annulé",""]};function oe({href:e,children:n}){return e?t`<a href=${e} onClick=${s=>{s.preventDefault(),typeof window.invokeNative=="function"?window.invokeNative("openUrl",e):window.open(e,"_blank","noopener")}} rel="noopener noreferrer">${n||e.replace(/^https:\/\//,"").slice(0,48)}</a>`:"—"}var nn=new Map;function W(e){if(nn.has(e.id))throw new Error(`app déjà enregistrée : ${e.id}`);nn.set(e.id,{devices:["pc","tablet","web"],group:"system",order:50,need:"any",...e})}var ke=e=>nn.get(e),vt={citizen:"Mon espace citoyen",business:"Espace entreprise",service:"Mon service",mcca:"M.C.C.A — Pôle finance",justice:"Justice",gov:"Gouvernement",system:"Système"};function bt(e){return e?[...nn.values()].filter(n=>n.devices.includes(e.device)&&re(e.role,n.need)).sort((n,a)=>n.order-a.order||n.title.localeCompare(a.title)):[]}var ja="Le mot de passe du site se change en jeu (tablette ou poste) : votre personnage y est authentifié par le serveur.";function li(){let e=ue(),[n,a]=y(""),[s,i]=y(""),[o,d]=j(),u=e.device!=="web",$=async()=>{if(n!==s)return o(async()=>{throw new Error("Les deux mots de passe ne correspondent pas.")});let l=await o(()=>S("account.setWebPassword",{password:n}),"Accès au site activé.");return l&&(a(""),i(""),e.refresh&&e.refresh()),l},r=e.role;return t`<${z} title="Mon compte" sub="Compte lié à votre personnage, créé automatiquement.">
    <div class="grid c2">
      <${v} title="Identité">
        <${Y} items=${[["Nom",r.name],["Identifiant du site",t`<code class="mono gold">${e.account.handle}</code>`],["Métier",r.job||"—"],["Grade",r.gradeLabel||"—"],["Habilitations",t`<span class="row wrap" style="gap:5px">${[t`<${w}>Citoyen</${w}>`,r.boss&&t`<${w} tone="info">Direction · ${r.boss.label}</${w}>`,r.service&&t`<${w} tone="gold">${r.service.label}</${w}>`,r.governor&&t`<${w} tone="gold">Gouverneur</${w}>`,r.judge&&t`<${w} tone="info">Magistrat</${w}>`].filter(Boolean)}</span>`]]} />
      </${v}>
      <${v} title="Accès au site web">
        <div class="col">
          <div class=${e.account.webAccess?"alert ok":"alert info"}>${e.account.webAccess?"Accès au site actif.":"L'accès au site n'est pas encore activé."}
            ${" "}Connectez-vous avec l'identifiant <b class="mono">${e.account.handle}</b>.</div>
          ${u?t`
            <${g} label="Nouveau mot de passe" hint="8 caractères minimum. Il remplace l'ancien et déconnecte les autres sessions."><${T} type="password" value=${n} onInput=${l=>a(l.currentTarget.value)} /></${g}>
            <${g} label="Confirmer"><${T} type="password" value=${s} onInput=${l=>i(l.currentTarget.value)} /></${g}>
            <div class="row end">
              ${e.account.webAccess?t`<${b} kind="danger" busy=${d} onClick=${()=>o(()=>S("account.revokeWeb"),"Accès au site révoqué.").then(()=>e.refresh&&e.refresh())}>Révoquer l'accès</${b}>`:null}
              <${b} kind="primary" busy=${d} disabled=${n.length<8} onClick=${$}>${e.account.webAccess?"Changer le mot de passe":"Activer l'accès"}</${b}>
            </div>`:t`<div class="muted">${ja}</div>`}
        </div>
      </${v}>
    </div>
  </${z}>`}function di(){let[e,n]=y(""),a=M("audit.list",{q:e},[e]);return t`<${z} title="Journal d'audit" sub="Toutes les actions sensibles, horodatées." actions=${t`<${ne} value=${e} onInput=${n} />`}>
    <${v} flush><${_} state=${a}>${s=>t`<${P} maxHeight=${640} rows=${s} columns=${[{key:"created_at",label:"Date",render:i=>E(i.created_at),width:"130px"},{key:"actor_name",label:"Agent",render:i=>t`<div>${i.actor_name}</div><div class="faint" style="font-size:11.5px">${i.actor_grade} · ${i.device}</div>`},{key:"action",label:"Action",render:i=>t`<code class="mono">${i.action}</code>`},{key:"target",label:"Cible"},{key:"details",label:"Détails",render:i=>t`<span class="muted" style="font-size:12.5px">${i.details}</span>`}]} />`}</${_}></${v}>
  </${z}>`}W({id:"base.account",title:"Mon compte",icon:"user",group:"system",need:"any",order:900,component:li,size:[760,520]});W({id:"base.audit",title:"Journal d'audit",icon:"clock",group:"system",need:"mcca.logs",devices:["pc","web"],order:910,component:di});var Me=["","lundi","mardi","mercredi","jeudi","vendredi","samedi","dimanche"];var fe=(e,n=0)=>Number.isFinite(Number(e))&&e!==null&&e!==""?Number(e):n;function ci(e,n){e=Math.max(0,Math.floor(fe(e)));let a=0,s=0;for(let i of n||[]){let o=i&&i.upto!==null&&i.upto!==void 0&&i.upto!==""?Number(i.upto):null,d=o===null?e:Math.min(e,o);if(d>s&&(a+=(d-s)*fe(i&&i.rate)/100),o===null||e<=o)break;s=o}return Math.floor(a+.5)}function ft(e,n={},{donationCap:a=.6,linked:s=!1}={}){let i=Math.floor(fe(e.revenue)),o=Math.floor(fe(e.charges)),d=Math.floor(fe(e.nondeductible)),u=Math.floor(fe(e.donation)),$=o-d,r=i-$,l=Math.floor(Math.max(0,r)*fe(a,.6)),p=s?0:Math.max(0,Math.min(u,l)),c=Math.max(0,r-p),m=n.mode==="progressive"?"progressive":"flat",f,h;return m==="progressive"?(f=ci(c,n.brackets),h=c>0?f/c:0):(h=fe(n.rate,.5),f=Math.floor(c*h+.5)),{deductible:$,before:r,cap:l,kept:p,excess:u-p,taxable:c,tax:f,mode:m,rate:Math.round(h*1e6)/1e6,linked:!!s}}function Na(e){if(!e)return 0;let n=e.base_paid?0:Math.max(0,fe(e.tax)+fe(e.surcharge)-fe(e.plan_paid));return Math.max(0,n+fe(e.redress_due))}function La(e,n){if(e)return Array.isArray(e)?e[n-1]:e[n]??e[String(n)]}function Pa({evaded:e,level:n,levels:a,grace:s=!1,recidive:i=!1}){let o=fe(La(a,n));s&&n<=2&&(o=fe(La(a,1)));let d=Math.floor(Math.max(0,e)*o+.5)*(i?2:1);return{rate:o,penalty:d}}function qa(e){let n=0;return(e||[]).map(a=>{let s=a.upto===null||a.upto===void 0||a.upto===""?null:Number(a.upto),i={from:n,to:s,rate:fe(a.rate)};return s!==null&&(n=s),i})}function he(e){let n=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(e||""));return n?`semaine du ${n[3]}/${n[2]}/${n[1]}`:String(e||"—")}var Ba={declared:["À payer","warn"],paying:["Paiement en cours","info"],paid:["Payé","ok"],reset:["Remis à zéro",""],missing:["Non déclaré","bad"]};function Fa(e){return e?e.missing&&e.status!=="reset"?e.status==="paid"?"missing_paid":"missing":e.status:"none"}function Le({kind:e,refId:n,label:a="Projeter",size:s="sm"}){let i=ue(),[o,d]=j();return!i||i.device!=="pc"||!e||!n?null:t`<${b} size=${s} icon="cast" busy=${d} title="Afficher sur l'écran visiteur"
    onClick=${()=>o(()=>S("devices.mirror.project",{kind:e,refId:String(n)}),"Affiché sur l'écran visiteur.")}>${a}</${b}>`}var xe=(e,n=2)=>`${(Math.round((Number(e)||0)*100*10**n)/10**n).toLocaleString("fr-FR")} %`,an=e=>/^\d+$/.test(String(e??"").trim()),ot=e=>e?`${e.slice(8,10)}/${e.slice(5,7)}`:"—";function rt({d:e}){if(!e)return t`<${w} tone="bad">Non déclaré</${w}>`;let n=Fa(e);if(n==="missing")return t`<${w} tone="bad">Non déclaré${Number(e.surcharge)?` · ${x(e.surcharge)}`:""}</${w}>`;if(n==="missing_paid")return t`<${w} tone="warn">Amende payée, à déclarer</${w}>`;let[a,s]=Ba[e.status]||[e.status,""];return t`<span class="row" style="gap:5px">
    <${w} tone=${s}>${e.status==="declared"&&e.base_paid?"Redressement à payer":a}</${w}>
    ${e.procedure_flag?t`<${w} tone="bad">Procédure</${w}>`:null}
    ${e.late?t`<${w} tone="warn">Tardive</${w}>`:null}
  </span>`}function He({s:e,compact:n}){return e?e.mode!=="progressive"?t`<div class="row between"><span>Taux unique sur le bénéfice imposable</span><b class="num gold">${xe(e.rate)}</b></div>`:t`<div class="col" style="gap:6px">
    <${P} rows=${qa(e.brackets).map((a,s)=>({id:s,...a}))} columns=${[{key:"from",label:"Tranche de bénéfice",render:a=>a.to===null?`Au-delà de ${x(a.from)}`:`${x(a.from)} à ${x(a.to)}`},{key:"rate",label:"Taux",num:!0,render:a=>`${a.rate} %`}]} />
    ${n?null:t`<div class="faint" style="font-size:12px">Barème progressif : chaque tranche de bénéfice imposable est taxée à son propre taux.</div>`}
  </div>`:null}function Ge({s:e}){if(!e)return null;let n=e.lateFee,a=e.missingFine;return t`<${Y} items=${[["Jour de déclaration",t`Chaque <b>${Me[e.day]}</b>, pour la semaine écoulée`],n?["Retard de paiement",`+${n.firstRate} % le lendemain, puis +${n.dailyRate} % par jour (plafond ${n.maxRate} %)`]:["Retard de paiement","Aucune majoration"],a&&a.enabled!==!1?["Défaut de déclaration",`${x(a.perDay)} par jour de retard${a.maxDays?` (${a.maxDays} jours max.)`:""}, procédure après ${a.procedureAfter} jours`]:["Défaut de déclaration","Pas d'amende"],["Dons aux associations",`Déductibles dans la limite de ${xe(e.donationCap??.6,0)} du bénéfice avant don ; jamais si l'association est dirigée par la direction de l'entreprise`]]} />`}function sn({value:e,onChange:n,associations:a=[],terms:s,donationCap:i,disabled:o}){let d=r=>l=>n({...e,[r]:l.currentTarget.value}),u=an(e.nondeductible)&&an(e.charges)&&Number(e.nondeductible)>Number(e.charges)?"Ne peut pas dépasser le total des charges.":null,$=r=>e[r]!==""&&e[r]!==void 0&&!an(e[r])?"Nombre entier positif uniquement.":null;return t`<div class="col" style="gap:10px">
    <div class="grid c3">
      <${g} label="Chiffre d'affaires ($)" error=${$("revenue")}><${T} inputmode="numeric" value=${e.revenue} onInput=${d("revenue")} placeholder="0" disabled=${o} /></${g}>
      <${g} label="Total des charges ($)" error=${$("charges")}><${T} inputmode="numeric" value=${e.charges} onInput=${d("charges")} placeholder="0" disabled=${o} /></${g}>
      <${g} label="Dont non déductibles ($)" error=${$("nondeductible")||u}><${T} inputmode="numeric" value=${e.nondeductible} onInput=${d("nondeductible")} placeholder="0" disabled=${o} /></${g}>
    </div>
    <div class="grid c2">
      <${g} label="Don à une association (facultatif)">
        <${I} value=${e.assoc||""} onChange=${d("assoc")} disabled=${o||!a.length} placeholder=${a.length?"Aucun don":"Aucune association disponible"}
          options=${a.map(r=>({value:r.id,label:`${r.name}${r.active===!1?" (inactive)":""}${r.linked?" — don non déductible":""}`}))} />
      </${g}>
      <${g} label="Montant du don ($)" error=${$("donation")} hint=${`Déductible jusqu'à ${xe(i??.6,0)} du bénéfice avant don.`}>
        <${T} inputmode="numeric" value=${e.donation} onInput=${d("donation")} placeholder="0" disabled=${o||!e.assoc} />
      </${g}>
    </div>
  </div>`}function on(e,n=[]){let a={revenue:String(e.revenue??"").trim(),charges:String(e.charges??"").trim(),nondeductible:String(e.nondeductible??"").trim()||"0",donation:String(e.donation??"").trim()||"0"};if(!a.revenue||!a.charges)return{error:"Renseignez le chiffre d'affaires et le total des charges."};if(![a.revenue,a.charges,a.nondeductible,a.donation].every(an))return{error:"Montants invalides : nombres entiers positifs uniquement."};let s={revenue:Number(a.revenue),charges:Number(a.charges),nondeductible:Number(a.nondeductible),donation:Number(a.donation),assoc:e.assoc||null};if(s.nondeductible>s.charges)return{error:"Les charges non déductibles ne peuvent pas dépasser le total des charges."};if(s.donation>0&&!s.assoc)return{error:"Choisissez l'association bénéficiaire du don."};s.assoc||(s.donation=0);let i=n.find(o=>o.id===s.assoc);return{a:s,linked:!!(i&&i.linked),assocName:i?i.name:null}}function jn({a:e,r:n,assocName:a}){let s=[["Chiffre d'affaires",x(e.revenue)],["Charges déductibles",`− ${x(n.deductible)}`,`${x(e.charges)} de charges dont ${x(e.nondeductible)} non déductibles`],["Bénéfice avant don",x(n.before)],e.donation?["Don retenu",`− ${x(n.kept)}`,n.linked?`Don de ${x(e.donation)} à ${a||"l'association"} non déductible (association liée à la direction)`:n.excess>0?`Don de ${x(e.donation)} plafonné`:a||""]:null,["Bénéfice imposable",x(n.taxable)],["Impôt",x(n.tax),n.mode==="flat"?`Taux unique ${xe(n.rate)}`:`Barème progressif (taux effectif ${xe(n.rate)})`]].filter(Boolean);return t`<div class="col" style="gap:4px">${s.map(([i,o,d])=>t`<div class="row between" style="border-bottom:1px dashed var(--line);padding:4px 0">
    <span>${i}${d?t`<div class="faint" style="font-size:11.5px">${d}</div>`:null}</span><b class="num">${o}</b></div>`)}</div>`}function ui({d:e,settlements:n=[]}){let a=e.missing,s={revenue:e.revenue,charges:e.charges,nondeductible:e.nondeductible,donation:e.donation},i={deductible:e.deductible,before:e.before_donation,kept:e.donation_kept,excess:e.donation-e.donation_kept,taxable:e.taxable,tax:e.tax,mode:e.mode,rate:e.rate,linked:e.assoc_linked},o=e.due??Na(e);return t`<div class="col" style="gap:10px">
    <div class="row between wrap"><div><b>${e.job_label}</b> · ${he(e.week)}</div><${rt} d=${e} /></div>
    ${a?t`<div class="alert bad">Aucune déclaration n'a été envoyée pour cette semaine : une amende de ${x(e.surcharge)} court par jour de retard.</div>`:t`<${jn} a=${s} r=${i} assocName=${e.assoc_name} />`}
    <div class="col" style="gap:4px">
      ${!a&&Number(e.surcharge)?t`<div class="row between"><span>Majoration de retard</span><b class="num warn">+ ${x(e.surcharge)}</b></div>`:null}
      ${Number(e.surcharge_waived)?t`<div class="row between"><span>Majoration retirée${e.waive_reason?t` <span class="faint">(${e.waive_reason})</span>`:null}</span><b class="num ok">− ${x(e.surcharge_waived)}</b></div>`:null}
      ${Number(e.redress_due)?t`<div class="row between"><span>Redressement fiscal à payer</span><b class="num bad">+ ${x(e.redress_due)}</b></div>`:null}
      ${Number(e.redress_paid)?t`<div class="row between"><span>Redressement / amende déjà réglés</span><b class="num">${x(e.redress_paid)}</b></div>`:null}
      ${Number(e.paid_total)?t`<div class="row between"><span>Total déjà versé</span><b class="num ok">${x(e.paid_total)}</b></div>`:null}
      <div class="row between" style="font-size:15px;border-top:1px solid var(--line-strong);padding-top:6px"><b>Reste à payer</b><b class="num gold">${x(e.status==="declared"?o:0)}</b></div>
    </div>
    ${e.pay_error&&e.status==="declared"?t`<div class="alert bad">Dernier paiement refusé : ${e.pay_error}</div>`:null}
    ${e.status==="paying"?t`<div class="alert info">Paiement de ${x(e.pay_amount)} en cours d'exécution en jeu.</div>`:null}
    <div class="faint" style="font-size:12px">
      ${a?"Défaut constaté automatiquement":`Déclarée par ${e.declared_name} le ${E(e.declared_at)}`}${e.paid_at&&e.status==="paid"?` · payée le ${E(e.paid_at)}`:""}
      ${e.sheet_url?t` · Comptabilité : <${oe} href=${e.sheet_url}>ouvrir</${oe}>`:null}
    </div>
    ${n.length?t`<div><div class="card-title">Redressements</div><${P} rows=${n} columns=${[{key:"created_at",label:"Date",render:d=>F(d.created_at)},{key:"evaded",label:"Éludé",num:!0,render:d=>x(d.evaded)},{key:"level",label:"Niveau",render:d=>`N${d.level}${d.doubled?" ×2":""}`},{key:"penalty",label:"Amende",num:!0,render:d=>x(d.penalty)},{key:"reason",label:"Motif",render:d=>t`<span class="muted" style="font-size:12px">${d.reason}</span>`}]} /></div>`:null}
  </div>`}function Dt({id:e,onClose:n,footer:a,onChanged:s}){let i=M("tax.declaration",{id:e},[e]);return t`<${q} title="Déclaration fiscale" wide onClose=${n} footer=${t`
      ${i.data?t`<${Le} kind="tax_summary" refId=${e} />`:null}
      ${i.data&&a?a(i.data.declaration,()=>{i.reload(),s&&s()}):null}
      <${b} onClick=${n}>Fermer</${b}>`}>
    <${_} state=${i}>${o=>t`<${ui} d=${o.declaration} settlements=${o.settlements} />`}</${_}>
  </${q}>`}var Ln=({body:e})=>e?t`<div class="doc-body" style="line-height:1.55" dangerouslySetInnerHTML=${{__html:e}}></div>`:null;var Oa={revenue:"",charges:"",nondeductible:"",assoc:"",donation:""},$i=/^https:\/\/docs\.google\.com\/spreadsheets\/d\/[\w-]+/;function pi({d:e,target:n,lateW:a,onDone:s}){let[i,o]=y(Oa),[d,u]=y("form"),[$,r]=j();H(()=>{o(Oa),u("form")},[n]);let l=e.associations||[],p=on(i,l),c=p.a?ft(p.a,e,{donationCap:e.donationCap,linked:p.linked}):null,m=ft({revenue:Number(i.revenue)||0,charges:Number(i.charges)||0,nondeductible:Number(i.nondeductible)||0,donation:i.assoc&&Number(i.donation)||0},e,{donationCap:e.donationCap,linked:p.linked}),f=a&&!a.paid?a.fine:0,h=async()=>{await $(()=>S("tax.boss.declare",{week:n,...p.a}),"Déclaration envoyée.")&&s()};return t`<${v} title=${`Déclarer — ${he(n)}`} actions=${a?t`<${w} tone="bad">En retard</${w}>`:t`<${w} tone="ok">Ouvert aujourd'hui</${w}>`}>
    ${a?t`<div class="alert bad" style="margin-bottom:10px">Cette semaine n'a pas été déclarée à temps. ${a.paid?`L'amende de ${x(a.fine)} est déjà payée : il reste l'impôt à régler.`:`L'amende de ${x(a.fine)} est conservée (elle ne grimpe plus une fois la déclaration envoyée) et s'ajoute à l'impôt.`}</div>`:null}
    ${e.donationBan?t`<div class="alert bad" style="margin-bottom:10px">Dons bloqués jusqu'au ${F(e.donationBan)} (sanction fiscale).</div>`:null}
    ${d==="form"?t`
      <${sn} value=${i} onChange=${o} associations=${l} donationCap=${e.donationCap} />
      <div class="grid c2" style="margin-top:12px">
        <${D} label="Bénéfice imposable" value=${x(m.taxable)} />
        <${D} label=${f?"Impôt + amende":"Impôt à payer"} value=${x(m.tax+f)} tone="gold" hint=${e.mode==="flat"?`Taux unique ${xe(e.rate)}`:"Barème progressif"} />
      </div>
      ${p.linked?t`<div class="alert" style="margin-top:10px">L'association choisie est dirigée par la direction de votre entreprise : le don ne sera pas déductible.</div>`:null}
      <div class="row between wrap" style="margin-top:12px">
        <span class="faint" style="font-size:12px">Une seule déclaration par semaine : elle ne pourra plus être modifiée.</span>
        <${b} kind="primary" icon="check" disabled=${!!p.error} title=${p.error||""} onClick=${()=>u("recap")}>Vérifier la déclaration</${b}>
      </div>
      ${p.error&&(i.revenue||i.charges)?t`<div class="faint" style="font-size:12px;margin-top:4px">${p.error}</div>`:null}`:t`
      <div class="card-title">Récapitulatif avant envoi</div>
      <${jn} a=${p.a} r=${c} assocName=${p.assocName} />
      ${a?t`<div class="row between" style="padding:6px 0"><span>Amende pour défaut de déclaration${a.paid?" (déjà payée)":""}</span><b class="num">${a.paid?"":"+ "}${x(a.fine)}</b></div>`:null}
      <div class="row between" style="font-size:15px;padding-top:6px"><b>Total à payer</b><b class="num gold">${x(c.tax+f)}</b></div>
      <div class="row end" style="margin-top:12px"><${b} onClick=${()=>u("form")}>Modifier</${b}><${b} kind="primary" icon="send" busy=${r} onClick=${h}>Valider et envoyer</${b}></div>`}
  </${v}>`}function mi({d:e,onDone:n}){let[a,s]=y(e.book?e.book.url:""),[i,o]=y(e.book&&e.book.login||""),[d,u]=y(e.book&&e.book.password||""),[$,r]=j(),l=$i.test(a.trim()),p=async()=>{await $(()=>S("tax.boss.setBook",{url:a.trim(),login:l?"":i,password:l?"":d}),a.trim()?"Lien de comptabilité enregistré.":"Lien retiré.")&&n()};return t`<${v} title="Comptabilité de l'entreprise" actions=${e.book?t`<${w} tone="ok">Lien enregistré</${w}>`:t`<${w}>Facultatif</${w}>`}>
    <div class="col" style="gap:8px">
      <${g} label="Google Sheets ou site de comptabilité (https)"><${T} value=${a} maxlength="300" placeholder="https://docs.google.com/spreadsheets/d/…" onInput=${c=>s(c.currentTarget.value)} /></${g}>
      ${a.trim()&&!l?t`<div class="grid c2">
        <${g} label="Identifiant du site"><${T} value=${i} maxlength="100" autocomplete="off" onInput=${c=>o(c.currentTarget.value)} /></${g}>
        <${g} label="Mot de passe du site"><${T} value=${d} maxlength="100" autocomplete="off" onInput=${c=>u(c.currentTarget.value)} /></${g}>
      </div>`:null}
      <div class="row between wrap">
        <span class="faint" style="font-size:12px">${e.book?`Modifié le ${F(e.book.set_at)} par ${e.book.set_name}. `:""}Recommandé : il facilite les contrôles. Partagez la feuille en lecture « à toute personne disposant du lien ».</span>
        <div class="row">${e.book?t`<${oe} href=${e.book.url}>Ouvrir</${oe}>`:null}<${b} kind="primary" busy=${r} onClick=${p}>Enregistrer</${b}></div>
      </div>
    </div>
  </${v}>`}function Va({params:e={}}){let n=M("tax.boss.overview",{},[]),[a,s]=y("week"),[i,o]=y(e.id||null),[d,u]=j();H(()=>{e.id&&o(e.id)},[e.id]),H(()=>{if(!n.data||!n.data.paying)return;let r=setTimeout(n.reload,4e3);return()=>clearTimeout(r)},[n.data]);let $=async(r,l)=>{if(!await O("Payer cet impôt ?",`${x(r.due)} seront prélevés sur le compte société et versés à la trésorerie de l'État.`,{okLabel:"Payer"}))return;await d(()=>S("tax.boss.pay",{id:r.id}),"Paiement lancé : il est exécuté en jeu dans quelques instants.")&&(n.reload(),l&&l())};return t`<${z} title="Impôts" sub=${n.data?`${n.data.company} — déclaration hebdomadaire, chaque ${Me[n.data.day]}`:"Déclaration hebdomadaire"}
    actions=${t`<${b} size="sm" icon="refresh" onClick=${n.reload}>Actualiser</${b}>`}>
    <${_} state=${n}>${r=>{if(!r.taxable)return t`<${B} text="Votre entreprise n'est pas soumise à l'impôt." />`;let l=r.lateWeeks[0]||null,p=l?l.week:!r.current&&r.open?r.week:null,c=[{key:"week",label:"Semaine",render:m=>he(m.week)},{key:"taxable",label:"Bénéfice imposable",num:!0,render:m=>m.missing?"—":x(m.taxable)},{key:"tax",label:"Impôt",num:!0,render:m=>x(m.tax)},{key:"due",label:"Reste dû",num:!0,render:m=>m.status==="declared"&&m.due?t`<b class="warn">${x(m.due)}</b>`:"—"},{key:"status",label:"État",render:m=>t`<${rt} d=${m} />`},{key:"act",label:"",render:m=>m.status==="declared"&&m.due>0?t`<${b} size="sm" kind="primary" busy=${u} onClick=${f=>{f.stopPropagation(),$(m)}}>Payer</${b}>`:null}];return t`<div class="col" style="gap:12px">
        <div class="grid c4">
          <${D} label="Semaine à déclarer" value=${he(r.week).replace("semaine du ","")} hint=${r.open?"Déclarations ouvertes":`Ouvertes le ${Me[r.day]}`} />
          <${D} label="Reste à payer" value=${x(r.dueTotal)} tone=${r.dueTotal?"warn":"ok"} hint=${`${r.unpaid.length} semaine(s)`} />
          <${D} label="Semaines non déclarées" value=${r.lateWeeks.length} tone=${r.lateWeeks.length?"bad":""} />
          <${D} label="Comptabilité" value=${r.book?"Déposée":"Non déposée"} tone=${r.book?"ok":""} />
        </div>
        <${Q} value=${a} onChange=${s} tabs=${[{id:"week",label:"Semaine en cours"},{id:"unpaid",label:"À payer",count:r.unpaid.length},{id:"history",label:"Historique"},{id:"books",label:"Comptabilité"},{id:"subsidies",label:"Subventions",count:r.subsidies.filter(m=>m.status==="active").length}]} />
        ${a==="week"?t`<div class="grid c2" style="align-items:start">
          ${p?t`<${pi} d=${r} target=${p} lateW=${l} onDone=${n.reload} />`:r.current?t`<${v} title=${`Déclaration — ${he(r.current.week)}`}>
                <div class="col" style="gap:10px"><div class="row between"><${rt} d=${r.current} /><b class="num gold">${x(r.current.status==="declared"?r.current.due:0)}</b></div>
                <div class="row end"><${b} onClick=${()=>o(r.current.id)}>Voir le reçu</${b}>${r.current.status==="declared"&&r.current.due>0?t`<${b} kind="primary" busy=${u} onClick=${()=>$(r.current)}>Payer</${b}>`:null}</div></div>
              </${v}>`:t`<${v} title="Déclarations fermées"><div class="muted">Les déclarations sont ouvertes uniquement le <b>${Me[r.day]}</b>, pour la semaine écoulée. Revenez ce jour-là.</div></${v}>`}
          <${v} title="Barème en vigueur"><div class="col" style="gap:10px"><${He} s=${r} /><${Ge} s=${r} /></div></${v}>
        </div>`:null}
        ${a==="unpaid"?t`<${v} flush><${P} rows=${r.unpaid} columns=${c} onRow=${m=>o(m.id)} empty="Rien à payer : votre entreprise est à jour." /></${v}>`:null}
        ${a==="history"?t`<${v} flush><${P} rows=${r.history} columns=${c} onRow=${m=>o(m.id)} empty="Aucune déclaration." /></${v}>`:null}
        ${a==="books"?t`<${mi} d=${r} onDone=${n.reload} />`:null}
        ${a==="subsidies"?t`<${v} flush><${P} rows=${r.subsidies} empty="Aucune subvention." columns=${[{key:"number",label:"N°"},{key:"amount",label:"Par semaine",num:!0,render:m=>x(m.amount)},{key:"paid_weeks",label:"Versements",render:m=>`${m.paid_weeks}${m.weeks?` / ${m.weeks}`:""}`},{key:"total_paid",label:"Total reçu",num:!0,render:m=>x(m.total_paid)},{key:"status",label:"État",render:m=>t`<${w} tone=${m.status==="active"?"ok":""}>${m.status==="active"?"En cours":m.status==="done"?"Terminée":"Arrêtée"}</${w}>`}]} /></${v}>`:null}
        ${i?t`<${Dt} id=${i} onClose=${()=>o(null)} onChanged=${n.reload}
          footer=${(m,f)=>m.status==="declared"&&m.due>0?t`<${b} kind="primary" busy=${u} onClick=${()=>$(m,f)}>Payer ${x(m.due)}</${b}>`:null} />`:null}
      </div>`}}</${_}>
  </${z}>`}function Ua(){let e=M("tax.rules",{},[]);return t`<${z} title="Règles en vigueur" sub="Barème fiscal et textes publiés par le M.C.C.A">
    <${_} state=${e}>${n=>t`<div class="grid c2" style="align-items:start">
      <${v} title=${n.doc?`${n.doc.title} (version ${n.doc.version})`:"Texte des règles"}>
        ${n.doc?t`<div class="col" style="gap:10px">
          ${n.doc.url?t`<div class="row"><${oe} href=${n.doc.url}>Ouvrir le document PDF</${oe}></div>`:null}
          <${Ln} body=${n.doc.body} />
          <div class="faint" style="font-size:12px">Publié le ${E(n.doc.at)} par ${n.doc.published_name}.</div>
        </div>`:t`<${B} text="Aucun texte publié pour le moment." icon="doc" />`}
      </${v}>
      <div class="col" style="gap:12px">
        <${v} title="Barème en vigueur"><${He} s=${n} /></${v}>
        <${v} title="Échéances et sanctions"><${Ge} s=${n} /></${v}>
      </div>
    </div>`}</${_}>
  </${z}>`}function Ha({params:e={}}){let n=M("fiscal.docs.inbox",{},[]),[a,s]=y(e.id||null),[i,o]=y("all");H(()=>{e.id&&s(e.id)},[e.id]);let d=async u=>{if(s(u.id),!u.read_at)try{await S("fiscal.docs.read",{id:u.id}),n.setData($=>({...$,unread:Math.max(0,$.unread-1),list:$.list.map(r=>r.id===u.id?{...r,read_at:Date.now()}:r)}))}catch{}};return H(()=>{if(n.data&&a){let u=n.data.list.find($=>$.id===a);u&&!u.read_at&&d(u)}},[n.data&&n.data.list.length,a]),t`<${z} title="Courriers reçus" sub="Documents transmis par le gouvernement à votre entreprise">
    <${_} state=${n}>${u=>{let $=u.list.filter(l=>i==="all"||(i==="unread"?!l.read_at:l.kind===i)),r=u.list.find(l=>l.id===a);return t`<div class="split">
        <${v} flush>
          <div style="padding:10px"><${Q} value=${i} onChange=${o} tabs=${[{id:"all",label:"Tous"},{id:"unread",label:"Non lus",count:u.unread}]} /></div>
          ${$.length?t`<div class="list scroll" style="max-height:520px">${$.map(l=>t`<div class=${te("item",l.id===a&&"on")} onClick=${()=>d(l)}>
            <div class="row between"><b class="ellipsis" style=${l.read_at?"font-weight:500":""}>${l.title}</b>${l.read_at?null:t`<${w} tone="gold">Nouveau</${w}>`}</div>
            <div class="faint" style="font-size:12px">${u.kinds[l.kind]||l.kind} · ${F(l.created_at)}</div></div>`)}</div>`:t`<${B} text="Aucun courrier." icon="mail" />`}
        </${v}>
        <${v}>${r?t`<div class="col" style="gap:10px">
          <div class="row between wrap"><h2 style="margin:0">${r.title}</h2><${w} tone=${r.kind==="formal_notice"||r.kind==="warrant"?"bad":"info"}>${u.kinds[r.kind]||r.kind}</${w}></div>
          <div class="faint" style="font-size:12px">Envoyé le ${E(r.created_at)} par ${r.sent_name}${r.sent_service?` — ${r.sent_service}`:""}${r.read_at?` · lu le ${E(r.read_at)}${r.read_name?` par ${r.read_name}`:""}`:""}</div>
          ${r.url?t`<div class="alert info"><${oe} href=${r.url}>Ouvrir le document joint (PDF)</${oe}></div>`:null}
          <div class="paper" style="padding:24px 28px"><${Ln} body=${r.body} /></div>
        </div>`:t`<${B} text="Sélectionnez un courrier." icon="mail" />`}</${v}>
      </div>`}}</${_}>
  </${z}>`}var Nn={pending:["En attente du Gouverneur","warn"],accepted:["Validé","ok"],refused:["Refusé","bad"],cancelled:["Retiré",""]},Ga=e=>({day:e.day,mode:e.mode,rate:e.rate,brackets:e.brackets||[],lateFee:e.late_fee,missingFine:e.missing_fine});function vi({current:e,onClose:n,onDone:a}){let[s,i]=y({day:String(e.day),mode:e.mode,rate:String(Math.round(e.rate*1e4)/100),brackets:(e.brackets||[]).map(l=>({upto:l.upto===null||l.upto===void 0?"":String(l.upto),rate:String(l.rate)})),late:e.lateFee?{firstRate:String(e.lateFee.firstRate),dailyRate:String(e.lateFee.dailyRate),maxRate:String(e.lateFee.maxRate)}:{firstRate:"5",dailyRate:"7",maxRate:"30"},miss:{enabled:e.missingFine?e.missingFine.enabled!==!1:!0,perDay:String((e.missingFine||{}).perDay??5e3),maxDays:(e.missingFine||{}).maxDays?String(e.missingFine.maxDays):"",procedureAfter:String((e.missingFine||{}).procedureAfter??7)},reason:""}),[o,d]=j(),u=(l,p)=>i({...s,[l]:p}),$=(l,p,c)=>u("brackets",s.brackets.map((m,f)=>f===l?{...m,[p]:c}:m)),r=async()=>{let l={day:Number(s.day),mode:s.mode,rate:s.rate,reason:s.reason,brackets:s.brackets.map((p,c)=>({upto:c===s.brackets.length-1?null:p.upto,rate:p.rate})),lateFee:s.late,missingFine:s.miss};await o(()=>S("tax.scale.propose",l),"Proposition transmise au Gouverneur.")&&(a(),n())};return t`<${q} title="Proposer un nouveau barème" wide onClose=${n} footer=${t`<${b} onClick=${n}>Annuler</${b}><${b} kind="primary" busy=${d} disabled=${s.reason.trim().length<10} onClick=${r}>Transmettre au Gouverneur</${b}>`}>
    <div class="col" style="gap:12px">
      <div class="grid c3">
        <${g} label="Jour de déclaration"><${I} value=${s.day} onChange=${l=>u("day",l.currentTarget.value)} options=${[1,2,3,4,5,6,7].map(l=>({value:String(l),label:Me[l]}))} /></${g}>
        <${g} label="Mode de calcul"><${I} value=${s.mode} onChange=${l=>u("mode",l.currentTarget.value)} options=${[{value:"flat",label:"Taux unique"},{value:"progressive",label:"Barème progressif"}]} /></${g}>
        <${g} label="Taux unique (%)"><${T} value=${s.rate} inputmode="decimal" onInput=${l=>u("rate",l.currentTarget.value)} /></${g}>
      </div>
      <${g} label="Tranches du barème progressif (taux en %)" hint="Chaque tranche est taxée à son taux ; la dernière n'a pas de plafond.">
        <div class="col" style="gap:6px">${s.brackets.map((l,p)=>t`<div class="row">
          <span class="faint" style="width:70px">Tranche ${p+1}</span>
          ${p<s.brackets.length-1?t`<${T} style="max-width:180px" placeholder="Plafond ($)" value=${l.upto} onInput=${c=>$(p,"upto",c.currentTarget.value)} />`:t`<span style="width:180px" class="muted">Au-delà</span>`}
          <${T} style="max-width:110px" placeholder="Taux %" value=${l.rate} onInput=${c=>$(p,"rate",c.currentTarget.value)} />
          ${s.brackets.length>1?t`<${b} size="sm" kind="ghost" icon="trash" onClick=${()=>u("brackets",s.brackets.filter((c,m)=>m!==p))} />`:null}
        </div>`)}
        ${s.brackets.length<10?t`<div><${b} size="sm" icon="plus" onClick=${()=>u("brackets",[...s.brackets.slice(0,-1),{upto:"",rate:""},s.brackets[s.brackets.length-1]||{upto:"",rate:"0"}])}>Ajouter une tranche</${b}></div>`:null}</div>
      </${g}>
      <div class="grid c3">
        <${g} label="Majoration J+1 (%)"><${T} value=${s.late.firstRate} onInput=${l=>u("late",{...s.late,firstRate:l.currentTarget.value})} /></${g}>
        <${g} label="Puis par jour (%)"><${T} value=${s.late.dailyRate} onInput=${l=>u("late",{...s.late,dailyRate:l.currentTarget.value})} /></${g}>
        <${g} label="Plafond (%)"><${T} value=${s.late.maxRate} onInput=${l=>u("late",{...s.late,maxRate:l.currentTarget.value})} /></${g}>
      </div>
      <div class="grid c3">
        <${g} label="Amende de non-déclaration ($/jour)"><${T} value=${s.miss.perDay} onInput=${l=>u("miss",{...s.miss,perDay:l.currentTarget.value})} /></${g}>
        <${g} label="Plafond (jours, vide = aucun)"><${T} value=${s.miss.maxDays} onInput=${l=>u("miss",{...s.miss,maxDays:l.currentTarget.value})} /></${g}>
        <${g} label="Procédure après (jours)"><${T} value=${s.miss.procedureAfter} onInput=${l=>u("miss",{...s.miss,procedureAfter:l.currentTarget.value})} /></${g}>
      </div>
      <${ie} label="Amende de non-déclaration active" checked=${s.miss.enabled} onChange=${l=>u("miss",{...s.miss,enabled:l})} />
      <${g} label="Motif de la proposition (transmis au Gouverneur)"><${K} rows="3" value=${s.reason} onInput=${l=>u("reason",l.currentTarget.value)} /></${g}>
    </div>
  </${q}>`}function Ja({r:e}){return t`<div class="grid c2" style="align-items:start">
    <div><div class="card-title">Barème actuel (au dépôt)</div>${e.previous?t`<div class="col" style="gap:8px"><${He} s=${e.previous} compact /><${Ge} s=${e.previous} /></div>`:t`<span class="faint">—</span>`}</div>
    <div><div class="card-title gold">Barème proposé</div><div class="col" style="gap:8px"><${He} s=${Ga(e)} compact /><${Ge} s=${Ga(e)} /></div></div>
  </div>`}function Pn({governor:e}){let n=M("tax.scale.list",{},[]),[a,s]=y(!1),[i,o]=y(null),[d,u]=j(),$=async(l,p)=>{let c=await O(p?`Valider le barème ${l.number} ?`:`Refuser le barème ${l.number} ?`,p?"Il s'appliquera immédiatement aux prochaines déclarations.":"",{danger:!p,okLabel:p?"Valider":"Refuser",input:{label:p?"Observation (facultatif)":"Motif du refus",required:!p}});c===null||c===!1||await d(()=>S("tax.scale.decide",{id:l.id,accept:p,decision:c||""}),p?"Barème validé et en vigueur.":"Proposition refusée.")&&(o(null),n.reload())},r=async l=>{await O("Retirer cette proposition ?")&&await d(()=>S("tax.scale.cancel",{id:l.id}),"Proposition retirée.")&&(o(null),n.reload())};return t`<${_} state=${n}>${l=>{let p={...l.current,donationCap:l.donationCap},c=l.requests.filter(m=>m.status==="pending");return t`<div class="col" style="gap:12px">
      ${e&&!c.length?t`<div class="alert ok">Aucune proposition de barème en attente de votre validation.</div>`:null}
      ${c.map(m=>t`<${v} title=${`${m.number} — en attente de validation`} actions=${t`<${w} tone="warn">À valider</${w}>`}>
        <div class="col" style="gap:10px">
          <div class="muted">Proposé par <b>${m.requested_name}</b> le ${E(m.created_at)}. Motif : ${m.reason}</div>
          <${Ja} r=${m} />
          <div class="row end">
            ${l.can.propose&&!l.can.decide?t`<${b} onClick=${()=>r(m)}>Retirer</${b}>`:null}
            ${l.can.decide?t`<${b} kind="danger" busy=${u} onClick=${()=>$(m,!1)}>Refuser</${b}><${b} kind="primary" busy=${u} onClick=${()=>$(m,!0)}>Valider</${b}>`:null}
          </div>
        </div>
      </${v}>`)}
      <div class="grid c2" style="align-items:start">
        <${v} title="Barème en vigueur" actions=${l.can.propose&&!c.length?t`<${b} size="sm" kind="primary" icon="pen" onClick=${()=>s(!0)}>Proposer un changement</${b}>`:null}>
          <div class="col" style="gap:10px"><${He} s=${p} /><${Ge} s=${p} /></div>
        </${v}>
        <${v} title="Historique des propositions" flush><${P} rows=${l.requests} onRow=${o} empty="Aucune proposition." columns=${[{key:"number",label:"N°"},{key:"created_at",label:"Date",render:m=>E(m.created_at)},{key:"mode",label:"Proposition",render:m=>m.mode==="flat"?`Taux unique ${xe(m.rate)}`:"Barème progressif"},{key:"status",label:"Décision",render:m=>t`<${w} tone=${(Nn[m.status]||[])[1]}>${(Nn[m.status]||[m.status])[0]}</${w}>`}]} /></${v}>
      </div>
      ${a?t`<${vi} current=${l.current} onClose=${()=>s(!1)} onDone=${n.reload} />`:null}
      ${i?t`<${q} title=${`Proposition ${i.number}`} wide onClose=${()=>o(null)}>
        <div class="col" style="gap:10px">
          <div class="muted">Proposée par ${i.requested_name} le ${E(i.created_at)} — ${i.reason}</div>
          ${i.decided_name?t`<div class="alert">${(Nn[i.status]||[i.status])[0]} par ${i.decided_name} le ${E(i.decided_at)}${i.decision?` : ${i.decision}`:""}</div>`:null}
          <${Ja} r=${i} />
        </div>
      </${q}>`:null}
    </div>`}}</${_}>`}function Wa(){return t`<${z} title="Barème fiscal" sub="Validation des propositions du M.C.C.A — Pôle finance"><${Pn} governor /></${z}>`}function Ka({id:e,onClose:n,onDone:a}){let s=M("tax.admin.redressInfo",{id:e},[e]),[i,o]=y(null),[d,u]=y("1"),[$,r]=y(""),[l,p]=j();return H(()=>{if(s.data&&!i){let c=s.data.declaration;o({revenue:String(c.revenue),charges:String(c.charges),nondeductible:String(c.nondeductible),assoc:c.assoc_id||"",donation:c.donation?String(c.donation):""})}},[s.data]),t`<${q} title="Redressement fiscal" wide onClose=${n}>
    <${_} state=${s}>${c=>{if(!i)return null;let m=c.declaration,f=on(i,c.associations),h=f.a?ft(f.a,c.terms,{donationCap:c.donationCap,linked:f.linked}):null,C=h?h.tax-c.baseTax:0,A=Number(d),{rate:k,penalty:R}=Pa({evaded:C,level:A,levels:Object.fromEntries(Object.entries(c.levels).map(([N,G])=>[N,G.rate])),grace:c.grace,recidive:c.recidive}),L=async()=>{if(f.error)return pe(f.error,"bad");if(!await O("Appliquer le redressement ?",`${x(C+R)} seront à payer par ${m.job_label}. Un avis lui sera envoyé.`,{danger:!0,okLabel:"Appliquer"}))return;await l(()=>S("tax.admin.redress",{id:e,...f.a,level:A,reason:$}),"Redressement appliqué.")&&(a&&a(),n())};return t`<div class="col" style="gap:12px">
        <div class="alert">${m.job_label} · ${he(m.week)} — impôt déjà établi : <b>${x(c.baseTax)}</b>. Recalcul ${c.terms.mode==="flat"?`au taux unique de ${xe(c.terms.rate)}`:"au barème progressif"} appliqué à cette déclaration.
          ${c.recidive?t` <${w} tone="bad">Récidive : amende doublée</${w}>`:null}${c.grace?t` <${w} tone="warn">Période d'adaptation</${w}>`:null}</div>
        <${sn} value=${i} onChange=${o} associations=${c.associations} donationCap=${c.donationCap} />
        <div class="grid c2">
          <${g} label="Niveau de sanction"><${I} value=${d} onChange=${N=>u(N.currentTarget.value)}
            options=${[1,2,3,4].map(N=>({value:String(N),label:`Niveau ${N} — ${xe(c.levels[N].rate,0)} de l'impôt éludé${c.levels[N].banWeeks?`, dons bloqués ${c.levels[N].banWeeks} sem.`:""}`}))} /></${g}>
          <${g} label="Motif (journalisé et communiqué à l'entreprise)"><${K} rows="2" maxlength="500" value=${$} onInput=${N=>r(N.currentTarget.value)} /></${g}>
        </div>
        ${h?t`<${v} title="Résultat">
          <div class="row between"><span>Impôt recalculé</span><b class="num">${x(h.tax)}</b></div>
          <div class="row between"><span>Impôt éludé</span><b class=${C>0?"num bad":"num"}>${x(C)}</b></div>
          <div class="row between"><span>Amende (${xe(k,0)}${c.recidive?", doublée":""})</span><b class="num">${x(C>0?R:0)}</b></div>
          <div class="row between" style="font-size:15px;border-top:1px solid var(--line-strong);padding-top:6px"><b>À payer par l'entreprise</b><b class="num gold">${C>0?x(C+R):"Aucun impôt éludé"}</b></div>
        </${v}>`:t`<div class="faint">${f.error}</div>`}
        ${c.settlements.length?t`<${P} rows=${c.settlements} columns=${[{key:"created_at",label:"Date",render:N=>F(N.created_at)},{key:"agent_name",label:"Agent"},{key:"evaded",label:"Éludé",num:!0,render:N=>x(N.evaded)},{key:"level",label:"Niveau",render:N=>`N${N.level}${N.doubled?" ×2":""}`},{key:"penalty",label:"Amende",num:!0,render:N=>x(N.penalty)}]} />`:null}
        <div class="row end"><${b} onClick=${n}>Annuler</${b}><${b} kind="danger" busy=${p} disabled=${!h||C<=0||$.trim().length<10} onClick=${L}>Appliquer le redressement</${b}></div>
      </div>`}}</${_}>
  </${q}>`}function Qa(e,n){return(a,s)=>{let i=async()=>{let o=await O(a.missing?"Retirer l'amende":"Retirer la majoration",`${x(a.surcharge)} seront retirés. Elle ne reprendra plus ensuite.`,{okLabel:"Retirer",input:{label:"Justification (10 caractères minimum)",required:!0}});if(o)try{await S("tax.admin.waive",{id:a.id,reason:o}),pe("Majoration retirée.","ok"),s()}catch(d){pe(d.message,"bad")}};return t`
      ${e.waive&&a.status==="declared"&&!a.base_paid&&Number(a.surcharge)>0?t`<${b} onClick=${i}>Retirer la majoration</${b}>`:null}
      ${e.redress&&!a.missing&&(a.status==="declared"||a.status==="paid")?t`<${b} kind="danger" onClick=${()=>n(a.id)}>Redressement</${b}>`:null}`}}function bi({week:e,setWeek:n,onCompany:a}){let s=M("tax.admin.week",{week:e},[e]),[i,o]=y("all"),[d,u]=y(""),[$,r]=y(null),[l,p]=y(null),[c,m]=j();return t`<${_} state=${s}>${f=>{let h=k=>{if(d&&!`${k.label} ${k.job}`.toLowerCase().includes(d.toLowerCase()))return!1;let R=!k.decl||k.decl.missing?"none":k.decl.status==="paid"||k.decl.status==="reset"?"paid":"pending";return i==="all"||i===R},C=f.list.filter(h),A=async k=>{let R=await O(`Remettre à zéro — ${k.label}`,`La ${he(f.selected)} sera réglée à 0 $, sans débit ni amende (entreprise sans patron, paiement bloqué...).`,{danger:!0,okLabel:"Remettre à zéro",input:{label:"Justification (10 caractères minimum)",required:!0}});R&&await c(()=>S("tax.admin.reset",{job:k.job,week:f.selected,reason:R}),"Semaine remise à zéro.")&&s.reload()};return t`<div class="col" style="gap:12px">
      <div class="row wrap between">
        <div class="row wrap">
          <${I} value=${f.selected} onChange=${k=>n(k.currentTarget.value)} options=${f.weeks.map(k=>({value:k,label:`${he(k)}${k===f.week?" (à déclarer)":""}`}))} />
          <${ne} value=${d} onInput=${u} placeholder="Entreprise…" />
        </div>
        <span class="faint" style="font-size:12px">Échéance : ${E(f.deadline)} · déclaration chaque ${Me[f.day]}</span>
      </div>
      <div class="grid c4">
        <${D} label="Déclarées" value=${`${f.stats.declared} / ${f.stats.companies}`} />
        <${D} label="Non déclarées" value=${f.stats.missing} tone=${f.stats.missing?"bad":""} />
        <${D} label="Impôt établi" value=${x(f.stats.tax)} hint=${`dont ${x(f.stats.surcharge)} de majorations / amendes`} />
        <${D} label="Encaissé / reste dû" value=${x(f.stats.collected)} hint=${`${x(f.stats.due)} restent dus`} tone="gold" />
      </div>
      <${Q} value=${i} onChange=${o} tabs=${[{id:"all",label:"Toutes"},{id:"none",label:"Non déclarées"},{id:"pending",label:"À payer"},{id:"paid",label:"Réglées"}]} />
      <${v} flush><${P} rows=${C} rowKey="job" maxHeight=${460} empty="Aucune entreprise." onRow=${k=>k.decl?r(k.decl.id):a(k.job)} columns=${[{key:"label",label:"Entreprise",render:k=>t`<div>${k.label}</div><div class="faint mono" style="font-size:11px">${k.job}</div>`},{key:"st",label:"État",render:k=>t`<${rt} d=${k.decl} />`},{key:"revenue",label:"CA",num:!0,render:k=>k.decl&&!k.decl.missing?x(k.decl.revenue):"—"},{key:"taxable",label:"Imposable",num:!0,render:k=>k.decl&&!k.decl.missing?x(k.decl.taxable):"—"},{key:"tax",label:"Impôt",num:!0,render:k=>k.decl?t`${x(k.decl.tax)}${Number(k.decl.surcharge)?t`<div class="warn" style="font-size:11px">+ ${x(k.decl.surcharge)}</div>`:null}`:"—"},{key:"due",label:"Reste dû",num:!0,render:k=>k.decl&&k.decl.status==="declared"?x(k.decl.due):"—"},{key:"book",label:"Compta",render:k=>k.book?t`<${w} tone="ok">Oui</${w}>`:t`<${w}>Non</${w}>`},{key:"act",label:"",render:k=>t`<div class="row" style="gap:4px" onClick=${R=>R.stopPropagation()}>
          <${b} size="sm" kind="ghost" icon="building" title="Historique de l'entreprise" onClick=${()=>a(k.job)} />
          ${f.can.waive&&(!k.decl||k.decl.missing||k.decl.status==="declared")&&!(k.decl&&k.decl.redress_due)?t`<${b} size="sm" kind="ghost" icon="refresh" title="Remettre à zéro" busy=${m} onClick=${()=>A(k)} />`:null}
        </div>`}]} /></${v}>
      ${$?t`<${Dt} id=${$} onClose=${()=>r(null)} onChanged=${s.reload} footer=${Qa(f.can,k=>{r(null),p(k)})} />`:null}
      ${l?t`<${Ka} id=${l} onClose=${()=>p(null)} onDone=${s.reload} />`:null}
    </div>`}}</${_}>`}function fi({job:e,setJob:n}){let a=M("tax.admin.books",{},[]),s=M(e?"tax.admin.company":null,{job:e},[e]),i=ue(),o={waive:re(i.role,"mcca.taxWaive"),redress:re(i.role,"mcca.redress")},[d,u]=y(null),[$,r]=y(null);return t`<div class="col" style="gap:12px">
    <${I} value=${e||""} placeholder="Choisir une entreprise…" onChange=${l=>n(l.currentTarget.value)}
      options=${(a.data&&a.data.list||[]).map(l=>({value:l.job,label:l.label}))} />
    ${e?t`<${_} state=${s}>${l=>{let p=l.history.slice().reverse();return t`<div class="col" style="gap:12px">
        <div class="grid c4">
          <${D} label="Impôt établi (52 sem.)" value=${x(l.totals.tax)} />
          <${D} label="Versé" value=${x(l.totals.paid)} tone="ok" />
          <${D} label="Reste dû" value=${x(l.totals.due)} tone=${l.totals.due?"warn":""} />
          <${D} label="Semaines non déclarées" value=${l.totals.missing} tone=${l.totals.missing?"bad":""} hint=${l.recidive?"Récidive en cours":l.donationBan?`Dons bloqués jusqu'au ${F(l.donationBan)}`:""} />
        </div>
        <${v} title="Chiffre d'affaires, bénéfice imposable et impôt"><${de} labels=${p.map(c=>ot(c.week))} format=${x} series=${[{label:"Chiffre d'affaires",values:p.map(c=>c.missing?null:Number(c.revenue))},{label:"Bénéfice imposable",values:p.map(c=>c.missing?null:Number(c.taxable))},{label:"Impôt",values:p.map(c=>Number(c.tax))}]} /></${v}>
        ${l.book?t`<${v} title="Comptabilité"><${Y} items=${[["Lien",t`<${oe} href=${l.book.url} />`],l.book.login?["Identifiant",t`<code class="mono">${l.book.login}</code>`]:null,l.book.login?["Mot de passe",t`<code class="mono">${l.book.password}</code>`]:null,["Déposé",`${F(l.book.set_at)} par ${l.book.set_name}`]]} /></${v}>`:null}
        <${v} flush><${P} rows=${l.history} onRow=${c=>u(c.id)} empty="Aucune déclaration." columns=${[{key:"week",label:"Semaine",render:c=>he(c.week)},{key:"revenue",label:"CA",num:!0,render:c=>c.missing?"—":x(c.revenue)},{key:"charges",label:"Charges",num:!0,render:c=>c.missing?"—":x(c.charges)},{key:"margin",label:"Bénéfice / CA",num:!0,render:c=>!c.missing&&Number(c.revenue)?xe(c.before_donation/c.revenue,1):"—"},{key:"tax",label:"Impôt",num:!0,render:c=>x(c.tax)},{key:"due",label:"Reste dû",num:!0,render:c=>c.status==="declared"?x(c.due):"—"},{key:"st",label:"État",render:c=>t`<${rt} d=${c} />`}]} /></${v}>
        ${l.settlements.length?t`<${v} title="Redressements"><${P} rows=${l.settlements} columns=${[{key:"created_at",label:"Date",render:c=>F(c.created_at)},{key:"week",label:"Semaine",render:c=>ot(c.week)},{key:"agent_name",label:"Agent"},{key:"evaded",label:"Éludé",num:!0,render:c=>x(c.evaded)},{key:"level",label:"Niveau",render:c=>`N${c.level}${c.doubled?" ×2":""}`},{key:"penalty",label:"Amende",num:!0,render:c=>x(c.penalty)},{key:"reason",label:"Motif"}]} /></${v}>`:null}
        ${d?t`<${Dt} id=${d} onClose=${()=>u(null)} onChanged=${s.reload} footer=${Qa(o,c=>{u(null),r(c)})} />`:null}
        ${$?t`<${Ka} id=${$} onClose=${()=>r(null)} onDone=${s.reload} />`:null}
      </div>`}}</${_}>`:t`<${B} text="Sélectionnez une entreprise pour voir son historique fiscal." icon="building" />`}
  </div>`}function gi(){let e=M("tax.admin.books",{},[]),[n,a]=y("all"),s=i=>{try{navigator.clipboard.writeText(i),pe("Copié.","ok")}catch{pe(i)}};return t`<${_} state=${e}>${i=>t`<div class="col" style="gap:12px">
    <div class="grid c2"><${D} label="Comptabilités déposées" value=${`${i.deposited} / ${i.total}`} /><${D} label="Non déposées" value=${i.total-i.deposited} /></div>
    <${Q} value=${n} onChange=${a} tabs=${[{id:"all",label:"Toutes"},{id:"yes",label:"Déposées"},{id:"no",label:"Manquantes"}]} />
    <${v} flush><${P} rowKey="job" rows=${i.list.filter(o=>n==="all"||n==="yes"==!!o.book)} columns=${[{key:"label",label:"Entreprise"},{key:"by",label:"Déposée par",render:o=>o.book?t`${o.book.set_name}<div class="faint" style="font-size:11px">${F(o.book.set_at)}</div>`:t`<${w}>Non déposée</${w}>`},{key:"url",label:"Lien et identifiants",render:o=>o.book?t`<${oe} href=${o.book.url} />${o.book.login?t`<div style="font-size:12px">Identifiant <code class="mono">${o.book.login}</code> <${b} size="sm" kind="ghost" onClick=${()=>s(o.book.login)}>Copier</${b}> · Mot de passe <code class="mono">${o.book.password}</code> <${b} size="sm" kind="ghost" onClick=${()=>s(o.book.password)}>Copier</${b}></div>`:t`<div class="faint" style="font-size:11px">Google Sheets</div>`}`:"—"}]} /></${v}>
  </div>`}</${_}>`}function yi(){let e=ue(),n=M("fiscal.docs.sent",{},[]),[a,s]=y({job:"",kind:"reminder",title:"",url:"",body:""}),[i,o]=y(!1),[d,u]=j(),$=re(e.role,"mcca.docs"),r=p=>c=>s({...a,[p]:c.currentTarget.value}),l=async()=>{if(a.job==="__all__"&&!await O("Envoyer à toutes les entreprises ?","Le document sera déposé dans la boîte de chaque entreprise imposable."))return;await d(()=>S("fiscal.docs.send",a),"Document envoyé.")&&(o(!1),s({job:"",kind:"reminder",title:"",url:"",body:""}),n.reload())};return t`<${_} state=${n}>${p=>t`<div class="col" style="gap:12px">
    <div class="row between"><span class="muted">${p.list.length} document(s) envoyé(s) · ${p.list.filter(c=>!c.read_at).length} non lu(s)</span>
      ${$?t`<${b} kind="primary" icon="send" onClick=${()=>o(!0)}>Nouveau document</${b}>`:null}</div>
    <${v} flush><${P} rows=${p.list} maxHeight=${480} columns=${[{key:"created_at",label:"Date",render:c=>E(c.created_at)},{key:"job_label",label:"Entreprise"},{key:"kind",label:"Type",render:c=>p.kinds[c.kind]||c.kind},{key:"title",label:"Titre"},{key:"sent_name",label:"Expéditeur",render:c=>t`${c.sent_name}<div class="faint" style="font-size:11px">${c.sent_service}</div>`},{key:"read",label:"Lu",render:c=>c.read_at?t`<${w} tone="ok">Lu ${F(c.read_at)}</${w}>`:t`<${w} tone="warn">Non lu</${w}>`}]} /></${v}>
    ${i?t`<${q} title="Envoyer un document à une entreprise" onClose=${()=>o(!1)} footer=${t`<${b} onClick=${()=>o(!1)}>Annuler</${b}><${b} kind="primary" busy=${u} onClick=${l}>Envoyer</${b}>`}>
      <div class="col" style="gap:10px">
        <div class="grid c2">
          <${g} label="Destinataire"><${I} value=${a.job} onChange=${r("job")} placeholder="Choisir…" options=${[{value:"__all__",label:"Toutes les entreprises"},...p.companies.map(c=>({value:c.job,label:c.label}))]} /></${g}>
          <${g} label="Type"><${I} value=${a.kind} onChange=${r("kind")} options=${Object.entries(p.kinds).filter(([c])=>c!=="warrant").map(([c,m])=>({value:c,label:m}))} /></${g}>
        </div>
        <${g} label="Titre"><${T} value=${a.title} maxlength="150" onInput=${r("title")} /></${g}>
        <${g} label="Lien PDF (https, facultatif)" hint=${p.allowedHosts?`Hébergeurs autorisés : ${p.allowedHosts.join(", ")}`:"Tout lien https."}><${T} value=${a.url} onInput=${r("url")} placeholder="https://…" /></${g}>
        <${g} label="Message"><${K} rows="6" value=${a.body} onInput=${r("body")} /></${g}>
      </div>
    </${q}>`:null}
  </div>`}</${_}>`}function hi(){let e=M("tax.rules",{},[]),[n,a]=y({title:"",url:"",body:"",notify:!1}),[s,i]=j(),o=async()=>{await s(()=>S("tax.rules.publish",n),"Règles publiées.")&&(a({title:"",url:"",body:"",notify:!1}),e.reload())},d=async()=>{await O("Retirer les règles publiées ?","",{danger:!0})&&await s(()=>S("tax.rules.withdraw"),"Règles retirées.")&&e.reload()};return t`<${_} state=${e}>${u=>t`<div class="grid c2" style="align-items:start">
    <${v} title="Publier une nouvelle version">
      <div class="col" style="gap:10px">
        <${g} label="Titre"><${T} value=${n.title} maxlength="150" onInput=${$=>a({...n,title:$.currentTarget.value})} /></${g}>
        <${g} label="Lien PDF (https)"><${T} value=${n.url} onInput=${$=>a({...n,url:$.currentTarget.value})} placeholder="https://…" /></${g}>
        <${g} label="Texte des règles"><${K} rows="8" value=${n.body} onInput=${$=>a({...n,body:$.currentTarget.value})} /></${g}>
        <${ie} label="Prévenir toutes les entreprises (courrier « Notification »)" checked=${n.notify} onChange=${$=>a({...n,notify:$})} />
        <div class="row end">${u.doc?t`<${b} kind="danger" onClick=${d}>Retirer la version en vigueur</${b}>`:null}<${b} kind="primary" busy=${i} onClick=${o}>Publier</${b}></div>
      </div>
    </${v}>
    <${v} title="Versions" flush><${P} rows=${u.versions} empty="Aucune version publiée." columns=${[{key:"version",label:"V."},{key:"title",label:"Titre",render:$=>t`${$.title}${$.url?t` · <${oe} href=${$.url}>PDF</${oe}>`:null}`},{key:"at",label:"Publiée",render:$=>t`${F($.at)}<div class="faint" style="font-size:11px">${$.published_name}</div>`},{key:"active",label:"",render:$=>$.active?t`<${w} tone="ok">En vigueur</${w}>`:t`<${w}>Archivée</${w}>`}]} /></${v}>
  </div>`}</${_}>`}function Ya({params:e={}}){let n=ue(),[a,s]=y(e.tab||"week"),[i,o]=y(e.week||null),[d,u]=y(e.job||null);H(()=>{e.tab&&s(e.tab),e.job&&(u(e.job),s("company"))},[e.tab,e.job]);let $=[{id:"week",label:"Par semaine"},{id:"company",label:"Par entreprise"},{id:"books",label:"Comptabilités"},re(n.role,["mcca.docs","mcca.view"])&&{id:"docs",label:"Courriers"},re(n.role,"mcca.docs")&&{id:"rules",label:"Règles en vigueur"},{id:"scale",label:"Barème"}].filter(Boolean);return t`<${z} title="Fiscalité" sub="Déclarations, paiements, majorations et redressements des entreprises">
    <${Q} tabs=${$} value=${a} onChange=${s} />
    <div style="height:12px"></div>
    ${a==="week"?t`<${bi} week=${i} setWeek=${o} onCompany=${r=>{u(r),s("company")}} />`:null}
    ${a==="company"?t`<${fi} job=${d} setJob=${u} />`:null}
    ${a==="books"?t`<${gi} />`:null}
    ${a==="docs"?t`<${yi} />`:null}
    ${a==="rules"?t`<${hi} />`:null}
    ${a==="scale"?t`<${Pn} />`:null}
  </${z}>`}function xi({a:e,roles:n,onClose:a,onDone:s}){let[i,o]=y(e?e.name:""),[d,u]=y(e?e.description:""),[$,r]=y(e?e.leaders||[]:[]),[l,p]=y(""),c=M(l.length>=2?"people.search":null,{q:l},[l]),[m,f]=j(),h=async()=>{await m(()=>S("fiscal.assoc.save",{id:e?e.id:void 0,name:i,description:d,leaders:$.map(C=>({identifier:C.identifier,role:C.role}))}),"Association enregistrée.")&&(s(),a())};return t`<${q} title=${e?`Modifier — ${e.name}`:"Nouvelle association"} onClose=${a} footer=${t`<${b} onClick=${a}>Annuler</${b}><${b} kind="primary" busy=${f} onClick=${h}>Enregistrer</${b}>`}>
    <div class="col" style="gap:10px">
      <${g} label="Nom"><${T} value=${i} maxlength="100" onInput=${C=>o(C.currentTarget.value)} /></${g}>
      <${g} label="Objet (facultatif)"><${K} rows="2" maxlength="500" value=${d} onInput=${C=>u(C.currentTarget.value)} /></${g}>
      <${g} label="Dirigeants" hint="Un don d'une entreprise dont la direction dirige l'association n'est pas déductible.">
        <div class="col" style="gap:6px">
          ${$.map((C,A)=>t`<div class="row"><span class="grow">${C.name}</span>
            <${I} value=${C.role} style="width:180px" onChange=${k=>r($.map((R,L)=>L===A?{...R,role:k.currentTarget.value}:R))} options=${n} />
            <${b} size="sm" kind="ghost" icon="trash" onClick=${()=>r($.filter((k,R)=>R!==A))} /></div>`)}
          <${ne} value=${l} onInput=${p} placeholder="Ajouter un citoyen (nom)…" />
          ${l.length>=2&&c.data?t`<div class="list">${c.data.filter(C=>!$.some(A=>A.identifier===C.identifier)).slice(0,6).map(C=>t`<div class="item" onClick=${()=>{r([...$,{identifier:C.identifier,name:C.name,role:n[0]}]),p("")}}>${C.name} <span class="faint">${C.dob||""}</span></div>`)}</div>`:null}
        </div>
      </${g}>
    </div>
  </${q}>`}function Xa(){let e=M("fiscal.assoc.list",{},[]),[n,a]=y(null),[s,i]=y(null),o=M(s?"fiscal.assoc.donations":null,{id:s},[s]),[d]=j();return t`<${z} title="Associations" sub="Bénéficiaires de dons déductibles et leurs dirigeants"
    actions=${e.data&&e.data.canEdit?t`<${b} kind="primary" icon="plus" onClick=${()=>a({})}>Nouvelle association</${b}>`:null}>
    <${_} state=${e}>${u=>t`<div class="col" style="gap:12px">
      <${v} flush><${P} rows=${u.list} selected=${s} onRow=${$=>i($.id)} empty="Aucune association." columns=${[{key:"name",label:"Association",render:$=>t`<b>${$.name}</b>${$.description?t`<div class="faint" style="font-size:11.5px">${$.description}</div>`:null}`},{key:"leaders",label:"Dirigeants",render:$=>($.leaders||[]).length?$.leaders.map(r=>`${r.name} (${r.role})`).join(", "):"—"},{key:"total",label:"Dons reçus",num:!0,render:$=>t`${x($.stats.total)}<div class="faint" style="font-size:11px">${$.stats.donors} entreprise(s)</div>`},{key:"kept",label:"Déduits",num:!0,render:$=>x($.stats.kept)},{key:"active",label:"État",render:$=>$.active?t`<${w} tone="ok">Active</${w}>`:t`<${w}>Inactive</${w}>`},{key:"act",label:"",render:$=>u.canEdit?t`<div class="row" style="gap:4px" onClick=${r=>r.stopPropagation()}>
          <${b} size="sm" kind="ghost" icon="pen" onClick=${()=>a($)} />
          <${b} size="sm" kind="ghost" onClick=${()=>d(()=>S("fiscal.assoc.setActive",{id:$.id,active:!$.active}),$.active?"Association désactivée.":"Association activée.").then(e.reload)}>${$.active?"Désactiver":"Activer"}</${b}>
          <${b} size="sm" kind="ghost" icon="trash" onClick=${async()=>{await O(`Supprimer « ${$.name} » ?`,"Les déclarations passées gardent le nom de l'association.",{danger:!0})&&d(()=>S("fiscal.assoc.remove",{id:$.id}),"Association supprimée.").then(e.reload)}} />
        </div>`:null}]} /></${v}>
      ${s?t`<${v} title="Dons reçus"><${_} state=${o} empty="Aucun don déclaré.">${$=>t`<${P} rows=${$} columns=${[{key:"week",label:"Semaine",render:r=>he(r.week)},{key:"job_label",label:"Entreprise"},{key:"donation",label:"Don",num:!0,render:r=>x(r.donation)},{key:"kept",label:"Déduit",num:!0,render:r=>x(r.kept)},{key:"linked",label:"",render:r=>r.linked?t`<${w} tone="warn">Lié à la direction</${w}>`:null}]} />`}</${_}></${v}>`:null}
      ${n?t`<${xi} a=${n.id?n:null} roles=${u.roles} onClose=${()=>a(null)} onDone=${e.reload} />`:null}
    </div>`}</${_}>
  </${z}>`}function ki(){let e=M("fiscal.treasury.overview",{},[]);return t`<${_} state=${e}>${n=>t`<div class="col" style="gap:12px">
    <div class="grid c4">
      <${D} label="Solde de la trésorerie" value=${n.balance===null?"—":x(n.balance)} tone="gold" hint=${`Compte « ${n.treasury} »`} />
      <${D} label="Recettes fiscales (60 j)" value=${x(n.totals.taxIn)} tone="ok" />
      <${D} label="Impôts restant dus" value=${x(n.open.due)} hint=${`${n.open.count} déclaration(s)`} tone=${n.open.due?"warn":""} />
      <${D} label="Subventions versées (60 j)" value=${x(n.totals.subsidies)} hint=${`${n.subsidies.active} en cours · ${x(n.subsidies.weekly)}/sem.`} />
    </div>
    <${v} title="Flux par semaine"><${de} labels=${n.weeks.map(a=>ot(a.week))} format=${x} series=${[{label:"Impôts encaissés",values:n.weeks.map(a=>a.taxIn)},{label:"Amendes",values:n.weeks.map(a=>a.fines)},{label:"Subventions versées",values:n.weeks.map(a=>a.subsidies)},{label:"Recettes de la ville",values:n.weeks.map(a=>a.externalIn),dashed:!0}]} /></${v}>
    <div class="grid c2" style="align-items:start">
      <${v} title="Répartition (60 jours)"><${Ve} format=${x} items=${[{label:"Impôts",value:n.totals.taxIn},{label:"Amendes",value:n.totals.fines},{label:"Autres encaissements",value:n.totals.otherIn},{label:"Recettes de la ville",value:n.totals.externalIn},{label:"Subventions",value:-n.totals.subsidies},{label:"Autres décaissements",value:-(n.totals.otherOut+n.totals.externalOut)}]} /></${v}>
      <${v} title=${`Retards et procédures (${n.lateCount})`} flush><${P} rows=${n.late} empty="Aucun retard." columns=${[{key:"job_label",label:"Entreprise"},{key:"week",label:"Semaine",render:a=>ot(a.week)},{key:"due",label:"Dû",num:!0,render:a=>x(a.due)},{key:"f",label:"",render:a=>t`${a.missing?t`<${w} tone="bad">Non déclaré</${w}>`:null}${a.procedure?t` <${w} tone="bad">Procédure</${w}>`:null}${Number(a.redress)?t` <${w} tone="warn">Redressement</${w}>`:null}`}]} /></${v}>
    </div>
    <${v} title="Déclarations par semaine" flush><${P} rowKey="week" rows=${n.weeks.slice().reverse()} columns=${[{key:"week",label:"Semaine",render:a=>he(a.week)},{key:"declared",label:"Déclarées",num:!0},{key:"missing",label:"Défauts",num:!0},{key:"paid",label:"Réglées",num:!0},{key:"taxDue",label:"Impôt établi",num:!0,render:a=>x(a.taxDue)},{key:"open",label:"Reste dû",num:!0,render:a=>x(a.open)},{key:"taxIn",label:"Encaissé",num:!0,render:a=>x(a.taxIn)}]} /></${v}>
  </div>`}</${_}>`}function wi(){let[e,n]=y("60"),[a,s]=y(""),i=M("fiscal.treasury.ledger",{days:Number(e)},[e]);return t`<${_} state=${i}>${o=>{let d=o.list.filter($=>!a||$.kind===a),u=[...new Map(o.list.map($=>[$.kind,$.kindLabel])).entries()];return t`<div class="col" style="gap:12px">
      <div class="row wrap">
        <${I} value=${e} onChange=${$=>n($.currentTarget.value)} options=${[{value:"7",label:"7 jours"},{value:"30",label:"30 jours"},{value:"60",label:"60 jours"},{value:"180",label:"180 jours"}]} />
        <${I} value=${a} onChange=${$=>s($.currentTarget.value)} placeholder="Tous les mouvements" options=${u.map(([$,r])=>({value:$,label:r}))} />
        <span class="muted">Entrées ${x(d.filter($=>$.amount>0).reduce(($,r)=>$+r.amount,0))} · Sorties ${x(d.filter($=>$.amount<0).reduce(($,r)=>$-r.amount,0))}</span>
      </div>
      <${v} flush><${P} rows=${d} maxHeight=${520} empty="Aucun mouvement sur la période." columns=${[{key:"at",label:"Date",render:$=>E($.at)},{key:"kindLabel",label:"Type",render:$=>t`<${w} tone=${$.amount>0?"ok":"warn"}>${$.kindLabel}</${w}>`},{key:"label",label:"Contrepartie"},{key:"detail",label:"Détail",render:$=>t`<span class="muted" style="font-size:12px">${$.detail}</span>`},{key:"amount",label:"Montant",num:!0,render:$=>t`<b class=${$.amount>0?"ok":"bad"}>${$.amount>0?"+":"−"} ${x(Math.abs($.amount))}</b>`}]} /></${v}>
    </div>`}}</${_}>`}function _i(){let e=M("fiscal.subsidies.list",{},[]),[n,a]=j(),s=async o=>{let d=await O(`Arrêter la subvention ${o.number} ?`,`${o.job_label} ne recevra plus de versement.`,{danger:!0,okLabel:"Arrêter",input:{label:"Motif",required:!0}});d&&await n(()=>S("fiscal.subsidies.stop",{id:o.id,reason:d}),"Subvention arrêtée.")&&e.reload()},i={active:["En cours","ok"],done:["Terminée",""],stopped:["Arrêtée","bad"]};return t`<${_} state=${e}>${o=>t`<div class="col" style="gap:12px">
    <div class="alert">Les subventions sont instruites par le M.C.C.A et <b>validées par le Gouverneur</b> (application Subventions) ; elles sont ensuite versées ici chaque semaine depuis la trésorerie${o.balance!==null?` (solde actuel ${x(o.balance)})`:""}.</div>
    <${v} flush><${P} rows=${o.list} empty="Aucune subvention." columns=${[{key:"number",label:"N°"},{key:"job_label",label:"Entreprise"},{key:"amount",label:"Par semaine",num:!0,render:d=>x(d.amount)},{key:"paid",label:"Versements",render:d=>`${d.paid_weeks}${d.weeks?` / ${d.weeks}`:""}`},{key:"total_paid",label:"Total versé",num:!0,render:d=>x(d.total_paid)},{key:"next",label:"Prochain",render:d=>d.status==="active"?ot(d.next_week):"—"},{key:"status",label:"État",render:d=>t`<${w} tone=${(i[d.status]||[])[1]}>${(i[d.status]||[d.status])[0]}</${w}>${d.last_error&&d.status==="active"?t`<div class="bad" style="font-size:11px">${d.last_error}</div>`:null}`},{key:"act",label:"",render:d=>o.canAdmin&&d.status==="active"?t`<div class="row" style="gap:4px">
        ${d.last_error?t`<${b} size="sm" busy=${a} onClick=${()=>n(()=>S("fiscal.subsidies.retry",{id:d.id}),"Nouvelle tentative lancée.").then(e.reload)}>Relancer</${b}>`:null}
        <${b} size="sm" kind="danger" onClick=${()=>s(d)}>Arrêter</${b}></div>`:null}]} /></${v}>
    <${v} title="Derniers versements" flush><${P} rows=${o.payments} empty="Aucun versement." columns=${[{key:"created_at",label:"Date",render:d=>E(d.paid_at||d.created_at)},{key:"job_label",label:"Entreprise"},{key:"week",label:"Semaine",render:d=>ot(d.week)},{key:"amount",label:"Montant",num:!0,render:d=>x(d.amount)},{key:"status",label:"État",render:d=>t`<${w} tone=${d.status==="paid"?"ok":d.status==="failed"?"bad":"info"}>${d.status==="paid"?"Versé":d.status==="failed"?`Échec : ${d.error||""}`:"En cours"}</${w}>`}]} /></${v}>
  </div>`}</${_}>`}function Za({params:e={}}){let[n,a]=y(e.tab||"overview");return H(()=>{e.tab&&a(e.tab)},[e.tab]),t`<${z} title="Trésorerie & mouvements" sub="Solde de l'État, recettes fiscales, amendes, subventions">
    <${Q} value=${n} onChange=${a} tabs=${[{id:"overview",label:"Vue d'ensemble"},{id:"ledger",label:"Registre des mouvements"},{id:"subsidies",label:"Subventions en cours"}]} />
    <div style="height:12px"></div>
    ${n==="overview"?t`<${ki} />`:n==="ledger"?t`<${wi} />`:t`<${_i} />`}
  </${z}>`}var qn=["pc","web"];W({id:"business.tax",title:"Impôts",icon:"receipt",group:"business",need:"boss",order:10,component:Va,size:[1040,700]});W({id:"business.rules",title:"Règles en vigueur",icon:"scale",group:"business",need:"boss",order:30,component:Ua,size:[960,640]});W({id:"business.docs",title:"Courriers reçus",icon:"mail",group:"business",need:"boss",order:20,component:Ha,size:[1e3,660]});W({id:"mcca.taxation",title:"Fiscalité",icon:"coins",group:"mcca",need:"mcca.tax",devices:qn,order:20,component:Ya,size:[1180,760]});W({id:"mcca.associations",title:"Associations",icon:"users",group:"mcca",need:["mcca.assoc","mcca.tax"],devices:qn,order:45,component:Xa,size:[1e3,660]});W({id:"mcca.treasury",title:"Trésorerie & mouvements",icon:"bank",group:"mcca",need:"mcca.tax",devices:qn,order:25,component:Za,size:[1140,740]});W({id:"gov.taxsettings",title:"Barème fiscal",icon:"seal",group:"gov",need:"governor",order:30,component:Wa,size:[1040,700]});var Se={active:["En activité","ok"],suspended:["Suspendue","warn"],closed:["Fermée","bad"]},es={active:["Actif","ok"],expired:["Expiré",""],revoked:["Révoqué","bad"]},Fn={pending:["En attente","warn"],accepted:["Accordée","ok"],refused:["Refusée","bad"],cancelled:["Retirée",""]},Je={collecting:["Gel en cours","info"],active:["Sous séquestre","gold"],releasing:["Levée en cours","warn"],released:["Levé",""]},ts={pending:["À traiter","warn"],accepted:["Acceptée","ok"],refused:["Refusée","bad"],cancelled:["Retirée",""]},ns={pending:["En file","warn"],done:["Envoyée","ok"],failed:["Échec","bad"]},Ne={person:"Particulier",business:"Entreprise"},Bn=null;function We(){let e=M(Bn?null:"registry.config",{},[]);return e.data&&(Bn=e.data),Bn||{statuts:[],sectors:[],durations:[24,48,72,168,336],statusLabels:{},fieldLabels:{},proposable:[]}}var gt=e=>e>=24&&e%24===0?`${e/24} jour${e/24>1?"s":""}`:`${e} h`;function Pe(e){if(!e||e<=0)return"—";let n=Math.floor(e/36e5);return n>=48?`${Math.floor(n/24)} j restants`:n>=1?`${n} h restantes`:`${Math.max(1,Math.round(e/6e4))} min restantes`}var Te=({tx:e,fr:n})=>t`<span class="row wrap" style="gap:4px">
  ${e?t`<${w} tone="info">Transactions</${w}>`:null}${n?t`<${w} tone="gold">Gel des avoirs</${w}>`:null}</span>`,yt=({w:e})=>t`<${V} status=${e.state} map=${es} />`,lt=({title:e,text:n="Visible uniquement avec un mandat DOJ actif."})=>t`<div class="alert warn row" style="gap:8px">
  <${ee} name="lock" size=${16} /><div><b>${e}</b><div class="muted" style="font-size:12.5px">${n}</div></div></div>`;function On({rows:e,maxHeight:n=320}){return t`<${P} maxHeight=${n} rowKey="at" rows=${e} empty="Aucun mouvement sur 30 jours." columns=${[{key:"at",label:"Date",width:"125px",render:a=>E(a.at)},{key:"label",label:"Libellé",render:a=>t`<div>${a.label||"—"}</div>${a.counterparty?t`<div class="faint" style="font-size:11.5px">${a.counterparty}</div>`:null}`},{key:"amount",label:"Montant",num:!0,render:a=>t`<span style=${a.amount<0?"color:var(--bad)":"color:var(--ok)"}>${x(a.amount)}</span>`}]} />`}function Vn({rows:e,onRow:n}){return t`<${P} rows=${e} onRow=${n} empty="Aucun mandat." columns=${[{key:"number",label:"N°",render:a=>t`<code class="mono">${a.number}</code>`},{key:"rights",label:"Droits",render:a=>t`<${Te} tx=${a.can_transactions} fr=${a.can_freeze} />`},{key:"judge_name",label:"Juge"},{key:"expires_at",label:"Échéance",render:a=>a.state==="active"?Pe(a.remaining_ms):F(a.expires_at)},{key:"state",label:"État",render:a=>t`<${yt} w=${a} />`}]} />`}var Ke=({left:e,right:n})=>t`<div class="split" style="align-items:start">${e}${n}</div>`,ze=({on:e,onClick:n,title:a,sub:s,right:i})=>t`<div class=${te("item",e&&"on")} onClick=${n}>
  <div class="row between" style="gap:8px"><div class="grow"><div class="ellipsis" style="font-weight:600">${a}</div>${s?t`<div class="faint ellipsis" style="font-size:12px">${s}</div>`:null}</div>${i||null}</div></div>`;function Rt({mode:e,target:n,onClose:a,onDone:s}){let i=We(),[o,d]=y(n?n.type:"business"),[u,$]=y(""),[r,l]=y(n||null),[p,c]=y(!1),[m,f]=y(!1),[h,C]=y(String((i.durations||[])[0]||24)),[A,k]=y(""),[R,L]=y(""),[N,G]=y(""),[J,ve]=j(),Z=M(r?null:"warrants.targets",{type:o,q:u},[o,u,!!r]),U=e==="request"?20:5,ge=async()=>{let ce=await J(()=>S(e==="request"?"warrants.request":"warrants.create",{targetType:r.type||o,targetId:r.id,transactions:p,freeze:m,hours:Number(h),reason:A,reference:R,investigationId:N.trim()||void 0}),e==="request"?"Demande transmise aux magistrats.":"Mandat délivré.");ce&&(s&&s(ce),a())};return t`<${q} wide title=${e==="request"?"Demande de mandat":"Délivrer un mandat"} onClose=${a} footer=${t`
    <${b} onClick=${a}>Annuler</${b}>
    <${b} kind="primary" icon=${e==="request"?"send":"gavel"} busy=${ve} disabled=${!r||!p&&!m||A.trim().length<U} onClick=${ge}>${e==="request"?"Envoyer la demande":"Délivrer le mandat"}</${b}>`}>
    <div class="grid c2">
      <${g} label="Cible">
        ${r?t`<div class="row between alert info"><span><b>${r.label}</b> <span class="faint">· ${Ne[r.type||o]}</span></span>
          ${n?null:t`<${b} size="sm" kind="ghost" icon="x" onClick=${()=>l(null)}>Changer</${b}>`}</div>`:t`<div class="col" style="gap:6px">
          <${I} value=${o} onChange=${ce=>d(ce.currentTarget.value)} options=${[{value:"business",label:"Entreprise"},{value:"person",label:"Particulier"}]} />
          <${ne} value=${u} onInput=${$} placeholder=${o==="person"?"Nom, prénom (2 lettres min.)…":"Nom de l'entreprise…"} />
          <div class="list card flush" style="max-height:170px;overflow:auto">
            ${(Z.data||[]).map(ce=>t`<div class="item" onClick=${()=>l({...ce,type:o})}><b>${ce.label}</b> <span class="faint" style="font-size:12px">${ce.sub}</span></div>`)}
            ${Z.data&&!Z.data.length?t`<div class="faint" style="padding:10px">Aucun résultat.</div>`:null}
          </div></div>`}
      </${g}>
      <div class="col">
        <${g} label="Droits ${e==="request"?"demandés":"accordés"}">
          <div class="col" style="gap:6px">
            <${ie} label="Consultation des mouvements bancaires" checked=${p} onChange=${c} />
            <${ie} label="Gel et mise sous séquestre des avoirs" checked=${m} onChange=${f} />
          </div>
        </${g}>
        <${g} label="Durée"><${I} value=${h} onChange=${ce=>C(ce.currentTarget.value)} options=${(i.durations||[]).map(ce=>({value:String(ce),label:gt(ce)}))} /></${g}>
      </div>
    </div>
    <${g} label=${e==="request"?"Exposé des motifs":"Motif"} hint=${`${A.trim().length} caractère(s) — ${U} minimum.`}>
      <${K} value=${A} onInput=${ce=>k(ce.currentTarget.value)} placeholder=${e==="request"?"Faits constatés, éléments de l'enquête, nécessité de la mesure…":"Motif de la décision"} />
    </${g}>
    <div class="grid c2">
      <${g} label="Référence (facultatif)"><${T} value=${R} maxLength=${60} onInput=${ce=>L(ce.currentTarget.value)} placeholder="N° de procédure, PV…" /></${g}>
      <${g} label="Enquête liée (facultatif)" hint="Identifiant de l'enquête M.C.C.A."><${T} value=${N} maxLength=${26} onInput=${ce=>G(ce.currentTarget.value)} /></${g}>
    </div>
  </${q}>`}var Ci={declared:["Déclarée","info"],paying:["Paiement en cours","warn"],paid:["Payée","ok"],reset:["Annulée",""]};function as({params:e={},session:n,open:a}){let[s,i]=y(e.tab||(e.identifier?"people":"companies")),o=M("registry.proposals",{status:"pending"},[]);return H(()=>{e.tab&&i(e.tab)},[e._t]),t`<${z} title="Registre des entreprises & fiches" sub="Registre officiel, fiches entreprises et particuliers. Toute consultation est journalisée.">
    <${Q} value=${s} onChange=${i} tabs=${[{id:"companies",label:"Entreprises"},{id:"people",label:"Particuliers"},{id:"proposals",label:"Corrections proposées",count:(o.data||[]).length}]} />
    ${s==="companies"?t`<${Si} initialJob=${e.job} session=${n} open=${a} />`:null}
    ${s==="people"?t`<${Di} initial=${e.identifier} session=${n} open=${a} />`:null}
    ${s==="proposals"?t`<${zi} session=${n} onChange=${o.reload} />`:null}
  </${z}>`}function Si({initialJob:e,session:n,open:a}){let s=We(),[i,o]=y(""),[d,u]=y(""),[$,r]=y(""),[l,p]=y(""),[c,m]=y(e||null),f=M("registry.companies",{q:i,statut:d,sector:$,status:l},[i,d,$,l]);return t`<${Ke}
    left=${t`<${v} flush>
      <div class="col" style="padding:10px;gap:6px">
        <${ne} value=${i} onInput=${o} placeholder="Nom, métier, avocat, téléphone…" />
        <div class="row" style="gap:6px">
          <${I} value=${d} onChange=${h=>u(h.currentTarget.value)} placeholder="Tous statuts" options=${s.statuts} />
          <${I} value=${$} onChange=${h=>r(h.currentTarget.value)} placeholder="Tous secteurs" options=${s.sectors.map(h=>({value:h.id,label:h.label}))} />
        </div>
        <${I} value=${l} onChange=${h=>p(h.currentTarget.value)} placeholder="Toutes situations" options=${Object.entries(Se).map(([h,C])=>({value:h,label:C[0]}))} />
      </div>
      <${_} state=${f}>${h=>h.length?t`<div class="list" style="max-height:520px;overflow:auto">${h.map(C=>t`<${ze} key=${C.job} on=${C.job===c} onClick=${()=>m(C.job)}
        title=${C.label} sub=${`${C.statut||"—"} · ${C.sectorLabel}`}
        right=${t`<span class="row" style="gap:4px">${C.seized?t`<${w} tone="gold">Séquestre</${w}>`:null}${C.warrant?t`<${w} tone="info">Mandat</${w}>`:null}${C.proposals?t`<${w} tone="warn">${C.proposals}</${w}>`:null}${C.status!=="active"?t`<${V} status=${C.status} map=${Se} />`:null}</span>`} />`)}</div>`:t`<${B} text="Aucune entreprise." />`}</${_}>
    </${v}>`}
    right=${c?t`<${Ai} key=${c} job=${c} session=${n} open=${a} onChanged=${f.reload} />`:t`<${v}><${B} icon="building" text="Sélectionnez une entreprise." /></${v}>`} />`}function Ai({job:e,session:n,open:a,onChanged:s}){let i=M("registry.company",{job:e},[e]),[o,d]=y("fiche"),[u,$]=y(!1),[r,l]=y(!1);if(i.loading&&!i.data)return t`<${v}><${we} /></${v}>`;if(i.error)return t`<${Ue} error=${i.error} onRetry=${i.reload} />`;let p=i.data,c=p.company,m=()=>{i.reload(),s&&s()};return t`<div class="col">
    <${v} title=${t`${c.label} <span class="faint mono" style="font-size:11px;text-transform:none">${c.job}</span>`} actions=${t`
      <${V} status=${c.status} map=${Se} />
      <${Le} kind="company_public" refId=${c.job} />
      ${p.canEdit?t`<${b} size="sm" icon="pen" onClick=${()=>$(!0)}>Modifier</${b}>`:null}`}>
      <div class="grid c4">
        <${D} label="Statut juridique" value=${t`<span style="font-size:15px">${c.statut||"—"}</span>`} />
        <${D} label="Secteur" value=${t`<span style="font-size:15px">${p.public.sectorLabel}</span>`} />
        <${D} label="Employés" value=${p.esx?p.esx.employees:"—"} />
        <${D} label="Compte société" value=${p.society!==void 0?x(p.society):"🔒"} tone=${p.seizure?"warn":""} hint=${p.seizure?"Sous séquestre":""} />
      </div>
    </${v}>
    ${p.warrant?t`<div class="alert info row" style="gap:8px"><b>Mandat actif</b><${Te} tx=${p.warrant.transactions} fr=${p.warrant.freeze} /></div>`:null}
    <${Q} value=${o} onChange=${d} tabs=${[{id:"fiche",label:"Fiche"},{id:"staff",label:"Employés"},{id:"finance",label:"Finances"},{id:"legal",label:"Mandats & séquestre",count:p.warrants.filter(f=>f.state==="active").length},{id:"proposals",label:"Corrections",count:p.proposals.filter(f=>f.status==="pending").length}]} />
    ${o==="fiche"?t`<div class="grid c2">
      <${v} title="Identification">
        <${Y} items=${[["Raison sociale",c.label],["Métier ESX",t`<code class="mono">${c.job}</code>`],["Statut juridique",c.statut||"—"],["Secteur",p.public.sectorLabel],["Date d'enregistrement",F(c.registered_at)],["Situation",t`<${V} status=${c.status} map=${Se} />`],c.meta&&c.meta.owner?["Dirigeant déclaré",c.meta.owner.name||c.meta.owner.identifier]:null,["Avocat désigné",c.lawyer||"—"],["Adresse",c.address||"—"],["Téléphone de l'entreprise",c.phone||"—"],["Téléphone du patron",c.boss_phone||"—"]]} />
      </${v}>
      <div class="col">
        <${v} title="Compte rendu public" actions=${t`<span class="faint" style="font-size:11.5px">Visible du public et projetable</span>`}>
          ${c.public_note?t`<div style="white-space:pre-wrap">${c.public_note}</div>`:t`<div class="faint">Aucun compte rendu public.</div>`}
        </${v}>
        <${v} title="Livre de comptes">
          <${Y} items=${[["Lien",c.book_url?t`<${oe} href=${c.book_url}>Ouvrir le livre</${oe}>`:"—"],["Identifiant",c.book_login||"—"],["Mot de passe",c.book_password?t`<code class="mono">${c.book_password}</code>`:"—"]]} />
        </${v}>
        ${c.meta&&(c.meta.cases||c.meta.statusHistory||c.meta.legacy_notes)?t`<${v} title="Historique">
          <div class="timeline">
            ${(c.meta.cases||[]).map(f=>t`<div class="ev gold"><b>${f.type==="company_takeover"?"Reprise":"Création"}</b> — dossier ${f.number}<div class="faint" style="font-size:12px">${F(f.at)}</div></div>`)}
            ${(c.meta.statusHistory||[]).map(f=>t`<div class="ev ${f.to==="active"?"ok":"bad"}">${Se[f.to]?Se[f.to][0]:f.to} — ${f.by}<div class="faint" style="font-size:12px">${E(f.at)}${f.reason?" · "+f.reason:""}</div></div>`)}
            ${c.meta.legacy_notes?t`<div class="ev">Notes reprises de l'ancien registre (internes)<div class="muted" style="font-size:12px;white-space:pre-wrap">${c.meta.legacy_notes}</div></div>`:null}
          </div>
        </${v}>`:null}
      </div>
    </div>`:null}
    ${o==="staff"?t`<${v} flush>${p.employees?t`<${P} rowKey="identifier" rows=${p.employees} empty="Aucun employé." columns=${[{key:"name",label:"Nom",render:f=>t`${f.name} ${f.boss?t`<${w} tone="gold">Direction</${w}>`:null}`},{key:"gradeLabel",label:"Grade"},{key:"phone",label:"Téléphone",render:f=>f.phone||"—"}]} />`:t`<div style="padding:12px">${p.locks.employees?t`<${lt} title="Liste des employés" />`:t`<${B} text="Liste des employés non communiquée par Orion (contrôle sur place)." />`}</div>`}</${v}>`:null}
    ${o==="finance"?t`<div class="col">
      <${v} title="Déclarations récentes" flush>${p.declarations.length?t`<${P} rows=${p.declarations} columns=${[{key:"week",label:"Semaine",render:f=>F(f.week)},{key:"revenue",label:"Chiffre d'affaires",num:!0,render:f=>x(f.revenue)},{key:"charges",label:"Charges",num:!0,render:f=>x(f.charges)},{key:"tax",label:"Impôt",num:!0,render:f=>x(f.tax+(f.surcharge||0))},{key:"status",label:"État",render:f=>f.missing?t`<${w} tone="bad">Non déclarée</${w}>`:t`<${V} status=${f.status} map=${Ci} />`}]} />`:t`<${B} text="Aucune déclaration enregistrée." />`}</${v}>
      <${v} title="Mouvements bancaires (30 jours)" flush>
        ${p.transactions?t`<${On} rows=${p.transactions} />`:t`<div style="padding:12px">${p.locks.transactions?t`<${lt} title="Mouvements bancaires" text="Mandat « transactions » requis." />`:t`<${B} text="Non disponible." />`}</div>`}
      </${v}>
      ${p.locks.vehicles?t`<${lt} title="Véhicules de l'entreprise" text="Sous mandat : consultation sur place ou via le registre du véhicule." />`:null}
    </div>`:null}
    ${o==="legal"?t`<div class="col">
      <${v} title="Mandats" flush actions=${re(n.role,"mcca")?t`<${b} size="sm" icon="gavel" onClick=${()=>l(!0)}>Demander un mandat</${b}>`:null}>
        <${Vn} rows=${p.warrants} onRow=${f=>a&&a("justice.warrants",{id:f.id})} />
      </${v}>
      <${v} title="Séquestre">${p.seizure?t`<div class="col">
        <div class="row between"><${V} status=${p.seizure.status} map=${Je} /><b style="font-size:18px">${x(p.seizure.total)}</b></div>
        <div class="faint" style="font-size:12.5px">Posé par ${p.seizure.agent_name} le ${E(p.seizure.created_at)}</div>
        ${p.canFreeze&&n.device==="pc"?t`<div class="row end"><${b} size="sm" icon="lock" onClick=${()=>a("mcca.seizures",{id:p.seizure.id})}>Ouvrir le séquestre</${b}></div>`:null}
      </div>`:t`<div class="faint">Aucun séquestre en cours.</div>`}</${v}>
    </div>`:null}
    ${o==="proposals"?t`<${v} flush><${Un} rows=${p.proposals} canDecide=${p.canEdit} onChange=${m} /></${v}>`:null}
    ${u?t`<${Ti} company=${c} onClose=${()=>$(!1)} onDone=${m} />`:null}
    ${r?t`<${Rt} mode="request" target=${{type:"business",id:c.job,label:c.label}} onClose=${()=>l(!1)} onDone=${m} />`:null}
  </div>`}var Mi=e=>{if(!e)return"";let n=new Date(Number(e));return`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,"0")}-${String(n.getDate()).padStart(2,"0")}`};function Ti({company:e,onClose:n,onDone:a}){let s=We(),[i,o]=y({statut:e.statut||"",sector:e.sector||"",status:e.status,lawyer:e.lawyer||"",address:e.address||"",phone:e.phone||"",boss_phone:e.boss_phone||"",public_note:e.public_note||"",registered_at:Mi(e.registered_at),reason:""}),[d,u]=j(),$=l=>p=>o({...i,[l]:p.currentTarget.value}),r=async()=>{await d(()=>S("registry.update",{job:e.job,...i}),"Fiche mise à jour.")&&(a(),n())};return t`<${q} wide title=${`Modifier la fiche — ${e.label}`} onClose=${n} footer=${t`<${b} onClick=${n}>Annuler</${b}><${b} kind="primary" busy=${u} onClick=${r}>Enregistrer</${b}>`}>
    <div class="grid c3">
      <${g} label="Statut juridique"><${I} value=${i.statut} onChange=${$("statut")} placeholder="—" options=${s.statuts} /></${g}>
      <${g} label="Secteur d'activité"><${I} value=${i.sector} onChange=${$("sector")} options=${s.sectors.map(l=>({value:l.id,label:l.label}))} /></${g}>
      <${g} label="Situation"><${I} value=${i.status} onChange=${$("status")} options=${Object.entries(Se).map(([l,p])=>({value:l,label:p[0]}))} /></${g}>
    </div>
    ${i.status!==e.status&&i.status!=="active"?t`<${g} label="Motif (obligatoire)"><${T} value=${i.reason} onInput=${$("reason")} placeholder="Motif de la suspension / fermeture" /></${g}>`:null}
    <div class="grid c2">
      <${g} label="Avocat désigné"><${T} value=${i.lawyer} maxLength=${150} onInput=${$("lawyer")} /></${g}>
      <${g} label="Date d'enregistrement"><${T} type="date" value=${i.registered_at} onInput=${$("registered_at")} /></${g}>
      <${g} label="Adresse"><${T} value=${i.address} maxLength=${200} onInput=${$("address")} /></${g}>
      <div class="grid c2">
        <${g} label="Tél. entreprise"><${T} value=${i.phone} onInput=${$("phone")} /></${g}>
        <${g} label="Tél. patron"><${T} value=${i.boss_phone} onInput=${$("boss_phone")} /></${g}>
      </div>
    </div>
    <${g} label="Compte rendu public" hint="Visible de tous (annuaire, 2ᵉ écran). Aucune information d'enquête."><${K} value=${i.public_note} maxLength=${1e3} onInput=${$("public_note")} /></${g}>
  </${q}>`}function Un({rows:e,canDecide:n,onChange:a,showCompany:s}){let i=We(),[o,d]=j(),u=l=>(i.fieldLabels||{})[l]||l,$=(l,p)=>l==="sector"&&(i.sectors.find(c=>c.id===p)||{}).label||p,r=async(l,p)=>{let c=p?await O("Accepter la correction ?",`La fiche ${l.job_label} sera mise à jour.`,{okLabel:"Accepter",input:{label:"Commentaire (facultatif)"}}):await O("Refuser la correction","",{danger:!0,okLabel:"Refuser",input:{label:"Motif du refus",required:!0}});if(c===null||c===!1)return;await o(()=>S("registry.proposals.decide",{id:l.id,accept:p,decision:c||""}),p?"Correction appliquée.":"Correction refusée.")&&a&&a()};return e.length?t`<div class="list">${e.map(l=>t`<div class="item" style="cursor:default" key=${l.id}>
    <div class="row between"><div><b>${s?l.job_label+" — ":""}${l.proposer_name}</b> <span class="faint" style="font-size:12px">${ye(l.created_at)}</span></div><${V} status=${l.status} map=${ts} /></div>
    <table class="table" style="margin:6px 0"><tbody>${Object.entries(l.changes||{}).map(([p,c])=>t`<tr><td class="muted" style="width:34%">${u(p)}</td>
      <td><s class="faint">${$(p,(l.previous||{})[p])||"—"}</s> → <b>${$(p,c)||"—"}</b></td></tr>`)}</tbody></table>
    ${l.message?t`<div class="muted" style="font-size:12.5px;white-space:pre-wrap">« ${l.message} »</div>`:null}
    ${l.decision?t`<div class="faint" style="font-size:12px">Décision de ${l.decided_name||"—"} : ${l.decision}</div>`:null}
    ${n&&l.status==="pending"?t`<div class="row end" style="margin-top:6px"><${b} size="sm" kind="danger" busy=${d} onClick=${()=>r(l,!1)}>Refuser</${b}><${b} size="sm" kind="primary" icon="check" busy=${d} onClick=${()=>r(l,!0)}>Accepter</${b}></div>`:null}
  </div>`)}</div>`:t`<${B} text="Aucune proposition de correction." />`}function zi({session:e,onChange:n}){let[a,s]=y("pending"),i=M("registry.proposals",{status:a},[a]);return t`<${v} flush title="Corrections proposées par les patrons" actions=${t`<${I} value=${a} onChange=${o=>s(o.currentTarget.value)} options=${[{value:"pending",label:"À traiter"},{value:"all",label:"Toutes"}]} />`}>
    <${_} state=${i}>${o=>t`<${Un} rows=${o} showCompany canDecide=${re(e.role,"mcca.tax")} onChange=${()=>{i.reload(),n&&n()}} />`}</${_}>
  </${v}>`}function Di({initial:e,session:n,open:a}){let[s,i]=y(""),[o,d]=y(e||null),u=M(s.trim().length>=2?"registry.people":null,{q:s.trim()},[s]);return t`<${Ke}
    left=${t`<${v} flush>
      <div style="padding:10px"><${ne} value=${s} onInput=${i} placeholder="Nom, prénom, identifiant (2 lettres min.)" /></div>
      ${s.trim().length<2?t`<${B} icon="user" text="Recherchez une personne." />`:t`<${_} state=${u}>${$=>$.length?t`<div class="list" style="max-height:520px;overflow:auto">${$.map(r=>t`<${ze} key=${r.identifier} on=${r.identifier===o} onClick=${()=>d(r.identifier)} title=${r.name} sub=${`${r.jobLabel||"—"}${r.dob?" · né(e) le "+r.dob:""}`} />`)}</div>`:t`<${B} text="Aucun résultat." />`}</${_}>`}
    </${v}>`}
    right=${o?t`<${Ri} key=${o} identifier=${o} session=${n} open=${a} />`:t`<${v}><${B} icon="user" text="Sélectionnez une personne." /></${v}>`} />`}function Ri({identifier:e,session:n,open:a}){let s=M("registry.person",{identifier:e},[e]),[i,o]=y(!1);if(s.loading&&!s.data)return t`<${v}><${we} /></${v}>`;if(s.error)return t`<${Ue} error=${s.error} onRetry=${s.reload} />`;let d=s.data,u=d.identity;return t`<div class="col">
    <${v} title=${d.name} actions=${t`${d.warrant?t`<${Te} tx=${d.warrant.transactions} fr=${d.warrant.freeze} />`:t`<${w}>Sans mandat</${w}>`}
      <${b} size="sm" icon="gavel" onClick=${()=>o(!0)}>Demander un mandat</${b}>`}>
      ${u?t`<${Y} items=${[["Nom",`${u.firstname} ${u.lastname}`],["Date de naissance",u.dob||"—"],["Sexe",u.sex==="m"?"Homme":u.sex==="f"?"Femme":u.sex||"—"],["Téléphone",u.phone||"—"],["Emploi",`${u.jobLabel||"—"}${u.grade?" — "+u.grade:""}`],["Identifiant",t`<code class="mono" style="font-size:11.5px">${d.identifier}</code>`]]} />`:t`<${lt} title="Identité" />`}
    </${v}>
    <div class="grid c2">
      <${v} title="Solde bancaire">${d.bank!==void 0?t`<div style="font-size:22px;font-weight:700">${x(d.bank)}</div>`:d.locks.balance?t`<${lt} title="Solde" />`:t`<div class="faint">Non communiqué.</div>`}</${v}>
      <${v} title="Séquestre">${d.seizure?t`<div class="row between"><${V} status=${d.seizure.status} map=${Je} /><b>${x(d.seizure.total)}</b></div>`:t`<div class="faint">Aucun séquestre en cours.</div>`}</${v}>
    </div>
    <${v} title="Mouvements bancaires (30 jours)" flush>${d.transactions?t`<${On} rows=${d.transactions} />`:t`<div style="padding:12px">${d.locks.transactions?t`<${lt} title="Mouvements bancaires" text="Mandat « transactions » requis." />`:t`<${B} text="Non disponible." />`}</div>`}</${v}>
    <${v} title="Mandats" flush><${Vn} rows=${d.warrants} onRow=${$=>a&&a("justice.warrants",{id:$.id})} /></${v}>
    <div class="faint" style="font-size:12px">Véhicules : jamais communiqués par Orion (enquête de terrain).</div>
    ${i?t`<${Rt} mode="request" target=${{type:"person",id:d.identifier,label:d.name}} onClose=${()=>o(!1)} onDone=${s.reload} />`:null}
  </div>`}function ss(){let[e,n]=y(""),[a,s]=y(null),i=M("registry.companies",{q:e},[e]),o=M(a?"registry.lookup":null,{job:a},[a]);return a?t`<${z} title="Business Lookup" actions=${t`<${b} icon="back" onClick=${()=>s(null)}>Retour</${b}>`}>
      <${_} state=${o}>${d=>t`<div class="col">
        <${v} title=${d.label} actions=${t`<${V} status=${d.status} map=${Se} />`}>
          <${Y} items=${[["Statut juridique",d.statut||"—"],["Secteur",d.sectorLabel],["Adresse",d.address||"—"],["Avocat",d.lawyer||"—"],["Téléphone",d.phone||"—"],["Tél. patron",d.boss_phone||"—"],["Employés",d.employees??"—"],["Enregistrée le",F(d.registered_at)]]} />
        </${v}>
        <div class="grid c2">
          <${v} title="Direction">${d.bosses.length?t`<div class="list">${d.bosses.map(u=>t`<div class="item" style="cursor:default"><b>${u.name}</b> <span class="faint">· ${u.grade}</span><div class="faint" style="font-size:12px">${u.phone||"—"}</div></div>`)}</div>`:t`<div class="faint">Aucun dirigeant en poste.</div>`}</${v}>
          <${v} title="Situation judiciaire">
            <div class="col" style="gap:6px">
              ${d.warrant?t`<div class="row between"><span>Mandat actif</span><${Te} tx=${d.warrant.transactions} fr=${d.warrant.freeze} /></div><div class="faint" style="font-size:12px">${Pe(d.warrant.expires_at-Date.now())}</div>`:t`<div class="faint">Aucun mandat actif.</div>`}
              ${d.seized?t`<${w} tone="gold">Avoirs sous séquestre</${w}>`:null}
            </div>
          </${v}>
        </div>
        ${d.public_note?t`<${v} title="Compte rendu public"><div style="white-space:pre-wrap">${d.public_note}</div></${v}>`:null}
        <div class="faint" style="font-size:12px">Fiche complète (finances, employés, mandats) : poste Orion OS ou site M.C.C.A.</div>
      </div>`}</${_}>
    </${z}>`:t`<${z} title="Business Lookup" sub="Recherche d'entreprise — lecture seule.">
    <${ne} value=${e} onInput=${n} placeholder="Nom de l'entreprise, téléphone…" />
    <${v} flush><${_} state=${i}>${d=>d.length?t`<div class="list">${d.map(u=>t`<${ze} key=${u.job} onClick=${()=>s(u.job)} title=${u.label} sub=${`${u.statut||"—"} · ${u.sectorLabel}${u.phone?" · "+u.phone:""}`}
      right=${t`<span class="row" style="gap:4px">${u.warrant?t`<${w} tone="info">Mandat</${w}>`:null}<${V} status=${u.status} map=${Se} /></span>`} />`)}</div>`:t`<${B} text="Aucune entreprise." />`}</${_}></${v}>
  </${z}>`}function is({session:e}){let n=M("business.registry.mine",{},[]),[a,s]=y(!1),[i,o]=y(!1),[d,u]=j();return t`<${z} title="Ma fiche au registre" sub="Informations officielles de votre entreprise auprès du M.C.C.A.">
    <${_} state=${n}>${$=>{let r=$.company;return r?t`<div class="col">
        <${v} title=${r.label} actions=${t`<${V} status=${r.status} map=${Se} />${r.status!=="closed"?t`<${b} size="sm" kind="primary" icon="pen" disabled=${!!$.pending} onClick=${()=>s(!0)}>Proposer une correction</${b}>`:null}`}>
          <${Y} items=${[["Statut juridique",r.statut||"—"],["Secteur d'activité",r.sectorLabel],["Date d'enregistrement",F(r.registered_at)],["Avocat désigné",r.lawyer||"—"],["Adresse",r.address||"—"],["Téléphone de l'entreprise",r.phone||"—"],["Téléphone du patron",r.boss_phone||"—"]]} />
          ${r.public_note?t`<div class="alert" style="margin-top:10px;white-space:pre-wrap"><b>Compte rendu public</b><br />${r.public_note}</div>`:null}
        </${v}>
        ${$.pending?t`<div class="alert warn row between"><span>Une correction est en attente de validation par le M.C.C.A (${ye($.pending.created_at)}).</span>
          <${b} size="sm" busy=${u} onClick=${async()=>{await d(()=>S("business.registry.cancel",{id:$.pending.id}),"Proposition retirée.")&&n.reload()}}>Retirer</${b}></div>`:null}
        <${v} title="Livre de comptes" actions=${t`<${b} size="sm" icon="link" onClick=${()=>o(!0)}>${r.book_url?"Modifier":"Renseigner"}</${b}>`}>
          <${Y} items=${[["Lien",r.book_url?t`<${oe} href=${r.book_url}>Ouvrir</${oe}>`:"Non renseigné"],["Identifiant",r.book_login||"—"],["Mot de passe",r.hasBookPassword?"Enregistré":"—"]]} />
        </${v}>
        <${v} title="Historique des corrections" flush><${Un} rows=${$.proposals} /></${v}>
        ${a?t`<${Ii} company=${r} onClose=${()=>s(!1)} onDone=${n.reload} />`:null}
        ${i?t`<${Ei} company=${r} onClose=${()=>o(!1)} onDone=${n.reload} />`:null}
      </div>`:t`<${v}><${B} icon="building" text="La fiche de votre entreprise est en cours de création au registre." /></${v}>`}}</${_}>
  </${z}>`}function Ii({company:e,onClose:n,onDone:a}){let s=We(),[i,o]=y({statut:e.statut||"",sector:e.sector||"",lawyer:e.lawyer||"",address:e.address||"",phone:e.phone||"",boss_phone:e.boss_phone||"",public_note:e.public_note||""}),[d,u]=y(""),[$,r]=j(),l=m=>f=>o({...i,[m]:f.currentTarget.value}),p=Object.fromEntries(Object.entries(i).filter(([m,f])=>String(f)!==String(e[m]??""))),c=async()=>{await $(()=>S("business.registry.propose",{changes:p,message:d}),"Proposition envoyée au M.C.C.A.")&&(a(),n())};return t`<${q} wide title="Proposer une correction" onClose=${n} footer=${t`<${b} onClick=${n}>Annuler</${b}>
    <${b} kind="primary" icon="send" busy=${r} disabled=${!Object.keys(p).length} onClick=${c}>Envoyer (${Object.keys(p).length} champ${Object.keys(p).length>1?"s":""})</${b}>`}>
    <div class="alert info">Modifiez les champs à corriger. Un agent du M.C.C.A validera votre proposition.</div>
    <div class="grid c2">
      <${g} label="Statut juridique"><${I} value=${i.statut} onChange=${l("statut")} placeholder="—" options=${s.statuts} /></${g}>
      <${g} label="Secteur d'activité"><${I} value=${i.sector} onChange=${l("sector")} options=${s.sectors.map(m=>({value:m.id,label:m.label}))} /></${g}>
      <${g} label="Avocat désigné"><${T} value=${i.lawyer} maxLength=${150} onInput=${l("lawyer")} /></${g}>
      <${g} label="Adresse"><${T} value=${i.address} maxLength=${200} onInput=${l("address")} /></${g}>
      <${g} label="Téléphone de l'entreprise"><${T} value=${i.phone} onInput=${l("phone")} /></${g}>
      <${g} label="Téléphone du patron"><${T} value=${i.boss_phone} onInput=${l("boss_phone")} /></${g}>
    </div>
    <${g} label="Compte rendu public"><${K} value=${i.public_note} maxLength=${1e3} onInput=${l("public_note")} /></${g}>
    <${g} label="Message au M.C.C.A (facultatif)"><${K} value=${d} maxLength=${1e3} onInput=${m=>u(m.currentTarget.value)} placeholder="Justification, pièces disponibles…" /></${g}>
  </${q}>`}function Ei({company:e,onClose:n,onDone:a}){let[s,i]=y(e.book_url||""),[o,d]=y(e.book_login||""),[u,$]=y(""),[r,l]=j();return t`<${q} title="Livre de comptes" onClose=${n} footer=${t`<${b} onClick=${n}>Annuler</${b}><${b} kind="primary" busy=${l} onClick=${async()=>{await r(()=>S("business.registry.setBook",{url:s,login:o,password:u}),"Livre de comptes enregistré.")&&(a(),n())}}>Enregistrer</${b}>`}>
    <${g} label="Lien Google Sheets" hint="https://docs.google.com/spreadsheets/… — laisser vide pour retirer."><${T} value=${s} onInput=${c=>i(c.currentTarget.value)} /></${g}>
    <${g} label="Identifiant (facultatif)"><${T} value=${o} maxLength=${100} onInput=${c=>d(c.currentTarget.value)} /></${g}>
    <${g} label="Mot de passe (facultatif)" hint=${e.hasBookPassword?"Laisser vide pour conserver le mot de passe actuel.":""}><${T} type="password" value=${u} maxLength=${200} onInput=${c=>$(c.currentTarget.value)} /></${g}>
  </${q}>`}function os({params:e={},session:n,open:a}){let s=re(n.role,"judge"),i=re(n.role,"mcca"),[o,d]=y(e.tab||"warrants"),[u,$]=y(null),[r,l]=y(0),p=M("warrants.requests",{status:"pending"},[r]);return H(()=>{e.tab?d(e.tab):e.id&&d("warrants")},[e._t]),t`<${z} title="Mandats DOJ" sub=${s?"Délivrance, décisions et révocations — Department of Justice.":"Demandes de mandat et suivi des mandats délivrés."}
    actions=${t`${i?t`<${b} icon="send" onClick=${()=>$("request")}>Demander un mandat</${b}>`:null}
      ${s?t`<${b} kind="primary" icon="gavel" onClick=${()=>$("create")}>Délivrer un mandat</${b}>`:null}`}>
    <${Q} value=${o} onChange=${d} tabs=${[{id:"warrants",label:"Mandats"},{id:"requests",label:"Demandes",count:(p.data||[]).length}]} />
    ${o==="warrants"?t`<${ji} key=${"w"+r} initial=${e.tab?null:e.id} session=${n} open=${a} />`:t`<${Ni} key=${"r"+r} initial=${e.tab==="requests"?e.id:null} session=${n} onChange=${()=>l(r+1)} />`}
    ${u?t`<${Rt} mode=${u} onClose=${()=>$(null)} onDone=${()=>{l(r+1),d(u==="request"?"requests":"warrants")}} />`:null}
  </${z}>`}function ji({initial:e,session:n,open:a}){let[s,i]=y(e?"all":"active"),[o,d]=y(""),[u,$]=y(e||null),r=M("warrants.list",{filter:s,q:o},[s,o]);return t`<${Ke}
    left=${t`<${v} flush>
      <div class="col" style="padding:10px;gap:6px">
        <${ne} value=${o} onInput=${d} placeholder="Cible, n°, référence, juge…" />
        <${I} value=${s} onChange=${l=>i(l.currentTarget.value)} options=${[{value:"active",label:"Actifs"},{value:"expired",label:"Expirés"},{value:"revoked",label:"Révoqués"},{value:"all",label:"Tous"}]} />
      </div>
      <${_} state=${r}>${l=>l.length?t`<div class="list" style="max-height:520px;overflow:auto">${l.map(p=>t`<${ze} key=${p.id} on=${p.id===u} onClick=${()=>$(p.id)}
        title=${p.target_label} sub=${`${p.number} · ${Ne[p.target_type]} · ${p.state==="active"?Pe(p.remaining_ms):E(p.expires_at)}`} right=${t`<${yt} w=${p} />`} />`)}</div>`:t`<${B} icon="gavel" text="Aucun mandat." />`}</${_}>
    </${v}>`}
    right=${u?t`<${Li} key=${u} id=${u} session=${n} open=${a} onChange=${r.reload} />`:t`<${v}><${B} icon="gavel" text="Sélectionnez un mandat." /></${v}>`} />`}function Li({id:e,session:n,open:a,onChange:s}){let i=M("warrants.get",{id:e},[e]),[o,d]=j();if(i.loading&&!i.data)return t`<${v}><${we} /></${v}>`;if(i.error)return t`<${Ue} error=${i.error} onRetry=${i.reload} />`;let{warrant:u,request:$,seizures:r,investigation:l,canRevoke:p,canTransmit:c}=i.data,m=()=>{i.reload(),s&&s()},f=async()=>{let A=await O(`Révoquer le mandat ${u.number} ?`,"Les séquestres liés seront levés automatiquement.",{danger:!0,okLabel:"Révoquer",input:{label:"Motif (facultatif)"}});A!==null&&await o(()=>S("warrants.revoke",{id:u.id,reason:A}),"Mandat révoqué.")&&m()},h=async()=>{await O("Transmettre le mandat à l'entreprise ?",`Une copie du mandat sera déposée dans l'Espace entreprise de ${u.target_label}.`,{okLabel:"Transmettre"})&&await o(()=>S("warrants.transmit",{id:u.id}),"Mandat transmis à l'entreprise.")&&m()},C=()=>a&&(u.target_type==="business"?a("mcca.registry",{tab:"companies",job:u.target_id}):a("mcca.registry",{tab:"people",identifier:u.target_id}));return t`<div class="col">
    <${v} title=${t`Mandat <span class="mono">${u.number}</span>`} actions=${t`<${yt} w=${u} />`}>
      <${Y} items=${[["Cible",t`<b>${u.target_label}</b> <span class="faint">· ${Ne[u.target_type]}</span>`],["Droits",t`<${Te} tx=${u.can_transactions} fr=${u.can_freeze} />`],["Délivré par",`${u.judge_name} — ${E(u.created_at)}`],["Durée",u.hours?gt(u.hours):"—"],["Échéance",t`${E(u.expires_at)}${u.state==="active"?t` <span class="faint">(${Pe(u.remaining_ms)})</span>`:""}`],u.reference?["Référence",u.reference]:null,l?["Enquête",`${l.number} — ${l.title}`]:u.investigation_id?["Enquête",t`<code class="mono">${u.investigation_id}</code>`]:null,u.revoked?["Révocation",`${u.revoked_name||"—"} — ${E(u.revoked_at)}${u.revoke_reason?" · "+u.revoke_reason:""}`]:null,u.target_type==="business"?["Transmission",u.transmitted_at?`Transmis le ${E(u.transmitted_at)}`:"Non transmis"]:null]} />
      <div style="margin-top:10px;white-space:pre-wrap" class="muted">${u.reason}</div>
      <div class="row end wrap" style="margin-top:12px">
        ${re(n.role,"mcca.view")&&n.device!=="tablet"?t`<${b} size="sm" icon="doc" onClick=${C}>Ouvrir la fiche</${b}>`:null}
        ${c?t`<${b} size="sm" icon="send" busy=${d} onClick=${h}>Transmettre à l'entreprise</${b}>`:null}
        ${p?t`<${b} size="sm" kind="danger" busy=${d} onClick=${f}>Révoquer</${b}>`:null}
      </div>
    </${v}>
    ${$?t`<${v} title="Demande d'origine"><${Y} items=${[["N°",$.number],["Agent",`${$.agent_name} — ${E($.created_at)}`],$.decision?["Décision",$.decision]:null]} /></${v}>`:null}
    ${r.length?t`<${v} title="Séquestres liés"><div class="list">${r.map(A=>t`<div class="item" style="cursor:default"><div class="row between"><span>${E(A.created_at)} — ${A.agent_name}</span><${V} status=${A.status} map=${Je} /></div></div>`)}</div></${v}>`:null}
  </div>`}function Ni({initial:e,session:n,onChange:a}){let[s,i]=y(e?"all":"pending"),[o,d]=y(!1),[u,$]=y(e||null),r=M("warrants.requests",{status:s,mine:o},[s,o]);return t`<${Ke}
    left=${t`<${v} flush>
      <div class="col" style="padding:10px;gap:6px">
        <${I} value=${s} onChange=${l=>i(l.currentTarget.value)} options=${[{value:"pending",label:"En attente"},{value:"accepted",label:"Accordées"},{value:"refused",label:"Refusées"},{value:"all",label:"Toutes"}]} />
        ${re(n.role,"mcca")?t`<${ie} label="Mes demandes uniquement" checked=${o} onChange=${d} />`:null}
      </div>
      <${_} state=${r}>${l=>l.length?t`<div class="list" style="max-height:520px;overflow:auto">${l.map(p=>t`<${ze} key=${p.id} on=${p.id===u} onClick=${()=>$(p.id)}
        title=${p.target_label} sub=${`${p.number} · ${p.agent_name} · ${ye(p.created_at)}`} right=${t`<${V} status=${p.status} map=${Fn} />`} />`)}</div>`:t`<${B} text="Aucune demande." />`}</${_}>
    </${v}>`}
    right=${u&&r.data&&r.data.find(l=>l.id===u)?t`<${Pi} key=${u} r=${r.data.find(l=>l.id===u)} session=${n} onChange=${()=>{r.reload(),a&&a()}} />`:t`<${v}><${B} text="Sélectionnez une demande." /></${v}>`} />`}function Pi({r:e,session:n,onChange:a}){let s=We(),[i,o]=y(String(e.hours)),[d,u]=y(!!e.want_transactions),[$,r]=y(!!e.want_freeze),[l,p]=j(),c=re(n.role,"judge"),m=async h=>{let C=h?await O("Accorder le mandat ?",`${e.target_label} — ${gt(Number(i))}`,{okLabel:"Délivrer",input:{label:"Observations (facultatif)"}}):await O("Refuser la demande","",{danger:!0,okLabel:"Refuser",input:{label:"Motif du refus",required:!0}});C!==null&&await l(()=>S("warrants.decide",{id:e.id,accept:h,decision:C,hours:Number(i),transactions:d,freeze:$}),h?"Mandat délivré.":"Demande refusée.")&&a()},f=async()=>{await O("Retirer cette demande ?","",{danger:!0,okLabel:"Retirer"})&&await l(()=>S("warrants.cancelRequest",{id:e.id}),"Demande retirée.")&&a()};return t`<div class="col">
    <${v} title=${t`Demande <span class="mono">${e.number}</span>`} actions=${t`<${V} status=${e.status} map=${Fn} />`}>
      <${Y} items=${[["Cible",t`<b>${e.target_label}</b> <span class="faint">· ${Ne[e.target_type]}</span>`],["Droits demandés",t`<${Te} tx=${e.want_transactions} fr=${e.want_freeze} />`],["Durée demandée",gt(e.hours)],["Rédigée par",`${e.agent_name} — ${E(e.created_at)}`],e.reference?["Référence",e.reference]:null,e.investigation_id?["Enquête",t`<code class="mono">${e.investigation_id}</code>`]:null,e.judge_name?["Magistrat",`${e.judge_name} — ${E(e.decided_at)}`]:null,e.decision?["Décision",e.decision]:null]} />
      <h4 style="margin:12px 0 4px">Exposé des motifs</h4>
      <div style="white-space:pre-wrap">${e.reason}</div>
    </${v}>
    ${c&&e.status==="pending"?t`<${v} title="Décision du magistrat">
      <div class="grid c2">
        <${g} label="Droits accordés"><div class="col" style="gap:6px">
          ${e.want_transactions?t`<${ie} label="Consultation des mouvements bancaires" checked=${d} onChange=${u} />`:null}
          ${e.want_freeze?t`<${ie} label="Gel et mise sous séquestre des avoirs" checked=${$} onChange=${r} />`:null}
        </div></${g}>
        <${g} label="Durée"><${I} value=${i} onChange=${h=>o(h.currentTarget.value)} options=${(s.durations||[]).map(h=>({value:String(h),label:gt(h)}))} /></${g}>
      </div>
      <div class="row end" style="margin-top:10px">
        <${b} kind="danger" busy=${p} onClick=${()=>m(!1)}>Refuser</${b}>
        <${b} kind="primary" icon="gavel" busy=${p} disabled=${!d&&!$} onClick=${()=>m(!0)}>Accorder</${b}>
      </div>
    </${v}>`:null}
    ${!c&&e.status==="pending"&&(e.agent_identifier===n.role.identifier||re(n.role,"mcca.manage"))?t`<div class="row end"><${b} kind="danger" busy=${p} onClick=${f}>Retirer la demande</${b}></div>`:null}
  </div>`}var qi={pending:["En file","warn"],running:["En cours","info"],done:["Exécutée","ok"],failed:["Échec","bad"]},Bi={bank:"Compte bancaire",esx_bank:"Compte bancaire",society:"Compte société",fd:"Compte bancaire (FD)"};function rs({params:e={}}){let[n,a]=y(e.id?"all":"active"),[s,i]=y(e.id||null),[o,d]=y(!1),u=M("seizures.list",{filter:n},[n]),$=(u.data||[]).filter(r=>r.active).reduce((r,l)=>r+Number(l.total||0),0);return t`<${z} title="Séquestres" sub="Gel des avoirs sur mandat DOJ. L'argent entrant est repris automatiquement tant que le mandat est actif ; levée automatique à son expiration."
    actions=${t`<${b} kind="primary" icon="lock" onClick=${()=>d(!0)}>Nouveau séquestre</${b}>`}>
    <div class="grid c3">
      <${D} label="Séquestres actifs" value=${(u.data||[]).filter(r=>r.active).length} />
      <${D} label="Fonds sous séquestre" value=${x($)} tone="warn" />
      <${D} label="Levées en cours" value=${(u.data||[]).filter(r=>r.status==="releasing").length} />
    </div>
    <${Ke}
      left=${t`<${v} flush>
        <div style="padding:10px"><${I} value=${n} onChange=${r=>a(r.currentTarget.value)} options=${[{value:"active",label:"En cours"},{value:"released",label:"Levés"},{value:"all",label:"Tous"}]} /></div>
        <${_} state=${u}>${r=>r.length?t`<div class="list" style="max-height:480px;overflow:auto">${r.map(l=>t`<${ze} key=${l.id} on=${l.id===s} onClick=${()=>i(l.id)}
          title=${l.target_label} sub=${`${Ne[l.target_type]} · ${x(l.total)} · ${ye(l.created_at)}`} right=${t`<${V} status=${l.status} map=${Je} />`} />`)}</div>`:t`<${B} icon="lock" text="Aucun séquestre." />`}</${_}>
      </${v}>`}
      right=${s?t`<${Fi} key=${s} id=${s} onChange=${u.reload} />`:t`<${v}><${B} icon="lock" text="Sélectionnez un séquestre." /></${v}>`} />
    ${o?t`<${Oi} onClose=${()=>d(!1)} onDone=${r=>{u.reload(),i(r.id)}} />`:null}
  </${z}>`}function Fi({id:e,onChange:n}){let a=M("seizures.get",{id:e},[e]),[s,i]=j();if(a.loading&&!a.data)return t`<${v}><${we} /></${v}>`;if(a.error)return t`<${Ue} error=${a.error} onRetry=${a.reload} />`;let{seizure:o,warrant:d,funds:u,actions:$}=a.data,r=async()=>{let l=await O("Lever le séquestre ?",`${x(o.total)} seront restitués à ${o.target_label}.`,{danger:!0,okLabel:"Lever le séquestre",input:{label:"Motif de la levée",required:!0}});l&&await s(()=>S("seizures.release",{id:o.id,reason:l}),"Levée demandée : restitution en cours.")&&(a.reload(),n())};return t`<div class="col">
    <${v} title=${o.target_label} actions=${t`<${V} status=${o.status} map=${Je} /><${b} size="sm" kind="ghost" icon="refresh" onClick=${a.reload} />`}>
      <div class="grid c2">
        <${D} label="Total saisi" value=${x(o.total)} tone="warn" />
        <${D} label=${o.status==="released"?"Restitué":"Mandat"} value=${o.status==="released"?x(o.returned):d?t`<span style="font-size:14px">${d.number} · ${d.state==="active"?Pe(d.expires_at-Date.now()):"inactif"}</span>`:"—"} />
      </div>
      <div style="height:10px"></div>
      <${Y} items=${[["Cible",`${o.target_label} (${Ne[o.target_type]})`],["Posé par",`${o.agent_name} — ${E(o.created_at)}`],d?["Mandat",t`<span class="row" style="gap:6px"><code class="mono">${d.number}</code><${yt} w=${d} /><${Te} tx=${d.can_transactions} fr=${d.can_freeze} /></span>`]:null,o.last_sweep_at?["Dernier balayage",E(o.last_sweep_at)]:null,o.release_reason?["Levée",`${o.released_by||"—"} — ${o.release_reason}${o.released_at?" · "+E(o.released_at):""}`]:null]} />
      ${o.active&&o.status!=="releasing"?t`<div class="row end" style="margin-top:10px"><${b} kind="danger" icon="unlock" busy=${i} onClick=${r}>Lever le séquestre</${b}></div>`:null}
    </${v}>
    <${v} title="Fonds saisis" flush><${P} rows=${u} empty="Aucun fonds saisi pour l'instant." columns=${[{key:"created_at",label:"Date",render:l=>E(l.created_at)},{key:"source",label:"Origine",render:l=>t`${Bi[l.source]||l.source}${l.label?t` <span class="faint">· ${l.label}</span>`:""}`},{key:"amount",label:"Montant",num:!0,render:l=>x(l.amount)}]} /></${v}>
    <${v} title="Opérations en jeu" flush><${P} rows=${$} empty="Aucune opération." columns=${[{key:"created_at",label:"Date",render:l=>E(l.created_at)},{key:"kind",label:"Opération",render:l=>l.kind==="seizure.collect"?"Prélèvement":"Restitution"},{key:"status",label:"État",render:l=>t`<${V} status=${l.status} map=${qi} />${l.error?t` <span class="faint" style="font-size:11.5px">${l.error}</span>`:""}`}]} /></${v}>
  </div>`}function Oi({onClose:e,onDone:n}){let a=M("seizures.candidates",{},[]),[s,i]=y(null),[o,d]=j();return t`<${q} title="Nouveau séquestre" onClose=${e} footer=${t`<${b} onClick=${e}>Annuler</${b}><${b} kind="primary" icon="lock" busy=${d} disabled=${!s} onClick=${async()=>{if(!await O("Poser le séquestre ?",`Tous les avoirs de ${s.target_label} seront gelés et placés sous séquestre.`,{danger:!0,okLabel:"Geler les avoirs"}))return;let $=await o(()=>S("seizures.start",{warrantId:s.id}),"Séquestre posé : prélèvement en cours.");$&&(n($),e())}}>Poser le séquestre</${b}>`}>
    <div class="alert info">Seules les cibles visées par un mandat de gel actif, sans séquestre en cours, sont proposées.</div>
    <${_} state=${a}>${$=>$.length?t`<div class="list card flush">${$.map(r=>t`<${ze} key=${r.id} on=${s&&s.id===r.id} onClick=${()=>i(r)}
      title=${r.target_label} sub=${`${r.number} · ${Ne[r.target_type]} · ${Pe(r.expires_at-Date.now())}`} />`)}</div>`:t`<${B} text="Aucun mandat de gel disponible." />`}</${_}>
  </${q}>`}function ls(){let[e,n]=y("send"),a=M("comms.directory",{},[]);return t`<${z} title="Annonces aux entreprises" sub="SMS lb-phone envoyés depuis le numéro du pôle finance.">
    <${Q} value=${e} onChange=${n} tabs=${[{id:"send",label:"Nouvelle annonce"},{id:"directory",label:"Annuaire des numéros"},{id:"history",label:"Historique"}]} />
    <${_} state=${a}>${s=>e==="send"?t`<${Vi} d=${s} onSent=${()=>n("history")} />`:e==="directory"?t`<${Ui} d=${s} onChange=${a.reload} />`:t`<${Gi} />`}</${_}>
  </${z}>`}function Vi({d:e,onSent:n}){let[a,s]=y(""),[i,o]=y("all"),[d,u]=y([]),[$,r]=y([]),[l,p]=j(),c=it(()=>{let h=e.companies.filter(k=>i==="all"?!0:i==="sector"?d.includes(k.sector):$.includes(k.job)),C=new Set,A=0;for(let k of h){let R=[k.phone,k.boss_phone].filter(Boolean);R.length&&A++,R.forEach(L=>C.add(L))}return{companies:A,numbers:C.size,missing:h.length-A}},[e,i,d,$]),m=(h,C,A)=>C(h.includes(A)?h.filter(k=>k!==A):[...h,A]),f=async()=>{if(!await O("Envoyer l'annonce ?",`${c.companies} entreprise(s), ${c.numbers} numéro(s).`,{okLabel:"Envoyer"}))return;await l(()=>S("comms.send",{message:a,scope:i,sectors:d,jobs:$}),"Annonce mise en file d'envoi.")&&(s(""),n())};return t`<div class="grid c2">
    <${v} title="Message">
      <${g} label="Texte" hint=${`${a.length} / 800 caractères — une mention « message automatique » est ajoutée.`}>
        <${K} style="min-height:160px" value=${a} maxLength=${800} onInput=${h=>s(h.currentTarget.value)} placeholder="Ex. : Rappel — les déclarations de la semaine sont attendues avant dimanche 23 h." />
      </${g}>
      <div class="alert">Expéditeur : <b>${e.sender.label}</b> (${e.sender.from})</div>
    </${v}>
    <${v} title="Destinataires">
      <div class="col">
        <${I} value=${i} onChange=${h=>o(h.currentTarget.value)} options=${[{value:"all",label:"Toutes les entreprises"},{value:"sector",label:"Par secteur d'activité"},{value:"select",label:"Sélection manuelle"}]} />
        ${i==="sector"?t`<div class="row wrap" style="gap:10px">${e.sectors.map(h=>t`<${ie} label=${h.label} checked=${d.includes(h.id)} onChange=${()=>m(d,u,h.id)} />`)}</div>`:null}
        ${i==="select"?t`<div class="list card flush" style="max-height:220px;overflow:auto">${e.companies.map(h=>t`<div class="item"><${ie} label=${t`${h.label} <span class="faint">${h.phone||h.boss_phone?"":"· sans numéro"}</span>`} checked=${$.includes(h.job)} onChange=${()=>m($,r,h.job)} /></div>`)}</div>`:null}
        <div class="grid c2"><${D} label="Entreprises jointes" value=${c.companies} /><${D} label="Numéros" value=${c.numbers} /></div>
        ${c.missing?t`<div class="alert warn">${c.missing} entreprise(s) sans numéro enregistré ne recevront pas l'annonce.</div>`:null}
        <div class="row end"><${b} kind="primary" icon="megaphone" busy=${p} disabled=${a.trim().length<5||!c.numbers} onClick=${f}>Envoyer</${b}></div>
      </div>
    </${v}>
  </div>`}function Ui({d:e,onChange:n}){let[a,s]=y(""),[i,o]=y(null),d=e.companies.filter(u=>!a||`${u.label} ${u.phone} ${u.boss_phone}`.toLowerCase().includes(a.toLowerCase()));return t`<${v} flush>
    <div style="padding:10px"><${ne} value=${a} onInput=${s} placeholder="Entreprise, numéro…" /></div>
    <${P} rowKey="job" rows=${d} onRow=${o} columns=${[{key:"label",label:"Entreprise",render:u=>t`<div>${u.label}</div><div class="faint" style="font-size:11.5px">${u.sectorLabel}</div>`},{key:"phone",label:"Entreprise",render:u=>u.phone||t`<span class="faint">—</span>`},{key:"boss_phone",label:"Patron",render:u=>u.boss_phone||t`<span class="faint">—</span>`},{key:"s",label:"",render:u=>!u.phone&&!u.boss_phone?t`<${w} tone="warn">À renseigner</${w}>`:t`<${w} tone="ok">OK</${w}>`}]} />
    ${i?t`<${Hi} c=${i} onClose=${()=>o(null)} onDone=${n} />`:null}
  </${v}>`}function Hi({c:e,onClose:n,onDone:a}){let[s,i]=y(e.phone||""),[o,d]=y(e.boss_phone||""),[u,$]=j(),r=async()=>{await u(()=>S("comms.setPhones",{job:e.job,phone:s,boss_phone:o}),"Numéros enregistrés.")&&(a(),n())};return t`<${q} title=${`Numéros — ${e.label}`} onClose=${n} footer=${t`<${b} onClick=${n}>Annuler</${b}><${b} kind="primary" busy=${$} onClick=${r}>Enregistrer</${b}>`}>
    <${g} label="Téléphone de l'entreprise"><${T} value=${s} onInput=${l=>i(l.currentTarget.value)} /></${g}>
    <${g} label="Téléphone du patron" hint="Reçoit l'annonce en plus du numéro de l'entreprise."><${T} value=${o} onInput=${l=>d(l.currentTarget.value)} /></${g}>
    ${e.suggestions.length?t`<${g} label="Numéros détectés (direction en poste)" hint="Vérifiez avant d'enregistrer : un numéro n'est jamais utilisé sans validation.">
      <div class="list card flush">${e.suggestions.map(l=>t`<div class="item row between" style="cursor:default"><span>${l.name} <span class="faint">· ${l.grade} · ${l.phone}</span></span>
        <span class="row" style="gap:4px"><${b} size="sm" onClick=${()=>i(l.phone)}>Entreprise</${b}><${b} size="sm" onClick=${()=>d(l.phone)}>Patron</${b}></span></div>`)}</div>
    </${g}>`:null}
  </${q}>`}function Gi(){let e=M("comms.history",{},[]);return t`<${v} flush><${_} state=${e}>${n=>t`<${P} rows=${n} empty="Aucune annonce envoyée." columns=${[{key:"created_at",label:"Date",width:"125px",render:a=>E(a.created_at)},{key:"message",label:"Message",render:a=>t`<div style="white-space:pre-wrap;font-size:12.5px;max-width:420px">${a.message.split(`

`)[0]}</div><div class="faint" style="font-size:11.5px">${a.target} · ${a.sent_name}</div>`},{key:"numbers",label:"Numéros",num:!0,render:a=>a.sent!==null&&a.sent!==void 0?`${a.sent} / ${a.numbers}`:a.numbers},{key:"status",label:"État",render:a=>t`<${V} status=${a.status} map=${ns} />`}]} />`}</${_}></${v}>`}W({id:"mcca.registry",title:"Registre & fiches",icon:"building",group:"mcca",need:"mcca.view",devices:["pc","web"],order:20,component:as,size:[1120,720]});W({id:"mcca.lookup",title:"Business Lookup",icon:"magnifier",group:"mcca",need:"mcca.view",devices:["tablet"],order:20,component:ss});W({id:"justice.warrants",title:"Mandats DOJ",icon:"gavel",group:"justice",need:"staff",devices:["pc","tablet","web"],order:30,component:os,size:[1060,680]});W({id:"mcca.seizures",title:"Séquestres",icon:"lock",group:"mcca",need:"mcca.freeze",devices:["pc"],order:60,component:rs,size:[1060,700]});W({id:"mcca.comms",title:"Annonces entreprises",icon:"megaphone",group:"mcca",need:"mcca.comms",devices:["pc","web"],order:70,component:ls,size:[1e3,660]});W({id:"business.registry",title:"Ma fiche au registre",icon:"briefcase",group:"business",need:"boss",devices:["pc","tablet","web"],order:30,component:is,size:[900,640]});var It={draft:["Brouillon",""],submitted:["Déposé","info"],review:["En instruction","gold"],missing:["Pièces manquantes","warn"],accepted:["Accepté","ok"],refused:["Refusé","bad"],closed:["Clos",""]},Qe={submitted:["Déposée","info"],review:["En instruction","gold"],missing:["Pièces manquantes","warn"],awaiting_gov:["En attente de validation financière","warn"],approved:["Approuvée","ok"],refused:["Refusée","bad"],active:["Versements en cours","ok"],done:["Versée",""]},ht={open:["En attente du M.C.C.A","info"],pending:["Réponse reçue","gold"],closed:["Clos",""]},Et={open:["Libre","info"],booked:["Réservé","gold"],cancelled:["Annulé","bad"],done:["Tenu","ok"]},xt=[["Normale",""],["Haute","warn"],["Urgente","bad"]];function ds({status:e}){let n=[["submitted","Déposé"],["review","En instruction"],["decided","Décision"],["closed","Clos"]],a={draft:-1,submitted:0,review:1,missing:1,accepted:2,refused:2,closed:3}[e]??0;return t`<div class="row" style="gap:6px;flex-wrap:wrap">${n.map(([s,i],o)=>t`
    <span class="row" style="gap:6px">
      <span class=${te("badge",o<a?"ok":o===a?e==="missing"?"warn":e==="refused"?"bad":"gold":"")}>
        ${o===1&&e==="missing"?"Pièces manquantes":o===2&&(e==="accepted"||e==="refused")?e==="accepted"?"Accepté":"Refusé":i}</span>
      ${o<n.length-1?t`<span class="faint">›</span>`:null}
    </span>`)}</div>`}function qe({events:e}){if(!e||!e.length)return t`<div class="faint">Aucun événement.</div>`;let n=a=>["accepted","approved","done","active","paid"].includes(a)?"ok":["refused","withdrawn"].includes(a)?"bad":["decided","awaiting_gov","missing"].includes(a)?"gold":"";return t`<div class="timeline">${e.map(a=>t`<div key=${a.id} class=${te("ev",n(a.kind))}>
    <div style="font-size:13px">${a.label}${a.public===!1?t` <${w}>interne</${w}>`:null}</div>
    <div class="faint" style="font-size:11.5px">${E(a.created_at)}${a.actor_name?` · ${a.actor_name}`:""}</div></div>`)}</div>`}function De({links:e}){return!e||!e.length?t`<span class="faint">Aucun lien.</span>`:t`<div class="col" style="gap:4px">${e.map((n,a)=>t`<div key=${a} class="row" style="gap:6px"><${ee} name="link" size=${14} />
    <span class="muted" style="font-size:12.5px">${n.label||"Lien"} :</span> <${oe} href=${n.url} /></div>`)}</div>`}function Ye({defs:e=[],value:n=[],onChange:a,max:s=6,hosts:i}){let o=r=>(n.find(l=>l.key===r)||{}).url||"",d=n.filter(r=>!r.key||!e.some(l=>l.key===r.key)),u=(r,l)=>a([...n.filter(p=>p.key!==r.key),...l?[{key:r.key,label:r.label,url:l}]:[]]),$=r=>a([...n.filter(l=>l.key&&e.some(p=>p.key===l.key)),...r]);return t`<div class="col" style="gap:8px">
    ${e.map(r=>t`<${g} key=${r.key} label=${`${r.label}${r.required?" *":""}`}>
      <${T} placeholder="https://docs.google.com/…" value=${o(r.key)} onInput=${l=>u(r,l.currentTarget.value.trim())} /></${g}>`)}
    ${d.map((r,l)=>t`<div key=${"f"+l} class="row">
      <${T} style="max-width:160px" placeholder="Intitulé" value=${r.label||""} onInput=${p=>$(d.map((c,m)=>m===l?{...c,label:p.currentTarget.value}:c))} />
      <${T} placeholder="https://…" value=${r.url||""} onInput=${p=>$(d.map((c,m)=>m===l?{...c,url:p.currentTarget.value.trim()}:c))} />
      <${b} kind="ghost" size="sm" icon="trash" onClick=${()=>$(d.filter((p,c)=>c!==l))} /></div>`)}
    ${d.length<s?t`<div><${b} size="sm" icon="plus" onClick=${()=>$([...d,{label:"",url:""}])}>Ajouter un lien</${b}></div>`:null}
    ${i&&i.length?t`<div class="faint" style="font-size:11.5px">Liens https uniquement. Hébergeurs acceptés : ${i.slice(0,6).join(", ")}${i.length>6?"…":""}</div>`:null}
  </div>`}var Xe=e=>(e||[]).filter(n=>n&&n.url&&n.url.trim());function Hn({type:e,values:n,onChange:a,jobs:s=[],sectors:i=[],disabled:o}){let d=(u,$)=>a({...n,[u]:$});return t`<div class="grid c2">${e.fields.map(u=>{let $=n[u.key]??"",r=`${u.label}${u.required?" *":""}`,l={disabled:o,value:$,onInput:c=>d(u.key,c.currentTarget.value)},p;switch(u.type){case"textarea":p=t`<${K} ...${l} />`;break;case"money":p=t`<${T} type="number" min="0" step="1" ...${l} placeholder="$" />`;break;case"number":p=t`<${T} type="number" min="0" step="1" ...${l} />`;break;case"date":p=t`<${T} type="date" ...${l} />`;break;case"choice":case"statut":p=t`<${I} placeholder="— Choisir —" options=${u.options} ...${l} onChange=${l.onInput} />`;break;case"job":p=t`<${I} placeholder="— Choisir un métier —" options=${s.map(c=>({value:c.name,label:c.label}))} ...${l} onChange=${l.onInput} />`;break;case"sector":p=t`<${I} placeholder="— Secteur —" options=${i.map(c=>({value:c.id,label:c.label}))} ...${l} onChange=${l.onInput} />`;break;case"check":return t`<div key=${u.key} style="grid-column:1/-1"><${ie} label=${u.label} checked=${!!n[u.key]} onChange=${c=>d(u.key,c)} /></div>`;default:p=t`<${T} ...${l} />`}return t`<div key=${u.key} style=${u.type==="textarea"?"grid-column:1/-1":""}><${g} label=${r} hint=${u.hint}>${p}</${g}></div>`})}</div>`}function rn({type:e,fields:n,jobs:a=[],sectors:s=[]}){if(!e)return t`<pre class="mono">${JSON.stringify(n,null,2)}</pre>`;let i=(o,d)=>d==null||d===""?t`<span class="faint">—</span>`:o.type==="money"?x(d):o.type==="date"?F(d):o.type==="check"?d?"Oui":"Non":o.type==="job"?(a.find(u=>u.name===d)||{}).label||d:o.type==="sector"?(s.find(u=>u.id===d)||{}).label||d:o.type==="textarea"?t`<div style="white-space:pre-wrap">${d}</div>`:String(d);return t`<dl class="kv">${e.fields.map(o=>t`<dt>${o.label}</dt><dd>${i(o,n[o.key])}</dd>`)}</dl>`}function Re({messages:e,meSide:n="citizen",empty:a="Aucun message pour le moment."}){return!e||!e.length?t`<${B} icon="chat" text=${a} />`:t`<div class="col" style="gap:8px">${e.map(s=>{let i=s.side===n;return t`<div key=${s.id} style=${`display:flex;justify-content:${i?"flex-end":"flex-start"}`}>
      <div style=${`max-width:82%;padding:8px 11px;border-radius:10px;border:1px solid var(--line-strong);background:${i?"var(--gold-dim)":"var(--panel-2)"}`}>
        <div class="faint" style="font-size:11px;margin-bottom:3px">${s.author_name}${s.side==="agent"?" · Administration":""} · ${ye(s.created_at)}</div>
        <div style="white-space:pre-wrap;font-size:13px">${s.body}</div>
        ${s.links&&s.links.length?t`<div style="margin-top:6px"><${De} links=${s.links} /></div>`:null}
      </div></div>`})}</div>`}function Ie({onSend:e,busy:n,templates:a,vars:s={},placeholder:i="Votre message…",allowLinks:o=!0,extra:d}){let[u,$]=y(""),[r,l]=y([]),[p,c]=y(!1),m=h=>{let C=(a||[]).find(A=>A.id===h);C&&$(C.text.replace(/\{nom\}/g,s.nom||"").replace(/\{numero\}/g,s.numero||""))},f=async h=>{let C=await e(u.trim(),Xe(r),h);C!==void 0&&C!==!1&&($(""),l([]),c(!1))};return t`<div class="col" style="gap:8px">
    ${a&&a.length?t`<${I} placeholder="Réponses types…" options=${a.map(h=>({value:h.id,label:h.label}))} value="" onChange=${h=>m(h.currentTarget.value)} />`:null}
    <${K} value=${u} placeholder=${i} onInput=${h=>$(h.currentTarget.value)} style="min-height:70px" />
    ${p?t`<${Ye} value=${r} onChange=${l} max=${4} />`:null}
    <div class="row between">
      ${o?t`<${b} size="sm" kind="ghost" icon="link" onClick=${()=>c(!p)}>${p?"Masquer les liens":"Joindre un lien"}</${b}>`:t`<span></span>`}
      <div class="row">${d?d(u,f):null}<${b} kind="primary" size="sm" icon="send" busy=${n} disabled=${!u.trim()} onClick=${()=>f()}>Envoyer</${b}></div>
    </div></div>`}function jt({notes:e,onAdd:n,busy:a}){let[s,i]=y("");return t`<div class="col" style="gap:8px">
    <div class="alert warn" style="font-size:12px">Notes internes : jamais visibles du demandeur.</div>
    <div class="row"><${T} value=${s} placeholder="Ajouter une note interne…" onInput=${o=>i(o.currentTarget.value)} />
      <${b} size="sm" icon="plus" busy=${a} disabled=${!s.trim()} onClick=${async()=>{await n(s.trim())&&i("")}}>Ajouter</${b}></div>
    ${e&&e.length?e.map(o=>t`<div key=${o.id} class="card" style="padding:8px 11px">
      <div class="faint" style="font-size:11px">${o.author_name} · ${E(o.created_at)}</div>
      <div style="white-space:pre-wrap;font-size:13px">${o.body}</div></div>`):t`<div class="faint">Aucune note.</div>`}
  </div>`}function ln({html:e}){return t`<div class="paper" dangerouslySetInnerHTML=${{__html:e||""}}></div>`}function dn(e){if(!e||!e.base64)return;let n=atob(e.base64),a=new Uint8Array(n.length);for(let o=0;o<n.length;o++)a[o]=n.charCodeAt(o);let s=URL.createObjectURL(new Blob([a],{type:"application/pdf"})),i=document.createElement("a");i.href=s,i.download=e.filename||"document.pdf",i.click(),setTimeout(()=>URL.revokeObjectURL(s),5e3)}function Be({items:e,selected:n,onSelect:a,render:s,empty:i="Aucun élément."}){return!e||!e.length?t`<${B} text=${i} />`:t`<div class="list">${e.map(o=>t`<div key=${o.id} class=${te("item",n===o.id&&"on")} onClick=${()=>a(o.id)}>${s(o)}</div>`)}</div>`}function _e(e){let[n,a]=y(e||null);return H(()=>{e&&a(e)},[e]),[n,a]}var Gn=e=>e.overdue?"bad":e.due_at&&e.due_at-Date.now()<864e5?"warn":"";function Ji(){let e=M("cases.types"),n=M("jobs.list");return{types:e,jobs:n.data||[]}}function Wi({types:e,onPick:n}){return t`<div class="grid c2">${e.map(a=>t`<button key=${a.id} class="card" style="text-align:left;cursor:pointer" onClick=${()=>n(a)}>
    <div class="row" style="gap:8px"><${ee} name=${a.icon||"folder"} /><b>${a.label}</b></div>
    <div class="muted" style="font-size:12.5px;margin-top:6px">${a.description}</div>
    <div class="faint" style="font-size:11.5px;margin-top:6px">${a.serviceLabel} · délai indicatif ${a.delay} j</div></button>`)}</div>`}function Ki({refs:e,draft:n,type:a,onDone:s,onCancel:i}){let[o,d]=y(n?n.title:""),[u,$]=y(n?n.fields||{}:{}),[r,l]=y(n?n.links||[]:[]),[p,c]=y(n?n.id:null),[m,f]=y(n?n.updated_at:null),[h,C]=j(),A=st(!1),k=st(null),R=()=>({id:p,type:a.id,title:o,fields:u,links:Xe(r)});H(()=>{if(!A.current){A.current=!0;return}return clearTimeout(k.current),k.current=setTimeout(async()=>{try{let J=await S("cases.saveDraft",R());c(J.id),f(J.updated_at)}catch{}},1500),()=>clearTimeout(k.current)},[o,JSON.stringify(u),JSON.stringify(r)]);let L=async()=>{if(clearTimeout(k.current),!await O("Envoyer le dossier ?",`Il sera transmis au service ${a.serviceLabel}. Vous ne pourrez plus le modifier, sauf demande de pièces.`,{okLabel:"Envoyer"}))return;let J=await h(()=>S("cases.submit",R()),"Dossier envoyé.");J&&s(J.id)},N=async()=>{clearTimeout(k.current);let J=await h(()=>S("cases.saveDraft",R()),"Brouillon enregistré.");J&&(c(J.id),f(J.updated_at))},G=e.types.data;return t`<div class="col">
    <div class="row between"><div><div class="classif">Nouveau dossier</div><h2 style="margin:2px 0 0;font:600 18px var(--font-serif)">${a.label}</h2>
      <div class="muted" style="font-size:12.5px">${a.description}</div></div>
      <div class="faint" style="font-size:11.5px">${m?`Brouillon enregistré ${ye(m)}`:"Brouillon non enregistré"}</div></div>
    <${v} title="Informations">
      <div class="col">
        <${g} label="Intitulé (facultatif)" hint="Généré automatiquement si vide."><${T} value=${o} onInput=${J=>d(J.currentTarget.value)} /></${g}>
        <${Hn} type=${a} values=${u} onChange=${$} jobs=${e.jobs} sectors=${G.sectors} />
      </div>
    </${v}>
    <${v} title="Pièces (liens)">
      <${Ye} defs=${a.links} value=${r} onChange=${l} max=${G.maxLinks} hosts=${G.allowedHosts} />
    </${v}>
    ${a.checklist.length?t`<${v} title="Pièces vérifiées par le service"><ul style="margin:0;padding-left:18px">${a.checklist.map(J=>t`<li class="muted">${J}</li>`)}</ul></${v}>`:null}
    <div class="row end">
      <${b} onClick=${i}>Fermer</${b}>
      <${b} icon="download" busy=${C} onClick=${N}>Enregistrer le brouillon</${b}>
      <${b} kind="primary" icon="send" busy=${C} onClick=${L}>Envoyer le dossier</${b}>
    </div>
  </div>`}function Qi({refs:e,data:n,onDone:a}){let s=n.case,[i,o]=y(s.fields||{}),[d,u]=y(s.links||[]),[$,r]=y(""),[l,p]=j(),c=async()=>{await l(()=>S("cases.complete",{id:s.id,fields:i,links:Xe(d),message:$}),"Compléments envoyés.")&&a()};return t`<${v} title="Compléter mon dossier">
    <div class="col">
      <div class="alert warn"><b>Pièces demandées :</b>${s.missing_items&&s.missing_items.length?t`<ul style="margin:6px 0 0;padding-left:18px">${s.missing_items.map(m=>t`<li>${m}</li>`)}</ul>`:" voir le message de l'agent."}</div>
      ${n.type?t`<${Hn} type=${n.type} values=${i} onChange=${o} jobs=${e.jobs} sectors=${e.types.data.sectors} />`:null}
      <${Ye} defs=${n.type?n.type.links:[]} value=${d} onChange=${u} max=${e.types.data.maxLinks} hosts=${e.types.data.allowedHosts} />
      <${g} label="Message à l'agent (facultatif)"><${T} value=${$} onInput=${m=>r(m.currentTarget.value)} /></${g}>
      <div class="row end"><${b} kind="primary" icon="send" busy=${p} onClick=${c}>Renvoyer le dossier complété</${b}></div>
    </div></${v}>`}function Yi({id:e,refs:n,onChanged:a,open:s}){let i=M("cases.get",{id:e},[e]),[o,d]=y("follow"),[u,$]=j();return t`<${_} state=${i}>${r=>{let l=r.case,p=async()=>{await O("Retirer ce dossier ?","Le dossier sera clos sans décision.",{danger:!0,okLabel:"Retirer"})&&await u(()=>S("cases.withdraw",{id:e}),"Dossier retiré.")&&(i.reload(),a())};return t`<div class="col">
      <div class="row between wrap"><div>
        <div class="classif">${l.number}</div>
        <h2 style="margin:2px 0 4px;font:600 18px var(--font-serif)">${l.title}</h2>
        <div class="muted" style="font-size:12.5px">${l.type_label} · déposé le ${F(l.submitted_at)}${l.assignee_name?` · suivi par ${l.assignee_name}`:""}</div></div>
        <div class="row">${["submitted","review","missing"].includes(l.status)?t`<${b} size="sm" kind="danger" busy=${$} onClick=${p}>Retirer</${b}>`:null}
          ${l.decision?t`<${b} size="sm" kind="primary" icon="doc" onClick=${()=>s("citizen.decisions",{id:l.id})}>Voir la décision</${b}>`:null}</div></div>
      <${ds} status=${l.status} />
      ${l.status==="missing"?t`<${Qi} refs=${n} data=${r} onDone=${()=>{i.reload(),a()}} />`:null}
      ${l.decision?t`<div class=${l.decision==="accepted"?"alert ok":"alert bad"}><b>${l.decision==="accepted"?"Demande acceptée":"Demande refusée"}</b> le ${F(l.decided_at)} — ${l.decision_reason}</div>`:null}
      <${Q} value=${o} onChange=${d} tabs=${[{id:"follow",label:"Suivi"},{id:"msg",label:"Messages",count:r.messages.length},{id:"file",label:"Mon dossier"}]} />
      ${o==="follow"?t`<${v}><${qe} events=${r.events} /></${v}>`:null}
      ${o==="msg"?t`<${v}><div class="col">
        <${Re} messages=${r.messages} meSide="citizen" />
        ${l.status!=="closed"?t`<${Ie} busy=${$} onSend=${(c,m)=>u(()=>S("cases.message",{id:e,body:c,links:m}),"Message envoyé.").then(f=>(f&&i.reload(),f))} />`:t`<div class="faint">Dossier clos : messagerie fermée.</div>`}
      </div></${v}>`:null}
      ${o==="file"?t`<div class="col"><${v} title="Informations"><${rn} type=${r.type} fields=${l.fields} jobs=${n.jobs} sectors=${n.types.data.sectors} /></${v}>
        <${v} title="Pièces fournies"><${De} links=${l.links} /></${v}></div>`:null}
    </div>`}}</${_}>`}function cs({params:e={},open:n}){let a=Ji(),s=M("cases.mine"),[i,o]=_e(e.id),[d,u]=y(null),[$,r]=y("active");if(a.types.loading&&!a.types.data)return t`<${z} title="Mes dossiers"><${_} state=${a.types}>${()=>null}</${_}></${z}>`;if(a.types.error)return t`<${z} title="Mes dossiers"><${_} state=${a.types}>${()=>null}</${_}></${z}>`;let l=a.types.data.types,p=(s.data||[]).filter(h=>$==="active"?!["closed"].includes(h.status):!0),c=(s.data||[]).find(h=>h.id===i),m=()=>{o(null),u({type:null,draft:null})},f=d||(c&&c.status==="draft"?{type:l.find(h=>h.id===c.type),draft:c}:null);return t`<${z} title="Mes dossiers" sub="Déposez et suivez vos démarches auprès du gouvernement." actions=${t`<${b} kind="primary" icon="plus" onClick=${m}>Nouveau dossier</${b}>`}>
    <div class="split">
      <${v} flush>
        <div style="padding:10px 12px 0"><${Q} value=${$} onChange=${r} tabs=${[{id:"active",label:"En cours"},{id:"all",label:"Tous"}]} /></div>
        <${_} state=${s}>${()=>t`<${Be} items=${p} selected=${i} onSelect=${h=>{u(null),o(h)}} empty="Aucun dossier. Déposez votre première démarche."
          render=${h=>t`<div class="row between"><b style="font-size:13px" class="ellipsis">${h.title}</b>${h.citizen_unread?t`<${w} tone="gold">Nouveau</${w}>`:null}</div>
            <div class="row between" style="margin-top:4px"><span class="faint mono" style="font-size:11.5px">${h.number||"Brouillon"}</span><${V} status=${h.status} map=${It} /></div>`} />`}</${_}>
      </${v}>
      <div style="min-width:0">
        ${f&&!f.type&&!f.draft?t`<${v} title="Quelle démarche ?"><${Wi} types=${l} onPick=${h=>u({type:h,draft:null})} /></${v}>`:null}
        ${f&&f.type?t`<${Ki} key=${f.draft&&f.draft.id||f.type.id} refs=${a} type=${f.type} draft=${f.draft}
          onCancel=${()=>{u(null),o(null),s.reload()}} onDone=${h=>{u(null),o(h),s.reload()}} />`:null}
        ${f&&f.draft&&!f.type?t`<div class="alert warn">Ce type de dossier n'est plus proposé.
          <${b} size="sm" kind="danger" onClick=${()=>S("cases.withdraw",{id:f.draft.id}).then(()=>{o(null),s.reload()}).catch(h=>pe(h.message,"bad"))}>Supprimer le brouillon</${b}></div>`:null}
        ${!f&&i?t`<${Yi} id=${i} refs=${a} open=${n} onChanged=${s.reload} />`:null}
        ${!f&&!i?t`<${v}><${B} icon="folder" text="Sélectionnez un dossier ou déposez une nouvelle démarche." /></${v}>`:null}
      </div>
    </div>
  </${z}>`}function us({params:e={}}){let n=M("cases.decisions"),a=ue(),[s,i]=_e(e.id),[o,d]=j();return t`<${z} title="Mes décisions" sub="Courriers de décision relatifs à vos dossiers.">
    <${_} state=${n}>${u=>{let $=u.find(r=>r.id===s)||null;return t`<div class="split">
        <${v} flush><${Be} items=${u} selected=${s} onSelect=${i} empty="Aucune décision pour le moment."
          render=${r=>t`<div class="row between"><b style="font-size:13px" class="ellipsis">${r.title}</b><${w} tone=${r.decision==="accepted"?"ok":"bad"}>${r.decision==="accepted"?"Acceptée":"Refusée"}</${w}></div>
            <div class="faint" style="font-size:11.5px;margin-top:3px">${r.number} · ${F(r.decided_at)}</div>`} /></${v}>
        <div style="min-width:0">${$?t`<div class="col">
          <div class="row end">
            ${a.device==="web"?t`<${b} size="sm" icon="download" busy=${d} onClick=${()=>o(()=>S("cases.letterPdf",{id:$.id})).then(dn)}>Télécharger en PDF</${b}>`:null}
            <${b} size="sm" icon="print" onClick=${()=>window.print()}>Imprimer</${b}></div>
          <${ln} html=${$.decision_letter} /></div>`:t`<${v}><${B} icon="doc" text="Sélectionnez une décision." /></${v}>`}</div>
      </div>`}}</${_}>
  </${z}>`}function $s(){let[e,n]=y("pubs"),[a,s]=y(""),i=M(e==="pubs"?"info.publications":null,{kind:a},[a,e]),o=M(e==="dir"?"info.directory":null,{},[e]),[d,u]=y(null);return t`<${z} title="Infos publiques" sub="Décrets, règles en vigueur, annonces et annuaire des services.">
    <${Q} value=${e} onChange=${n} tabs=${[{id:"pubs",label:"Publications"},{id:"dir",label:"Annuaire des services"}]} />
    ${e==="pubs"?t`<${_} state=${i}>${$=>t`<div class="col">
      <div class="row wrap">${[{id:"",label:"Tout"},...$.kinds].map(r=>t`<${b} size="sm" kind=${a===r.id?"primary":""} onClick=${()=>s(r.id)}>${r.label}</${b}>`)}</div>
      ${$.rows.length?$.rows.map(r=>t`<${v} key=${r.id}>
        <div class="row between wrap" style="cursor:pointer" onClick=${()=>u(d===r.id?null:r.id)}>
          <div><div class="row" style="gap:6px"><${w} tone="gold">${r.kindLabel}</${w}><span class="faint mono" style="font-size:11.5px">${r.number}${r.version>1?` · version ${r.version}`:""}</span></div>
            <h3 style="margin:6px 0 2px;font:600 16px var(--font-serif)">${r.title}</h3>${r.summary?t`<div class="muted" style="font-size:13px">${r.summary}</div>`:null}</div>
          <span class="faint" style="font-size:12px">${F(r.published_at)}</span></div>
        ${d===r.id?t`<div class="paper" style="margin-top:12px" dangerouslySetInnerHTML=${{__html:r.body}}></div>`:null}
      </${v}>`):t`<${B} icon="megaphone" text="Aucune publication." />`}</div>`}</${_}>`:null}
    ${e==="dir"?t`<${_} state=${o}>${$=>t`<div class="grid c2">${$.map(r=>t`<${v} key=${r.id} title=${r.label}>
      <${Y} items=${[r.phone&&["Téléphone",r.phone],r.location&&["Adresse",r.location],r.hours&&["Horaires",r.hours]]} />
      ${r.caseTypes.length?t`<div style="margin-top:10px"><div class="faint" style="font-size:11.5px;margin-bottom:4px">DÉMARCHES TRAITÉES</div>
        <div class="row wrap" style="gap:5px">${r.caseTypes.map(l=>t`<${w}>${l.label}</${w}>`)}</div></div>`:null}
    </${v}>`)}</div>`}</${_}>`:null}
  </${z}>`}var Xi=[{id:"active",label:"À traiter"},{id:"missing",label:"Pièces manquantes"},{id:"accepted",label:"Acceptés"},{id:"refused",label:"Refusés"},{id:"closed",label:"Clos"},{id:"all",label:"Tous"}];function Zi({data:e,jobs:n,onClose:a,onDone:s,prefix:i}){let o=e.case,d=e.type&&e.type.registry,[u,$]=y("accepted"),[r,l]=y(""),[p,c]=y(o.business_job||""),[m,f]=j(),h=u==="accepted"&&(d==="create"||d==="takeover"),C=async()=>{await m(()=>S(`${i}.decide`,{id:o.id,decision:u,reason:r,job:p||void 0}),"Décision enregistrée, courrier envoyé.")&&s()};return t`<${q} title=${`Décision — ${o.number}`} onClose=${a} footer=${t`<${b} onClick=${a}>Annuler</${b}>
    <${b} kind=${u==="accepted"?"primary":"danger"} busy=${f} disabled=${!r.trim()||h&&!p} onClick=${C}>${u==="accepted"?"Accepter":"Refuser"} et générer le courrier</${b}>`}>
    <div class="row"><${b} kind=${u==="accepted"?"primary":""} onClick=${()=>$("accepted")}>Accepter</${b}>
      <${b} kind=${u==="refused"?"danger":""} onClick=${()=>$("refused")}>Refuser</${b}></div>
    <${g} label="Motivation *" hint="Reprise dans le courrier de décision adressé au demandeur."><${K} value=${r} onInput=${A=>l(A.currentTarget.value)} /></${g}>
    ${d==="create"||d==="takeover"?t`<${g} label=${`Métier en jeu de l'entreprise${h?" *":""}`} hint="Le registre des entreprises est mis à jour automatiquement à l'acceptation.">
      <${I} placeholder="— Métier —" value=${p} options=${n.map(A=>({value:A.name,label:`${A.label} (${A.name})`}))} onChange=${A=>c(A.currentTarget.value)} /></${g}>`:null}
  </${q}>`}function eo({c:e,onClose:n,onDone:a,prefix:s}){let[i,o]=y(""),[d,u]=y(""),[$,r]=j(),l=i.split(`
`).map(p=>p.trim()).filter(Boolean);return t`<${q} title="Demander des pièces" onClose=${n} footer=${t`<${b} onClick=${n}>Annuler</${b}>
    <${b} kind="primary" busy=${r} disabled=${!l.length&&!d.trim()} onClick=${async()=>{await $(()=>S(`${s}.requestMissing`,{id:e.id,items:l,body:d}),"Demande envoyée au citoyen.")&&a()}}>Envoyer la demande</${b}>`}>
    <${g} label="Pièces à fournir (une par ligne)"><${K} value=${i} onInput=${p=>o(p.currentTarget.value)} placeholder="Justificatif de domicile\nStatuts signés" /></${g}>
    <${g} label="Message"><${K} value=${d} onInput=${p=>u(p.currentTarget.value)} /></${g}>
    <div class="faint" style="font-size:12px">Le délai d'instruction est suspendu jusqu'au complément.</div>
  </${q}>`}function to({id:e,mode:n,onBack:a,jobs:s,sectors:i}){let o=n==="desk"?"desk":"instruction",d=n!=="desk",u=M(`${o}.get`,{id:e},[e]),$=M(d?"instruction.colleagues":null),r=ue(),[l,p]=y("file"),[c,m]=y(null),[f,h]=j(),C=(A,k)=>f(A,k).then(R=>(R&&u.reload(),R));return t`<${_} state=${u}>${A=>{let k=A.case,R=["submitted","review","missing"].includes(k.status),L=A.type&&A.type.checklist||[],N=k.checklist||[];return t`<div class="col">
      <div class="row between wrap">
        <div class="row"><${b} kind="ghost" size="sm" icon="back" onClick=${a}>Retour</${b}>
          <div><div class="classif">${k.number} · ${A.serviceLabel}</div><h2 style="margin:2px 0 0;font:600 18px var(--font-serif)">${k.title}</h2>
          <div class="muted" style="font-size:12.5px">${k.type_label} · ${k.applicant_name} · déposé le ${E(k.submitted_at)}</div></div></div>
        <div class="row wrap"><${V} status=${k.status} map=${It} />
          ${d?t`<${w} tone=${xt[k.priority][1]}>Priorité ${xt[k.priority][0].toLowerCase()}</${w}>`:null}
          ${k.due_at&&R?t`<${w} tone=${Gn(k)}>${k.overdue?"En retard":"Échéance"} : ${F(k.due_at)}</${w}>`:null}</div>
      </div>
      <${v}><div class="row wrap between">
        <div class="row wrap">
          <span class="muted" style="font-size:12.5px">Instructeur : <b>${k.assignee_name||"non assigné"}</b></span>
          ${R&&k.assignee_identifier!==r.role.identifier?t`<${b} size="sm" icon="hand" busy=${h} onClick=${()=>C(()=>S(`${o}.take`,{id:e}),"Dossier pris en charge.")}>Prendre en charge</${b}>`:null}
          ${d&&R&&$.data?t`<${I} style="max-width:200px" placeholder="Assigner à…" value="" options=${$.data.map(G=>({value:G.identifier,label:`${G.name} — ${G.grade}`}))}
            onChange=${G=>G.currentTarget.value&&C(()=>S("instruction.assign",{id:e,identifier:G.currentTarget.value}),"Dossier assigné.")} />`:null}
          ${d?t`<${I} style="max-width:150px" value=${String(k.priority)} options=${xt.map((G,J)=>({value:String(J),label:`Priorité ${G[0].toLowerCase()}`}))}
            onChange=${G=>C(()=>S("instruction.priority",{id:e,priority:Number(G.currentTarget.value)}))} />`:null}
        </div>
        <div class="row wrap">
          ${["submitted","review"].includes(k.status)?t`<${b} size="sm" icon="alert" onClick=${()=>m("missing")}>Demander des pièces</${b}>`:null}
          ${R?t`<${b} size="sm" kind="primary" icon="gavel" onClick=${()=>m("decide")}>Décider</${b}>`:null}
          ${["accepted","refused"].includes(k.status)?t`<${b} size="sm" busy=${h} onClick=${async()=>{await O("Clore ce dossier ?")&&C(()=>S(`${o}.close`,{id:e}),"Dossier clos.")}}>Clore</${b}>`:null}
        </div></div></${v}>
      <${Q} value=${l} onChange=${p} tabs=${[{id:"file",label:"Dossier"},{id:"msg",label:"Messages",count:A.messages.length},{id:"tl",label:"Chronologie"},{id:"notes",label:"Notes internes",count:A.notes.length},k.decision_letter&&{id:"letter",label:"Courrier"}].filter(Boolean)} />
      ${l==="file"?t`<div class="grid c2">
        <${v} title="Informations"><${rn} type=${A.type} fields=${k.fields||{}} jobs=${s} sectors=${i} /></${v}>
        <div class="col"><${v} title="Pièces (liens)"><${De} links=${k.links} /></${v}>
          ${k.missing_items&&k.missing_items.length?t`<${v} title="Dernières pièces demandées"><ul style="margin:0;padding-left:18px">${k.missing_items.map(G=>t`<li>${G}</li>`)}</ul></${v}>`:null}
          ${L.length?t`<${v} title="Vérification des pièces"><div class="col" style="gap:6px">${L.map((G,J)=>t`<${ie} label=${G} checked=${!!N[J]}
            onChange=${ve=>d?C(()=>S("instruction.checklist",{id:e,checked:L.map((Z,U)=>U===J?ve:!!N[U])})):null} />`)}</div>
            ${d?null:t`<div class="faint" style="font-size:11.5px;margin-top:6px">Lecture seule sur cet appareil.</div>`}</${v}>`:null}</div>
      </div>`:null}
      ${l==="msg"?t`<${v}><div class="col"><${Re} messages=${A.messages} meSide="agent" />
        ${k.status!=="closed"?t`<${Ie} busy=${h} templates=${A.templates} vars=${{nom:k.applicant_name,numero:k.number}}
          onSend=${(G,J)=>C(()=>S(`${o}.message`,{id:e,body:G,links:J}),"Message envoyé au demandeur.")} />`:null}</div></${v}>`:null}
      ${l==="tl"?t`<${v}><${qe} events=${A.events} /></${v}>`:null}
      ${l==="notes"?t`<${v}><${jt} notes=${A.notes} busy=${h} onAdd=${G=>C(()=>S(`${o}.note`,{id:e,body:G}),"Note ajoutée.")} /></${v}>`:null}
      ${l==="letter"?t`<div class="col"><div class="row end">${r.device==="web"?t`<${b} size="sm" icon="download" onClick=${()=>f(()=>S("cases.letterPdf",{id:e})).then(dn)}>PDF</${b}>`:null}
        <${b} size="sm" icon="print" onClick=${()=>window.print()}>Imprimer</${b}></div><${ln} html=${k.decision_letter} /></div>`:null}
      ${c==="decide"?t`<${Zi} data=${A} jobs=${s} prefix=${o} onClose=${()=>m(null)} onDone=${()=>{m(null),u.reload()}} />`:null}
      ${c==="missing"?t`<${eo} c=${k} prefix=${o} onClose=${()=>m(null)} onDone=${()=>{m(null),u.reload()}} />`:null}
    </div>`}}</${_}>`}function Jn({params:e={},mode:n="instruction"}){let a=n==="desk"?"desk":"instruction",[s,i]=y("active"),[o,d]=y(""),[u,$]=y(""),[r,l]=y(""),[p,c]=y(""),[m,f]=y(!1),[h,C]=_e(e.id),A={status:s,assignee:o,type:u,service:r,q:p,overdue:m},k=M(`${a}.list`,A,[h]),R=M("cases.types"),L=M("jobs.list"),N=R.data&&R.data.types||[],G=n==="desk"?"Dossiers de mon service":"Instruction des dossiers";if(h)return t`<${z} title=${G}><${to} id=${h} mode=${n} jobs=${L.data||[]} sectors=${R.data&&R.data.sectors||[]} onBack=${()=>{C(null),k.reload()}} /></${z}>`;let J=k.data&&k.data.counts||{},ve=k.data&&k.data.services||[];return t`<${z} title=${G} sub=${n==="desk"?"Dossiers citoyens adressés à votre service.":"File des dossiers citoyens du M.C.C.A."}
    actions=${t`<${ne} value=${p} onInput=${c} placeholder="N°, intitulé, demandeur…" />`}>
    <div class="grid c4">
      <${D} label="Nouveaux" value=${J.submitted||0} />
      <${D} label="En instruction" value=${J.review||0} />
      <${D} label="Pièces manquantes" value=${J.missing||0} tone=${J.missing?"warn":""} />
      <${D} label="En retard" value=${J.overdue||0} tone=${J.overdue?"bad":""} hint=${`${J.mine||0} assigné(s) à moi`} />
    </div>
    <${Q} value=${s} onChange=${i} tabs=${Xi} />
    <div class="row wrap">
      <${I} style="max-width:170px" value=${o} onChange=${Z=>d(Z.currentTarget.value)} options=${[{value:"",label:"Tous les instructeurs"},{value:"me",label:"Assignés à moi"},{value:"none",label:"Non assignés"}]} />
      <${I} style="max-width:220px" value=${u} onChange=${Z=>$(Z.currentTarget.value)} options=${[{value:"",label:"Tous les types"},...N.map(Z=>({value:Z.id,label:Z.label}))]} />
      ${ve.length>1?t`<${I} style="max-width:200px" value=${r} onChange=${Z=>l(Z.currentTarget.value)} options=${[{value:"",label:"Tous les services"},...ve.map(Z=>({value:Z.id,label:Z.label}))]} />`:null}
      <${ie} label="En retard uniquement" checked=${m} onChange=${f} />
    </div>
    <${v} flush><${_} state=${k}>${Z=>t`<${P} rows=${Z.rows} onRow=${U=>C(U.id)} empty="Aucun dossier." maxHeight=${520} columns=${[{key:"number",label:"N°",width:"120px",render:U=>t`<span class="mono" style="font-size:12px">${U.number}</span>${U.agent_unread?t` <${w} tone="gold">•</${w}>`:null}`},{key:"title",label:"Dossier",render:U=>t`<div class="ellipsis" style="max-width:260px"><b>${U.title}</b></div><div class="faint" style="font-size:11.5px">${U.applicant_name}</div>`},{key:"status",label:"Statut",render:U=>t`<${V} status=${U.status} map=${It} />`},n!=="desk"&&{key:"priority",label:"Priorité",render:U=>U.priority?t`<${w} tone=${xt[U.priority][1]}>${xt[U.priority][0]}</${w}>`:t`<span class="faint">—</span>`},{key:"assignee_name",label:"Instructeur",render:U=>U.assignee_name||t`<span class="faint">—</span>`},{key:"due_at",label:"Échéance",render:U=>["submitted","review"].includes(U.status)?t`<span class=${Gn(U)}>${F(U.due_at)}${U.overdue?" · retard":""}</span>`:t`<span class="faint">—</span>`}].filter(Boolean)} />`}</${_}></${v}>
  </${z}>`}var ps=e=>t`<${Jn} ...${e} mode="desk" />`;function no({onClose:e,onDone:n}){let a=M("subsidies.settings"),[s,i]=y({amount:"",weeks:"1",reason:"",usage:""}),[o,d]=y([]),[u,$]=j(),r=m=>f=>i({...s,[m]:f.currentTarget.value}),l=a.data||{},p=(Number(s.amount)||0)*(Number(s.weeks)||1),c=async()=>{let m=await u(()=>S("subsidies.create",{...s,amount:Number(s.amount),weeks:Number(s.weeks),links:Xe(o)}),"Demande transmise au M.C.C.A.");m&&n(m.id)};return t`<${q} wide title="Nouvelle demande de subvention" onClose=${e} footer=${t`<${b} onClick=${e}>Annuler</${b}>
    <${b} kind="primary" icon="send" busy=${$} disabled=${!s.amount||!s.reason.trim()||!s.usage.trim()} onClick=${c}>Déposer la demande</${b}>`}>
    <div class="alert info" style="font-size:12.5px">Circuit : le M.C.C.A instruit votre demande (pièces, montant, avis), puis le Gouverneur valide la transaction. Les versements sont ensuite automatiques chaque semaine.</div>
    <div class="grid c2">
      <${g} label="Montant par versement *" hint=${l.maxAmount?`Entre ${x(l.minAmount)} et ${x(l.maxAmount)}`:""}><${T} type="number" min="0" value=${s.amount} onInput=${r("amount")} /></${g}>
      <${g} label="Nombre de versements hebdomadaires *" hint="1 = versement unique."><${T} type="number" min="1" max=${l.maxWeeks||12} value=${s.weeks} onInput=${r("weeks")} /></${g}>
    </div>
    <div class="faint">Total demandé : <b class="gold">${x(p)}</b></div>
    <${g} label="Motif *"><${K} value=${s.reason} onInput=${r("reason")} /></${g}>
    <${g} label="Usage prévu des fonds *"><${K} value=${s.usage} onInput=${r("usage")} /></${g}>
    <${g} label=${`Justificatifs${l.requireLinks?` (au moins ${l.requireLinks})`:""}`}><${Ye} value=${o} onChange=${d} max=${6} hosts=${l.allowedHosts} /></${g}>
  </${q}>`}function ao({id:e,onChanged:n}){let a=M("subsidies.get",{id:e},[e]),[s,i]=y("follow"),[o,d]=y([]),[u,$]=y(""),[r,l]=j(),p=(c,m)=>r(c,m).then(f=>(f&&(a.reload(),n()),f));return t`<${_} state=${a}>${c=>{let m=c.request,f=m.amount_proposed??m.amount_requested;return t`<div class="col">
      <div class="row between wrap"><div><div class="classif">${m.number}</div>
        <h2 style="margin:2px 0 0;font:600 18px var(--font-serif)">Subvention — ${m.job_label}</h2>
        <div class="muted" style="font-size:12.5px">Déposée le ${F(m.created_at)} par ${m.requester_name}${m.created_by_mcca?" (M.C.C.A)":""}</div></div>
        <div class="row"><${V} status=${m.status} map=${Qe} /><${Le} kind="subsidy_notice" refId=${m.id} />
          ${["submitted","review","missing"].includes(m.status)?t`<${b} size="sm" kind="danger" busy=${l} onClick=${async()=>{await O("Retirer la demande ?","",{danger:!0})&&p(()=>S("subsidies.withdraw",{id:e}),"Demande retirée.")}}>Retirer</${b}>`:null}</div></div>
      <div class="grid c3">
        <${D} label="Montant demandé" value=${x(m.amount_requested)} hint=${`× ${m.weeks_requested} versement(s)`} />
        <${D} label=${m.amount_proposed!=null?"Montant retenu":"Total demandé"} value=${x(f*m.weeks)} hint=${`${x(f)} × ${m.weeks}`} tone=${m.amount_proposed!=null?"gold":""} />
        <${D} label="Déjà versé" value=${x(m.paid_total)} hint=${`${m.paid_weeks}/${m.weeks} versement(s)`} tone=${m.paid_total?"ok":""} />
      </div>
      ${m.status==="missing"?t`<${v} title="Pièces complémentaires demandées"><div class="col">
        <div class="alert warn" style="white-space:pre-wrap">${m.missing_note}</div>
        <${Ye} value=${o} onChange=${d} max=${6} />
        <${g} label="Message (facultatif)"><${T} value=${u} onInput=${h=>$(h.currentTarget.value)} /></${g}>
        <div class="row end"><${b} kind="primary" busy=${l} onClick=${()=>p(()=>S("subsidies.complete",{id:e,links:Xe(o),message:u}),"Compléments envoyés.")}>Envoyer les compléments</${b}></div>
      </div></${v}>`:null}
      ${m.status==="refused"&&m.gov_reason?t`<div class="alert bad"><b>Refus :</b> ${m.gov_reason}</div>`:null}
      <${Q} value=${s} onChange=${i} tabs=${[{id:"follow",label:"Suivi"},{id:"msg",label:"Messages",count:c.messages.length},{id:"file",label:"Demande"}]} />
      ${s==="follow"?t`<${v}><${qe} events=${c.events} /></${v}>`:null}
      ${s==="msg"?t`<${v}><div class="col"><${Re} messages=${c.messages} meSide="citizen" />
        ${["done","refused"].includes(m.status)?null:t`<${Ie} busy=${l} onSend=${(h,C)=>p(()=>S("subsidies.message",{id:e,body:h,links:C}),"Message envoyé.")} />`}</div></${v}>`:null}
      ${s==="file"?t`<${v}><${Y} items=${[["Motif",t`<div style="white-space:pre-wrap">${m.reason}</div>`],["Usage prévu",t`<div style="white-space:pre-wrap">${m.usage_plan}</div>`],["Justificatifs",t`<${De} links=${m.links} />`]]} /></${v}>`:null}
    </div>`}}</${_}>`}function ms({params:e={}}){let n=M("subsidies.mine"),[a,s]=_e(e.id),[i,o]=y(!1);return t`<${z} title="Subventions" sub="Demandez une aide de l'État et suivez son versement." actions=${t`<${b} kind="primary" icon="plus" onClick=${()=>o(!0)}>Nouvelle demande</${b}>`}>
    <div class="split">
      <${v} flush><${_} state=${n}>${d=>t`<${Be} items=${d} selected=${a} onSelect=${s} empty="Aucune demande de subvention."
        render=${u=>t`<div class="row between"><b style="font-size:13px">${x((u.amount_proposed??u.amount_requested)*u.weeks)}</b>${u.boss_unread?t`<${w} tone="gold">Nouveau</${w}>`:null}</div>
          <div class="row between" style="margin-top:4px"><span class="faint mono" style="font-size:11.5px">${u.number}</span><${V} status=${u.status} map=${Qe} /></div>`} />`}</${_}></${v}>
      <div style="min-width:0">${a?t`<${ao} id=${a} onChanged=${n.reload} />`:t`<${v}><${B} icon="coins" text="Sélectionnez une demande ou déposez-en une nouvelle." /></${v}>`}</div>
    </div>
    ${i?t`<${no} onClose=${()=>o(!1)} onDone=${d=>{o(!1),s(d),n.reload()}} />`:null}
  </${z}>`}function so({onClose:e,onDone:n}){let a=M("tickets.subjects"),[s,i]=y({subject:"",title:"",body:""}),[o,d]=y([]),[u,$]=j(),r=l=>p=>i({...s,[l]:p.currentTarget.value});return t`<${q} title="Écrire au M.C.C.A" onClose=${e} footer=${t`<${b} onClick=${e}>Annuler</${b}>
    <${b} kind="primary" icon="send" busy=${$} disabled=${!s.subject||!s.title.trim()||!s.body.trim()} onClick=${async()=>{let l=await u(()=>S("tickets.open",{...s,links:Xe(o)}),"Message envoyé.");l&&n(l.id)}}>Envoyer</${b}>`}>
    <${g} label="Sujet *"><${I} placeholder="— Sujet —" value=${s.subject} options=${(a.data||[]).map(l=>({value:l.id,label:l.label}))} onChange=${r("subject")} /></${g}>
    <${g} label="Objet *"><${T} value=${s.title} onInput=${r("title")} /></${g}>
    <${g} label="Message *"><${K} value=${s.body} onInput=${r("body")} /></${g}>
    <${g} label="Pièces (liens)"><${Ye} value=${o} onChange=${d} max=${4} /></${g}>
  </${q}>`}function io({id:e,onChanged:n}){let a=M("tickets.get",{id:e},[e]),[s,i]=j(),o=(d,u)=>s(d,u).then($=>($&&(a.reload(),n()),$));return t`<${_} state=${a}>${d=>t`<div class="col">
    <div class="row between wrap"><div><div class="classif">${d.ticket.number} · ${d.ticket.subjectLabel}</div><h2 style="margin:2px 0 0;font:600 17px var(--font-serif)">${d.ticket.title}</h2></div>
      <div class="row"><${V} status=${d.ticket.status} map=${ht} />
        ${d.ticket.status!=="closed"?t`<${b} size="sm" busy=${i} onClick=${()=>o(()=>S("tickets.close",{id:e}),"Conversation close.")}>Clore</${b}>`:null}</div></div>
    <${v}><div class="col"><${Re} messages=${d.messages} meSide="citizen" />
      ${d.ticket.status!=="closed"?t`<${Ie} busy=${i} onSend=${(u,$)=>o(()=>S("tickets.reply",{id:e,body:u,links:$}),"Message envoyé.")} />`:t`<div class="faint">Conversation close.</div>`}</div></${v}>
  </div>`}</${_}>`}function oo(){let e=M("appointments.available"),n=M("appointments.mine"),a=M("tickets.mine"),[s,i]=y(null),[o,d]=y(""),[u,$]=y(""),[r,l]=j(),p=()=>{e.reload(),n.reload()};return t`<div class="col">
    <${v} title="Mes rendez-vous"><${_} state=${n}>${c=>t`<${P} rows=${c} empty="Aucun rendez-vous." columns=${[{key:"starts_at",label:"Date",render:m=>E(m.starts_at)},{key:"agent_name",label:"Agent"},{key:"location",label:"Lieu"},{key:"subject",label:"Objet"},{key:"status",label:"Statut",render:m=>t`<${V} status=${m.status} map=${Et} />${m.cancel_reason?t`<div class="faint" style="font-size:11px">${m.cancel_reason}</div>`:null}`},{key:"x",label:"",render:m=>m.status==="booked"&&m.starts_at>Date.now()?t`<${b} size="sm" kind="danger" busy=${l} onClick=${async()=>{await O("Annuler ce rendez-vous ?","",{danger:!0})&&await r(()=>S("appointments.cancel",{id:m.id}),"Rendez-vous annulé.")&&p()}}>Annuler</${b}>`:null}]} />`}</${_}></${v}>
    <${v} title="Créneaux disponibles"><${_} state=${e}>${c=>t`<${P} rows=${c} empty="Aucun créneau publié pour le moment." maxHeight=${300} columns=${[{key:"starts_at",label:"Date",render:m=>E(m.starts_at)},{key:"d",label:"Durée",render:m=>`${Math.round((m.ends_at-m.starts_at)/6e4)} min`},{key:"agent_name",label:"Agent"},{key:"location",label:"Lieu"},{key:"x",label:"",render:m=>t`<${b} size="sm" kind="primary" onClick=${()=>{i(m),d(""),$("")}}>Réserver</${b}>`}]} />`}</${_}></${v}>
    ${s?t`<${q} title=${`Réserver — ${E(s.starts_at)}`} onClose=${()=>i(null)} footer=${t`<${b} onClick=${()=>i(null)}>Annuler</${b}>
      <${b} kind="primary" busy=${l} disabled=${!o.trim()} onClick=${async()=>{await r(()=>S("appointments.book",{slotId:s.id,subject:o,ticketId:u||void 0}),"Rendez-vous réservé.")&&(i(null),p())}}>Confirmer</${b}>`}>
      <${g} label="Objet du rendez-vous *"><${T} value=${o} onInput=${c=>d(c.currentTarget.value)} /></${g}>
      <${g} label="Rattacher à une conversation (facultatif)"><${I} placeholder="— Aucune —" value=${u} onChange=${c=>$(c.currentTarget.value)}
        options=${(a.data||[]).filter(c=>c.status!=="closed").map(c=>({value:c.id,label:`${c.number} — ${c.title}`}))} /></${g}>
    </${q}>`:null}
  </div>`}function vs({params:e={}}){let[n,a]=y(e.tab==="rdv"?"rdv":"msg"),s=M("tickets.mine"),[i,o]=_e(e.ticket),[d,u]=y(!1);return t`<${z} title="Contacter le M.C.C.A" sub="Questions, contestations, signalements et rendez-vous (facultatif)."
    actions=${n==="msg"?t`<${b} kind="primary" icon="plus" onClick=${()=>u(!0)}>Nouveau message</${b}>`:null}>
    <${Q} value=${n} onChange=${a} tabs=${[{id:"msg",label:"Messages"},{id:"rdv",label:"Rendez-vous"}]} />
    ${n==="msg"?t`<div class="split">
      <${v} flush><${_} state=${s}>${$=>t`<${Be} items=${$} selected=${i} onSelect=${o} empty="Aucune conversation."
        render=${r=>t`<div class="row between"><b class="ellipsis" style="font-size:13px">${r.title}</b>${r.boss_unread?t`<${w} tone="gold">Réponse</${w}>`:null}</div>
          <div class="row between" style="margin-top:4px"><span class="faint" style="font-size:11.5px">${r.subjectLabel}</span><${V} status=${r.status} map=${ht} /></div>`} />`}</${_}></${v}>
      <div style="min-width:0">${i?t`<${io} id=${i} onChanged=${s.reload} />`:t`<${v}><${B} icon="chat" text="Sélectionnez une conversation." /><div class="faint" style="text-align:center;font-size:12px">Hotline en jeu : 999-9999</div></${v}>`}</div>
    </div>`:t`<${oo} />`}
    ${d?t`<${so} onClose=${()=>u(!1)} onDone=${$=>{u(!1),o($),s.reload()}} />`:null}
  </${z}>`}function ro({r:e,onClose:n,onDone:a}){let[s,i]=y(String(e.amount_proposed??e.amount_requested)),[o,d]=y(String(e.weeks)),[u,$]=y(e.opinion||""),[r,l]=j();return t`<${q} title=${`Avis favorable — ${e.number}`} onClose=${n} footer=${t`<${b} onClick=${n}>Annuler</${b}>
    <${b} kind="primary" busy=${l} disabled=${!u.trim()} onClick=${async()=>{await r(()=>S("subsidies.propose",{id:e.id,amount:Number(s),weeks:Number(o),opinion:u}),"Transmise au Gouverneur.")&&a()}}>Transmettre au Gouverneur</${b}>`}>
    <div class="grid c2">
      <${g} label="Montant par versement" hint=${`Demandé : ${x(e.amount_requested)}`}><${T} type="number" min="0" value=${s} onInput=${p=>i(p.currentTarget.value)} /></${g}>
      <${g} label="Versements hebdomadaires" hint=${`Demandés : ${e.weeks_requested}`}><${T} type="number" min="1" value=${o} onInput=${p=>d(p.currentTarget.value)} /></${g}>
    </div>
    <div class="faint">Total : <b class="gold">${x((Number(s)||0)*(Number(o)||0))}</b></div>
    <${g} label="Avis motivé du M.C.C.A *" hint="Visible du Gouverneur, pas de l'entreprise."><${K} value=${u} onInput=${p=>$(p.currentTarget.value)} /></${g}>
  </${q}>`}function lo({onClose:e,onDone:n}){let a=M("jobs.list"),[s,i]=y({job:"",amount:"",weeks:"1",reason:"",usage:""}),[o,d]=j(),u=$=>r=>i({...s,[$]:r.currentTarget.value});return t`<${q} title="Demande au nom d'une entreprise" onClose=${e} footer=${t`<${b} onClick=${e}>Annuler</${b}>
    <${b} kind="primary" busy=${d} disabled=${!s.job||!s.amount||!s.reason.trim()||!s.usage.trim()} onClick=${async()=>{let $=await o(()=>S("subsidies.createFor",{...s,amount:Number(s.amount),weeks:Number(s.weeks)}),"Demande créée.");$&&n($.id)}}>Créer</${b}>`}>
    <${g} label="Entreprise *"><${I} placeholder="— Entreprise —" value=${s.job} options=${(a.data||[]).map($=>({value:$.name,label:$.label}))} onChange=${u("job")} /></${g}>
    <div class="grid c2"><${g} label="Montant par versement *"><${T} type="number" value=${s.amount} onInput=${u("amount")} /></${g}>
      <${g} label="Versements *"><${T} type="number" min="1" value=${s.weeks} onInput=${u("weeks")} /></${g}></div>
    <${g} label="Motif *"><${K} value=${s.reason} onInput=${u("reason")} /></${g}>
    <${g} label="Usage prévu *"><${K} value=${s.usage} onInput=${u("usage")} /></${g}>
  </${q}>`}function co({id:e,onBack:n}){let a=M("subsidies.detail",{id:e},[e]),s=M("subsidies.colleagues"),[i,o]=y("file"),[d,u]=y(null),[$,r]=j(),l=(p,c)=>$(p,c).then(m=>(m&&a.reload(),m));return t`<${_} state=${a}>${p=>{let c=p.request,m=["submitted","review","missing"].includes(c.status);return t`<div class="col">
      <div class="row between wrap">
        <div class="row"><${b} kind="ghost" size="sm" icon="back" onClick=${n}>Retour</${b}>
          <div><div class="classif">${c.number}</div><h2 style="margin:2px 0 0;font:600 18px var(--font-serif)">${c.job_label}</h2>
            <div class="muted" style="font-size:12.5px">Déposée le ${E(c.created_at)} par ${c.requester_name}${c.created_by_mcca?" (M.C.C.A)":""}</div></div></div>
        <div class="row"><${V} status=${c.status} map=${Qe} /><${Le} kind="subsidy_notice" refId=${c.id} /></div>
      </div>
      <div class="grid c3">
        <${D} label="Demandé" value=${x(c.amount_requested*c.weeks_requested)} hint=${`${x(c.amount_requested)} × ${c.weeks_requested}`} />
        <${D} label="Proposé" value=${c.amount_proposed!=null?x(c.amount_proposed*c.weeks):"—"} hint=${c.amount_proposed!=null?`${x(c.amount_proposed)} × ${c.weeks}`:""} tone="gold" />
        <${D} label="Versé" value=${x(c.paid_total)} hint=${`${c.paid_weeks}/${c.weeks}`} />
      </div>
      <${v}><div class="row wrap between">
        <div class="row wrap"><span class="muted" style="font-size:12.5px">Instructeur : <b>${c.assignee_name||"non assigné"}</b></span>
          ${m&&s.data?t`<${I} style="max-width:210px" placeholder="Assigner à…" value="" options=${s.data.map(f=>({value:f.identifier,label:f.name}))}
            onChange=${f=>f.currentTarget.value&&l(()=>S("subsidies.assign",{id:e,identifier:f.currentTarget.value}),"Demande assignée.")} />`:null}
          ${m?t`<${b} size="sm" icon="hand" onClick=${()=>l(()=>S("subsidies.assign",{id:e}),"Prise en charge.")}>Prendre</${b}>`:null}</div>
        <div class="row wrap">
          ${["submitted","review"].includes(c.status)?t`<${b} size="sm" icon="alert" busy=${r} onClick=${async()=>{let f=await O("Demander des pièces","",{okLabel:"Envoyer",input:{label:"Pièces demandées",required:!0}});f&&l(()=>S("subsidies.requestMissing",{id:e,body:f}),"Demande envoyée.")}}>Pièces</${b}>`:null}
          ${["submitted","review"].includes(c.status)?t`<${b} size="sm" kind="primary" icon="check" onClick=${()=>u("propose")}>Avis favorable</${b}>`:null}
          ${m?t`<${b} size="sm" kind="danger" busy=${r} onClick=${async()=>{let f=await O("Refuser la demande","La demande sera refusée sans passer par le Gouverneur.",{danger:!0,okLabel:"Refuser",input:{label:"Motif",required:!0}});f&&l(()=>S("subsidies.reject",{id:e,reason:f}),"Demande refusée.")}}>Refuser</${b}>`:null}
          ${c.status==="awaiting_gov"?t`<${b} size="sm" busy=${r} onClick=${()=>l(()=>S("subsidies.recall",{id:e}),"Demande rappelée en instruction.")}>Rappeler en instruction</${b}>`:null}
        </div></div></${v}>
      ${c.opinion?t`<div class="alert info"><b>Avis du M.C.C.A</b>${c.proposed_by_name?` (${c.proposed_by_name})`:""} : ${c.opinion}</div>`:null}
      ${c.gov_name?t`<div class=${c.status==="refused"?"alert bad":"alert ok"}>Gouverneur : ${c.gov_name} — ${E(c.decided_at)}${c.gov_reason?` — ${c.gov_reason}`:""}</div>`:null}
      <${Q} value=${i} onChange=${o} tabs=${[{id:"file",label:"Demande"},{id:"msg",label:"Messages",count:p.messages.length},{id:"tl",label:"Chronologie"},{id:"notes",label:"Notes internes",count:p.notes.length},{id:"hist",label:"Historique entreprise"}]} />
      ${i==="file"?t`<${v}><${Y} items=${[["Motif",t`<div style="white-space:pre-wrap">${c.reason}</div>`],["Usage prévu",t`<div style="white-space:pre-wrap">${c.usage_plan}</div>`],["Justificatifs",t`<${De} links=${c.links} />`]]} /></${v}>`:null}
      ${i==="msg"?t`<${v}><div class="col"><${Re} messages=${p.messages} meSide="agent" />
        <${Ie} busy=${r} onSend=${(f,h)=>l(()=>S("subsidies.reply",{id:e,body:f,links:h}),"Message envoyé.")} /></div></${v}>`:null}
      ${i==="tl"?t`<${v}><${qe} events=${p.events} /></${v}>`:null}
      ${i==="notes"?t`<${v}><${jt} notes=${p.notes} busy=${r} onAdd=${f=>l(()=>S("subsidies.note",{id:e,body:f}),"Note ajoutée.")} /></${v}>`:null}
      ${i==="hist"?t`<${v}><${P} rows=${p.history} empty="Aucune autre demande." columns=${[{key:"number",label:"N°"},{key:"created_at",label:"Date",render:f=>F(f.created_at)},{key:"amount",label:"Montant",num:!0,render:f=>`${x(f.amount)} × ${f.weeks}`},{key:"status",label:"Statut",render:f=>t`<${V} status=${f.status} map=${Qe} />`}]} /></${v}>`:null}
      ${d==="propose"?t`<${ro} r=${c} onClose=${()=>u(null)} onDone=${()=>{u(null),a.reload()}} />`:null}
    </div>`}}</${_}>`}function bs({params:e={}}){let[n,a]=y("open"),[s,i]=y(""),[o,d]=y(""),[u,$]=_e(e.id),[r,l]=y(!1),p=M("subsidies.queue",{status:n,assignee:s,q:o},[u]);if(u)return t`<${z} title="Subventions"><${co} id=${u} onBack=${()=>{$(null),p.reload()}} /></${z}>`;let c=p.data&&p.data.counts||{};return t`<${z} title="Subventions" sub="Instruction des demandes ; le Gouverneur valide ensuite la transaction."
    actions=${t`<${ne} value=${o} onInput=${d} /><${b} icon="plus" onClick=${()=>l(!0)}>Au nom d'une entreprise</${b}>`}>
    <div class="grid c4">
      <${D} label="À instruire" value=${(c.submitted||0)+(c.review||0)} />
      <${D} label="Pièces manquantes" value=${c.missing||0} tone=${c.missing?"warn":""} />
      <${D} label="Chez le Gouverneur" value=${c.awaiting_gov||0} tone="gold" />
      <${D} label="Versements en cours" value=${(c.active||0)+(c.approved||0)} tone="ok" />
    </div>
    <${Q} value=${n} onChange=${a} tabs=${[{id:"open",label:"En instruction"},{id:"awaiting_gov",label:"En attente du Gouverneur"},{id:"active",label:"Actives"},{id:"done",label:"Versées"},{id:"refused",label:"Refusées"},{id:"all",label:"Toutes"}]} />
    <div class="row"><${I} style="max-width:200px" value=${s} onChange=${m=>i(m.currentTarget.value)} options=${[{value:"",label:"Tous les instructeurs"},{value:"me",label:"Assignées à moi"},{value:"none",label:"Non assignées"}]} /></div>
    <${v} flush><${_} state=${p}>${m=>t`<${P} rows=${m.rows} onRow=${f=>$(f.id)} maxHeight=${480} empty="Aucune demande." columns=${[{key:"number",label:"N°",render:f=>t`<span class="mono" style="font-size:12px">${f.number}</span>${f.agent_unread?t` <${w} tone="gold">•</${w}>`:null}`},{key:"job_label",label:"Entreprise"},{key:"amount",label:"Montant",num:!0,render:f=>`${x(f.amount_proposed??f.amount_requested)} × ${f.weeks}`},{key:"status",label:"Statut",render:f=>t`<${V} status=${f.status} map=${Qe} />`},{key:"assignee_name",label:"Instructeur",render:f=>f.assignee_name||t`<span class="faint">—</span>`},{key:"created_at",label:"Dépôt",render:f=>F(f.created_at)}]} />`}</${_}></${v}>
    ${r?t`<${lo} onClose=${()=>l(!1)} onDone=${m=>{l(!1),$(m)}} />`:null}
  </${z}>`}function uo({id:e,onChanged:n}){let a=M("inbox.get",{id:e},[e]),s=M("inbox.colleagues"),[i,o]=y("msg"),[d,u]=j(),$=(r,l)=>d(r,l).then(p=>(p&&(a.reload(),n()),p));return t`<${_} state=${a}>${r=>{let l=r.ticket;return t`<div class="col">
      <div class="row between wrap"><div><div class="classif">${l.number} · ${l.subjectLabel}</div><h2 style="margin:2px 0 0;font:600 17px var(--font-serif)">${l.title}</h2>
        <div class="muted" style="font-size:12.5px">${l.job_label} · ${l.opened_by_name}</div></div>
        <div class="row wrap"><${V} status=${l.status} map=${ht} />
          ${s.data?t`<${I} style="max-width:180px" placeholder=${l.assignee_name?`Suivi : ${l.assignee_name}`:"Attribuer…"} value="" options=${s.data.map(p=>({value:p.identifier,label:p.name}))}
            onChange=${p=>p.currentTarget.value&&$(()=>S("inbox.assign",{id:e,identifier:p.currentTarget.value}),"Conversation attribuée.")} />`:null}
          <${b} size="sm" busy=${u} onClick=${()=>$(()=>S("inbox.setStatus",{id:e,status:l.status==="closed"?"open":"closed"}),l.status==="closed"?"Conversation rouverte.":"Conversation close.")}>${l.status==="closed"?"Rouvrir":"Clore"}</${b}></div></div>
      <${Q} value=${i} onChange=${o} tabs=${[{id:"msg",label:"Messages",count:r.messages.length},{id:"notes",label:"Notes internes",count:r.notes.length},{id:"tl",label:"Chronologie"}]} />
      ${i==="msg"?t`<${v}><div class="col"><${Re} messages=${r.messages} meSide="agent" />
        ${r.appointments.length?t`<div class="alert info">Rendez-vous : ${r.appointments.map(p=>`${E(p.starts_at)} (${(Et[p.status]||[p.status])[0]})`).join(" · ")}</div>`:null}
        <${Ie} busy=${u} templates=${r.templates} vars=${{nom:l.opened_by_name,numero:l.number}}
          onSend=${(p,c,m)=>$(()=>S("inbox.reply",{id:e,body:p,links:c,close:!!(m&&m.close)}),"Réponse envoyée.")}
          extra=${(p,c)=>t`<${b} size="sm" disabled=${!p.trim()} onClick=${()=>c({close:!0})}>Répondre et clore</${b}>`} /></div></${v}>`:null}
      ${i==="notes"?t`<${v}><${jt} notes=${r.notes} busy=${u} onAdd=${p=>$(()=>S("inbox.note",{id:e,body:p}),"Note ajoutée.")} /></${v}>`:null}
      ${i==="tl"?t`<${v}><${qe} events=${r.events} /></${v}>`:null}
    </div>`}}</${_}>`}function $o(){let[e,n]=y("mine"),a=M("appointments.agenda",{scope:e},[e]),[s,i]=y({date:"",time:"14:00",duration:"30",count:"4",location:""}),[o,d]=j(),u=l=>p=>i({...s,[l]:p.currentTarget.value}),$=async()=>{let l=new Date(`${s.date}T${s.time}:00`).getTime();Number.isFinite(l)&&await o(()=>S("appointments.createSlots",{start:l,duration:Number(s.duration),count:Number(s.count),location:s.location}),"Créneaux publiés.")&&a.reload()},r=async l=>{let p=await O("Annuler ce créneau ?",l.status==="booked"?`L'entreprise ${l.job_label} sera prévenue.`:"",{danger:!0,okLabel:"Annuler le créneau",input:{label:"Motif (facultatif)"}});p!==null&&p!==!1&&await o(()=>S("appointments.cancelSlot",{id:l.id,reason:p}),"Créneau annulé.")&&a.reload()};return t`<div class="col">
    <${v} title="Publier des créneaux"><div class="row wrap" style="align-items:flex-end">
      <${g} label="Date"><${T} type="date" value=${s.date} onInput=${u("date")} /></${g}>
      <${g} label="Début"><${T} type="time" value=${s.time} onInput=${u("time")} /></${g}>
      <${g} label="Durée (min)"><${T} type="number" style="width:90px" value=${s.duration} onInput=${u("duration")} /></${g}>
      <${g} label="Nombre"><${T} type="number" style="width:80px" value=${s.count} onInput=${u("count")} /></${g}>
      <${g} label="Lieu"><${T} value=${s.location} placeholder="Bureau du M.C.C.A" onInput=${u("location")} /></${g}>
      <${b} kind="primary" icon="plus" busy=${d} disabled=${!s.date||!s.time} onClick=${$}>Publier</${b}>
    </div></${v}>
    <${v} title="Agenda" actions=${t`<${I} value=${e} onChange=${l=>n(l.currentTarget.value)} options=${[{value:"mine",label:"Mes créneaux"},{value:"all",label:"Tout le service"}]} />`}>
      <${_} state=${a}>${l=>t`<${P} rows=${l} maxHeight=${360} empty="Aucun créneau." columns=${[{key:"starts_at",label:"Date",render:p=>E(p.starts_at)},{key:"d",label:"Durée",render:p=>`${Math.round((p.ends_at-p.starts_at)/6e4)} min`},e==="all"&&{key:"agent_name",label:"Agent"},{key:"job_label",label:"Entreprise",render:p=>p.job_label?t`<b>${p.job_label}</b><div class="faint" style="font-size:11.5px">${p.subject||""}</div>`:t`<span class="faint">—</span>`},{key:"status",label:"Statut",render:p=>t`<${V} status=${p.status} map=${Et} />`},{key:"x",label:"",render:p=>t`<div class="row">${p.status==="booked"?t`<${b} size="sm" onClick=${()=>o(()=>S("appointments.markDone",{id:p.id}),"Rendez-vous tenu.").then(c=>c&&a.reload())}>Tenu</${b}>`:null}
          ${["open","booked"].includes(p.status)?t`<${b} size="sm" kind="danger" onClick=${()=>r(p)}>Annuler</${b}>`:null}</div>`}].filter(Boolean)} />`}</${_}></${v}>
  </div>`}function fs({params:e={}}){let[n,a]=y(e.tab==="rdv"?"rdv":"msg"),[s,i]=y("active"),[o,d]=y(""),[u,$]=y(""),[r,l]=_e(e.ticket),p=M(n==="msg"?"inbox.list":null,{status:s,assignee:o,q:u},[n]),c=p.data&&p.data.counts||{};return t`<${z} title="Messages entreprises & RDV" sub="Boîte de réception du M.C.C.A et créneaux de rendez-vous.">
    <${Q} value=${n} onChange=${a} tabs=${[{id:"msg",label:"Messages",count:c.unread},{id:"rdv",label:"Rendez-vous"}]} />
    ${n==="msg"?t`<div class="split">
      <${v} flush>
        <div class="col" style="padding:10px 12px;gap:8px">
          <${ne} value=${u} onInput=${$} />
          <div class="row"><${I} value=${s} onChange=${m=>i(m.currentTarget.value)} options=${[{value:"active",label:"En cours"},{value:"open",label:"À répondre"},{value:"pending",label:"En attente entreprise"},{value:"closed",label:"Closes"},{value:"all",label:"Toutes"}]} />
            <${I} value=${o} onChange=${m=>d(m.currentTarget.value)} options=${[{value:"",label:"Tous"},{value:"me",label:"Les miennes"},{value:"none",label:"Non attribuées"}]} /></div>
        </div>
        <${_} state=${p}>${m=>t`<${Be} items=${m.rows} selected=${r} onSelect=${l} empty="Aucune conversation."
          render=${f=>t`<div class="row between"><b class="ellipsis" style="font-size:13px">${f.job_label}</b>${f.agent_unread?t`<${w} tone="gold">Nouveau</${w}>`:null}</div>
            <div class="ellipsis muted" style="font-size:12.5px">${f.title}</div>
            <div class="row between" style="margin-top:3px"><span class="faint" style="font-size:11px">${f.subjectLabel} · ${E(f.last_message_at)}</span><${V} status=${f.status} map=${ht} /></div>`} />`}</${_}>
      </${v}>
      <div style="min-width:0">${r?t`<${uo} id=${r} onChanged=${p.reload} />`:t`<${v}><${B} icon="mail" text="Sélectionnez une conversation." /></${v}>`}</div>
    </div>`:t`<${$o} />`}
  </${z}>`}function gs({params:e={}}){let n=M("gov.validations.list"),[a,s]=y("pending"),[i,o]=_e(e.id),[d,u]=j(),$=async(r,l)=>{let p="";if(l){if(!await O("Approuver la transaction ?",`${r.job_label} : ${x(r.amount_proposed)} × ${r.weeks} versement(s) = ${x(r.total)}.`,{okLabel:"Approuver"}))return}else if(p=await O("Refuser la transaction ?","",{danger:!0,okLabel:"Refuser",input:{label:"Motif du refus",required:!0}}),!p)return;await d(()=>S("gov.validations.decide",{id:r.id,approve:l,reason:p}),l?"Transaction approuvée.":"Transaction refusée.")&&(o(null),n.reload())};return t`<${z} title="Validations financières" sub="Subventions instruites par le M.C.C.A : approuvez ou refusez la transaction.">
    <${_} state=${n}>${r=>{let l=a==="pending"?r.pending:r.history,p=l.find(c=>c.id===i);return t`<div class="col">
        <div class="grid c3">
          <${D} label="En attente" value=${r.stats.pending} tone=${r.stats.pending?"warn":""} hint=${x(r.stats.pendingTotal)} />
          <${D} label="Subventions actives" value=${r.stats.active} tone="ok" />
          <${D} label="Total versé" value=${x(r.stats.paidTotal)} />
        </div>
        <${Q} value=${a} onChange=${c=>{s(c),o(null)}} tabs=${[{id:"pending",label:"À valider",count:r.pending.length},{id:"history",label:"Historique"}]} />
        <div class="split">
          <${v} flush><${Be} items=${l} selected=${i} onSelect=${o} empty=${a==="pending"?"Aucune transaction à valider.":"Aucune décision."}
            render=${c=>t`<div class="row between"><b style="font-size:13px">${c.job_label}</b><span class="gold">${x(c.total)}</span></div>
              <div class="row between" style="margin-top:3px"><span class="faint mono" style="font-size:11.5px">${c.number}</span><${V} status=${c.status} map=${Qe} /></div>`} /></${v}>
          <div style="min-width:0">${p?t`<${v} title=${`${p.number} — ${p.job_label}`} actions=${t`<${Le} kind="subsidy_notice" refId=${p.id} />`}>
            <div class="col">
              <${Y} items=${[["Montant retenu",t`<b class="gold">${x(p.amount_proposed)}</b> × ${p.weeks} versement(s) hebdomadaire(s)`],["Total",x(p.total)],["Demandé initialement",`${x(p.amount_requested)} × ${p.weeks_requested}`],["Motif",t`<div style="white-space:pre-wrap">${p.reason}</div>`],["Usage",t`<div style="white-space:pre-wrap">${p.usage_plan}</div>`],["Justificatifs",t`<${De} links=${p.links} />`],["Avis du M.C.C.A",t`<div style="white-space:pre-wrap">${p.opinion||"—"}</div><div class="faint" style="font-size:11.5px">${p.proposed_by_name||""} · ${E(p.proposed_at)}</div>`],p.gov_name&&["Décision",`${p.gov_name} — ${E(p.decided_at)}${p.gov_reason?` — ${p.gov_reason}`:""}`],p.paid_weeks?["Versements",`${p.paid_weeks}/${p.weeks} — ${x(p.paid_total)}`]:null]} />
              ${p.status==="awaiting_gov"?t`<div class="row end"><${b} kind="danger" busy=${u} onClick=${()=>$(p,!1)}>Refuser</${b}>
                <${b} kind="primary" icon="check" busy=${u} onClick=${()=>$(p,!0)}>Approuver la transaction</${b}></div>`:null}
            </div></${v}>`:t`<${v}><${B} icon="seal" text="Sélectionnez une demande." /></${v}>`}</div>
        </div></div>`}}</${_}>
  </${z}>`}function po({pub:e,kinds:n,onClose:a,onDone:s}){let[i,o]=y({kind:e?e.kind:(n[0]||{}).id,title:e?e.title:"",summary:e?e.summary:"",body:e?e.body:""}),[d,u]=y(!1),[$,r]=j(),l=c=>m=>o({...i,[c]:m.currentTarget.value}),p=async c=>{await $(()=>S("gov.publications.save",{...i,groupId:e?e.group_id:void 0,publish:c,sms:d}),c?"Publication en ligne.":"Brouillon enregistré.")&&s()};return t`<${q} wide title=${e?`Nouvelle version — ${e.number}`:"Nouvelle publication"} onClose=${a} footer=${t`
    <${ie} label="Envoyer une alerte lb-phone" checked=${d} onChange=${u} /><span style="flex:1"></span>
    <${b} onClick=${a}>Annuler</${b}><${b} busy=${r} onClick=${()=>p(!1)}>Brouillon</${b}>
    <${b} kind="primary" icon="megaphone" busy=${r} disabled=${!i.title.trim()||!i.body.trim()} onClick=${()=>p(!0)}>Publier</${b}>`}>
    <div class="grid c2"><${g} label="Type"><${I} value=${i.kind} options=${n.map(c=>({value:c.id,label:c.label}))} onChange=${l("kind")} /></${g}>
      <${g} label="Titre *"><${T} value=${i.title} onInput=${l("title")} /></${g}></div>
    <${g} label="Résumé"><${T} value=${i.summary} onInput=${l("summary")} /></${g}>
    <${g} label="Texte *" hint="HTML simple accepté (p, h2, h3, ul, li, b, i, table). Tout le reste est retiré."><${K} style="min-height:220px;font-family:var(--font-mono)" value=${i.body} onInput=${l("body")} /></${g}>
    ${i.body?t`<div class="paper"><div class="faint" style="font-size:11px">Aperçu (texte)</div><h2>${i.title}</h2><div style="white-space:pre-wrap">${i.body.replace(/<[^>]*>/g,"")}</div></div>`:null}
  </${q}>`}function ys(){let e=M("gov.publications.list"),[n,a]=y(null),[s,i]=y(null),o=M(s?"gov.publications.history":null,{groupId:s},[s]),[d]=j(),u={draft:["Brouillon",""],published:["En ligne","ok"],replaced:["Remplacée",""],archived:["Archivée","bad"]};return t`<${z} title="Publications" sub="Décrets, règles en vigueur et annonces publiques (visibles dans l'espace citoyen)."
    actions=${t`<${b} kind="primary" icon="plus" onClick=${()=>a({pub:null})}>Nouvelle publication</${b}>`}>
    <${v} flush><${_} state=${e}>${$=>t`<${P} rows=${$.rows} empty="Aucune publication." columns=${[{key:"number",label:"N°",render:r=>t`<span class="mono" style="font-size:12px">${r.number}</span><div class="faint" style="font-size:11px">v${r.version}</div>`},{key:"kind",label:"Type",render:r=>t`<${w} tone="gold">${r.kindLabel}</${w}>`},{key:"title",label:"Titre",render:r=>t`<b>${r.title}</b><div class="faint" style="font-size:11.5px">${r.author_name}</div>`},{key:"status",label:"Statut",render:r=>t`<${V} status=${r.status} map=${u} />`},{key:"published_at",label:"Publiée",render:r=>F(r.published_at)},{key:"x",label:"",render:r=>t`<div class="row">
        <${b} size="sm" onClick=${()=>a({pub:r})}>Modifier</${b}>
        <${b} size="sm" kind="ghost" icon="clock" onClick=${()=>i(r.group_id)} />
        ${r.status!=="archived"?t`<${b} size="sm" kind="danger" onClick=${async()=>{await O("Archiver cette publication ?","Elle ne sera plus visible du public.",{danger:!0})&&await d(()=>S("gov.publications.archive",{groupId:r.group_id}),"Publication archivée.")&&e.reload()}}>Archiver</${b}>`:null}</div>`}]} />`}</${_}></${v}>
    ${n&&e.data?t`<${po} pub=${n.pub} kinds=${e.data.kinds} onClose=${()=>a(null)} onDone=${()=>{a(null),e.reload()}} />`:null}
    ${s?t`<${q} wide title="Historique des versions" onClose=${()=>i(null)}><${_} state=${o}>${$=>t`<div class="col">${$.map(r=>t`<${v} key=${r.id}
      title=${`Version ${r.version} — ${r.title}`} actions=${t`<${V} status=${r.status} map=${u} />`}>
      <div class="faint" style="font-size:11.5px;margin-bottom:6px">${r.author_name} · ${E(r.published_at||r.created_at)}</div>
      <div class="paper" dangerouslySetInnerHTML=${{__html:r.body}}></div></${v}>`)}</div>`}</${_}></${q}>`:null}
  </${z}>`}var Ze=["pc","tablet","web"],hs=["pc","web"];W({id:"citizen.cases",title:"Mes dossiers",icon:"folder",group:"citizen",need:"any",devices:Ze,order:10,component:cs,size:[1080,700]});W({id:"citizen.decisions",title:"Mes décisions",icon:"seal",group:"citizen",need:"any",devices:Ze,order:20,component:us,size:[1e3,700]});W({id:"citizen.info",title:"Infos publiques",icon:"megaphone",group:"citizen",need:"any",devices:Ze,order:30,component:$s,size:[960,680]});W({id:"business.subsidies",title:"Subventions",icon:"coins",group:"business",need:"boss",devices:Ze,order:40,component:ms,size:[1040,700]});W({id:"business.contact",title:"Contacter le M.C.C.A",icon:"chat",group:"business",need:"boss",devices:Ze,order:50,component:vs,size:[1040,700]});W({id:"service.desk",title:"Dossiers du service",icon:"inbox",group:"service",need:"service.cases",devices:["tablet","web"],order:10,component:ps,size:[1080,700]});W({id:"mcca.instruction",title:"Instruction des dossiers",icon:"folder",group:"mcca",need:"mcca.cases",devices:hs,order:30,component:Jn,size:[1120,720]});W({id:"mcca.subsidies",title:"Subventions",icon:"coins",group:"mcca",need:"mcca.subsidies",devices:hs,order:31,component:bs,size:[1100,720]});W({id:"mcca.inbox",title:"Messages entreprises & RDV",icon:"mail",group:"mcca",need:"mcca",devices:Ze,order:32,component:fs,size:[1100,720]});W({id:"gov.validations",title:"Validations financières",icon:"seal",group:"gov",need:"governor",devices:Ze,order:10,component:gs,size:[1080,700]});W({id:"gov.publications",title:"Publications",icon:"megaphone",group:"gov",need:["governor","mcca.comms"],devices:Ze,order:20,component:ys,size:[1080,700]});var Wn={critical:["Critique","bad"],high:["Élevé","warn"],medium:["Moyen","gold"],low:["Faible","info"]},cn={new:["Nouvelle","info"],reviewed:["Examinée","gold"],dismissed:["Écartée",""],transmitted:["Transmise","bad"]},Kn={jump:"Saut brutal",internal:"Incohérence interne",sector:"Marge hors secteur",charges:"Charges gonflées",payroll:"CA sans masse salariale",donation:"Dons répétés / sous seuil",round:"Chiffres ronds",status:"Statut juridique"},mo={A:"ok",B:"info",C:"warn",D:"bad"},vo=[{value:"4",label:"4 semaines"},{value:"12",label:"12 semaines"},{value:"26",label:"26 semaines"}],un=({level:e})=>{let n=Wn[e]||[e,""];return t`<${w} tone=${n[1]}>${n[0]}</${w}>`},$n=({status:e})=>{let n=cn[e]||[e,""];return t`<${w} tone=${n[1]}>${n[0]}</${w}>`};function xs({score:e}){if(e==null)return t`<span class="faint">—</span>`;let n=e>=75?"bad":e>=50?"warn":e>=25?"gold":"ok";return t`<${w} tone=${n}><span class="num">${e}</span></${w}>`}var pn=({grade:e,label:n})=>t`<${w} tone=${mo[e]||""}>${e}${n?` · ${n}`:""}</${w}>`,me=e=>e?`${e.slice(8,10)}/${e.slice(5,7)}`:"—";var ks=e=>e==null?"—":`${e>0?"+":""}${Ce(e*100,1)} %`;async function mn({filename:e,csv:n}){try{let a=new Blob([n],{type:"text/csv;charset=utf-8"}),s=document.createElement("a");s.href=URL.createObjectURL(a),s.download=e,document.body.appendChild(s),s.click(),s.remove(),setTimeout(()=>URL.revokeObjectURL(s.href),2e3),typeof window.invokeNative=="function"&&navigator.clipboard&&(await navigator.clipboard.writeText(n),pe("CSV copié dans le presse-papiers.","ok"))}catch{try{await navigator.clipboard.writeText(n),pe("CSV copié dans le presse-papiers.","ok")}catch{pe("Export impossible sur cet appareil.","bad")}}}var Lt=({value:e,onChange:n})=>t`<${I} value=${String(e)} options=${vo} onChange=${a=>n(Number(a.currentTarget.value))} style="width:auto" />`;var et={target:["Cible","var(--gold)"],boss:["Dirigeant","var(--c2)"],employee:["Employé","var(--c1)"],person:["Particulier","var(--c3)"],company:["Société","var(--c4)"],association:["Association","var(--c5)"],external:["Tiers","var(--slate-400)"]};function bo(e,n,a,s){let i=new Map,o=e.length;e.forEach((u,$)=>{let r=$/Math.max(1,o)*Math.PI*2,l=u.type==="target"?0:Math.min(a,s)*.35;i.set(u.id,{x:a/2+l*Math.cos(r),y:s/2+l*Math.sin(r),vx:0,vy:0,fixed:u.type==="target"})});let d=Math.sqrt(a*s/Math.max(1,o))*.6;for(let u=0;u<220;u++){let $=18*(1-u/220)+.5;for(let r of e){let l=i.get(r.id);l.vx=0,l.vy=0;for(let p of e){if(r===p)continue;let c=i.get(p.id),m=l.x-c.x,f=l.y-c.y,h=Math.max(1,Math.hypot(m,f)),C=d*d/h;l.vx+=m/h*C,l.vy+=f/h*C}}for(let r of n){let l=i.get(r.from),p=i.get(r.to);if(!l||!p)continue;let c=l.x-p.x,m=l.y-p.y,f=Math.max(1,Math.hypot(c,m)),h=f*f/d;l.vx-=c/f*h,l.vy-=m/f*h,p.vx+=c/f*h,p.vy+=m/f*h}for(let r of e){let l=i.get(r.id);if(l.fixed)continue;l.vx+=(a/2-l.x)*.02,l.vy+=(s/2-l.y)*.02;let p=Math.hypot(l.vx,l.vy)||1;l.x+=l.vx/p*Math.min(p,$),l.y+=l.vy/p*Math.min(p,$),l.x=Math.max(40,Math.min(a-40,l.x)),l.y=Math.max(24,Math.min(s-24,l.y))}}return i}function ws({graph:e,height:n=460}){let s=n,[i,o]=y(null),d=e?e.nodes:[],u=e?e.edges:[],$=it(()=>bo(d,u,900,s),[e]);if(!d.length)return t`<div class="empty">Aucune relation à afficher.</div>`;let r=Math.max(1,...u.map(m=>m.amount||0)),l=m=>m.kind==="role"?1:1.5+5*Math.sqrt((m.amount||0)/r),p=m=>i&&(i===m||u.some(f=>f.from===i&&f.to===m||f.to===i&&f.from===m)),c=[...new Set(d.map(m=>m.type))];return t`<div>
    <svg viewBox=${`0 0 900 ${s}`} width="100%" style="display:block;background:var(--bg-2);border-radius:var(--radius)">
      <defs><marker id="orion-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="var(--slate-400)" /></marker></defs>
      ${u.map(m=>{let f=$.get(m.from),h=$.get(m.to);if(!f||!h)return null;let C=i&&!(m.from===i||m.to===i),A=h.x-f.x,k=h.y-f.y,R=Math.max(1,Math.hypot(A,k)),L=h.x-A/R*16,N=h.y-k/R*16;return t`<g opacity=${C?.15:.9}>
          <line x1=${f.x} y1=${f.y} x2=${L} y2=${N} stroke=${m.kind==="donation"?"var(--c5)":m.kind==="role"?"var(--line-strong)":"var(--slate-400)"}
            stroke-width=${l(m)} stroke-dasharray=${m.kind==="role"?"4 4":""} marker-end=${m.kind==="role"?"":"url(#orion-arrow)"}>
            <title>${m.kind==="role"?m.label:`${x(m.amount)}${m.count?` · ${m.count} mouvement(s)`:""}${m.label?` · ${m.label}`:""}`}</title></line>
          ${m.kind!=="role"&&(!i||!C)&&m.amount?t`<text x=${(f.x+h.x)/2} y=${(f.y+h.y)/2-4} text-anchor="middle" font-size="10.5" fill="var(--muted)">${x(m.amount)}</text>`:null}
        </g>`})}
      ${d.map(m=>{let f=$.get(m.id),[,h]=et[m.type]||et.external,C=m.type==="target"?14:9,A=i&&!p(m.id);return t`<g opacity=${A?.25:1} onMouseEnter=${()=>o(m.id)} onMouseLeave=${()=>o(null)} style="cursor:default">
          <circle cx=${f.x} cy=${f.y} r=${C+6} fill="transparent" />
          <circle cx=${f.x} cy=${f.y} r=${C} fill=${h} stroke="var(--bg-2)" stroke-width="2" />
          <text x=${f.x} y=${f.y+C+13} text-anchor="middle" font-size="11" fill="var(--text)">${String(m.label).slice(0,26)}</text>
          <title>${(et[m.type]||et.external)[0]} — ${m.label}${m.volume?` · volume ${x(m.volume)}`:""}</title>
        </g>`})}
    </svg>
    <div class="row wrap" style="gap:14px;font-size:12px;margin-top:6px">
      ${c.map(m=>t`<span class="row" style="gap:6px"><i style=${`width:10px;height:10px;border-radius:50%;display:inline-block;background:${(et[m]||et.external)[1]}`}></i>${(et[m]||et.external)[0]}</span>`)}
      <span class="faint">Flèche = sens des fonds · épaisseur = montant · pointillés = lien de structure</span>
    </div>
  </div>`}function fo({onCompany:e}){let[n,a]=y(""),[s,i]=y(4),o=M("analyzer.overview",n?{week:n}:{},[n]),[d,u]=j(),$=async()=>{await d(()=>S("analyzer.run",{weeks:s}),"Analyse terminée.")&&o.reload()};return t`<${_} state=${o}>${r=>{let l=r.counts.filter(c=>c.status==="new").reduce((c,m)=>c+m.n,0),p=r.counts.filter(c=>c.status==="new"&&c.level==="critical").reduce((c,m)=>c+m.n,0);return t`<div class="col" style="gap:12px">
      <div class="row wrap between">
        <div class="row wrap">
          <${g} label="Semaine déclarée"><${I} value=${r.week} options=${(r.weeks.length?r.weeks:[r.week]).map(c=>({value:c,label:`Semaine du ${F(c)}`}))} onChange=${c=>a(c.currentTarget.value)} /></${g}>
        </div>
        <div class="row wrap">
          <${Lt} value=${s} onChange=${i} />
          <${b} icon="refresh" busy=${u} onClick=${$}>Relancer l'analyse</${b}>
        </div>
      </div>
      <div class="grid c4">
        <${D} label="Déclarations à vérifier" value=${r.toReview} tone=${r.toReview?"warn":""} hint=${`score ≥ ${r.review}`} />
        <${D} label="Score moyen" value=${r.average??"—"} hint=${`${r.queue.length} entreprises analysées`} />
        <${D} label="Anomalies nouvelles (4 sem.)" value=${l} />
        <${D} label="dont critiques" value=${p} tone=${p?"bad":""} hint=${r.lastRun?`Dernière analyse ${E(r.lastRun.at)}`:""} />
      </div>
      <${v} title=${`Classement de la semaine du ${F(r.week)}`} flush>
        <${P} rows=${r.queue} rowKey="job" maxHeight=${430} onRow=${c=>e(c.job)} empty="Aucune déclaration analysée pour cette semaine." columns=${[{key:"score",label:"Score",render:c=>t`<${xs} score=${c.score} />`,width:"64px"},{key:"label",label:"Entreprise",render:c=>t`<div><b>${c.label}</b>${c.toReview?t` <${w} tone="warn">À vérifier</${w}>`:null}</div><div class="faint" style="font-size:11.5px">${[c.sector,c.statut].filter(Boolean).join(" · ")||c.job}</div>`},{key:"previous",label:"Évol.",num:!0,render:c=>c.previous===null?"—":t`<span class=${c.score>c.previous?"bad":c.score<c.previous?"ok":"faint"}>${c.score-c.previous>0?"+":""}${c.score-c.previous}</span>`},{key:"revenue",label:"CA",num:!0,render:c=>c.missing?t`<${w} tone="bad">Manquante</${w}>`:x(c.revenue)},{key:"before",label:"Bénéfice",num:!0,render:c=>x(c.before)},{key:"anomalies",label:"Anom.",num:!0},{key:"factors",label:"Facteurs principaux",render:c=>t`<div style="font-size:12px">${c.factors.slice(0,2).map(m=>t`<div><span class="num faint">+${m.points}</span> ${m.label}</div>`)}</div>`}]} />
      </${v}>
    </div>`}}</${_}>`}function go({a:e,onClose:n,onDone:a}){let[s,i]=y(e.status==="new"?"reviewed":e.status),[o,d]=y(e.comment||""),[u,$]=j(),r=async()=>{await u(()=>S("analyzer.anomalies.review",{id:e.id,status:s,comment:o}),"Anomalie mise à jour.")&&a()};return t`<${q} title=${e.title} onClose=${n} footer=${t`<${b} onClick=${n}>Annuler</${b}><${b} kind="primary" busy=${$} onClick=${r}>Enregistrer</${b}>`}>
    <${Y} items=${[["Entreprise",e.job_label||e.job],["Semaine",`du ${F(e.week)}`],["Règle",Kn[e.rule]||e.rule],["Niveau",t`<${un} level=${e.level} />`],["Détail",e.details],["Statut actuel",t`<${$n} status=${e.status} />`],e.agent_name?["Examinée par",`${e.agent_name} · ${E(e.reviewed_at)}`]:null]} />
    <div style="height:10px"></div>
    <${g} label="Nouveau statut"><${I} value=${s} options=${Object.entries(cn).map(([l,[p]])=>({value:l,label:p}))} onChange=${l=>i(l.currentTarget.value)} /></${g}>
    <${g} label="Commentaire de l'agent" hint="Obligatoire pour écarter ou transmettre."><${K} rows="3" value=${o} onInput=${l=>d(l.currentTarget.value)} /></${g}>
  </${q}>`}function yo({job:e,onCompany:n}){let[a,s]=y({status:"new",level:"",rule:"",q:""}),i={...a,job:e||void 0};for(let r of Object.keys(i))i[r]||delete i[r];let o=M("analyzer.anomalies.list",i,[]),[d,u]=y(null),$=r=>l=>s({...a,[r]:l.currentTarget.value});return t`<div class="col" style="gap:10px">
    <div class="row wrap">
      <${I} value=${a.status} placeholder="Tous statuts" options=${Object.entries(cn).map(([r,[l]])=>({value:r,label:l}))} onChange=${$("status")} style="width:auto" />
      <${I} value=${a.level} placeholder="Tous niveaux" options=${Object.entries(Wn).map(([r,[l]])=>({value:r,label:l}))} onChange=${$("level")} style="width:auto" />
      <${I} value=${a.rule} placeholder="Toutes règles" options=${Object.entries(Kn).map(([r,l])=>({value:r,label:l}))} onChange=${$("rule")} style="width:auto" />
      <${ne} value=${a.q} onInput=${r=>s({...a,q:r})} placeholder="Entreprise, intitulé…" />
    </div>
    <${v} flush><${_} state=${o}>${r=>t`<${P} rows=${r} maxHeight=${470} onRow=${u} empty="Aucune anomalie pour ces filtres." columns=${[{key:"week",label:"Semaine",render:l=>me(l.week),width:"64px"},{key:"job_label",label:"Entreprise",render:l=>t`<a href="#" onClick=${p=>{p.preventDefault(),p.stopPropagation(),n(l.job)}}>${l.job_label||l.job}</a>`},{key:"level",label:"Niveau",render:l=>t`<${un} level=${l.level} />`},{key:"title",label:"Anomalie",render:l=>t`<div>${l.title}</div><div class="faint" style="font-size:11.5px">${l.details}</div>`},{key:"status",label:"Statut",render:l=>t`<${$n} status=${l.status} />`}]} />`}</${_}></${v}>
    ${d?t`<${go} a=${d} onClose=${()=>u(null)} onDone=${()=>{u(null),o.reload()}} />`:null}
  </div>`}function ho({job:e,setJob:n}){let[a,s]=y(12),i=M("analyzer.companies",{},[]),o=M(e?"analyzer.company":null,{job:e,weeks:a},[e,a]),d=(i.data||[]).map(u=>({value:u.job,label:`${u.label}${u.score!==null?` (score ${u.score})`:""}`}));return t`<div class="col" style="gap:12px">
    <div class="row wrap">
      <${I} value=${e||""} placeholder="Choisir une entreprise…" options=${d} onChange=${u=>n(u.currentTarget.value)} style="min-width:260px;width:auto" />
      <${Lt} value=${a} onChange=${s} />
    </div>
    ${e?t`<${_} state=${o}>${u=>{let $=u.weeks.map(p=>me(p.week)),r=p=>u.weeks.map(c=>c[p]===null||c[p]===void 0?NaN:c[p]),l=p=>`${Ce(p*100,1)} %`;return t`<div class="col" style="gap:12px">
        <div class="grid c3">
          <${v} title="Score de risque">
            ${u.latest?t`<div class="row" style="gap:16px"><${zt} value=${u.latest.score} invert label=${`semaine du ${me(u.latest.week)}`} />
              <div class="col" style="gap:4px;font-size:12.5px">${u.latest.factors.length?u.latest.factors.map(p=>t`<div><span class="num gold">+${p.points}</span> ${p.label}</div>`):t`<span class="faint">Aucun facteur de risque.</span>`}</div></div>`:t`<${B} text="Pas encore analysée." />`}
          </${v}>
          <${v} title="Entreprise"><${Y} items=${[["Nom",u.label],["Secteur",u.sector||"—"],["Statut",u.statut||"—"],["Anomalies (période)",u.anomalies.length]]} /></${v}>
          <${v} title="Évolution du score"><${de} labels=${u.scores.map(p=>me(p.week))} series=${[{label:"Score",values:u.scores.map(p=>p.score)}]} height=${140} format=${p=>Ce(p)} /></${v}>
        </div>
        <${v} title="Montants déclarés">
          <${de} labels=${$} format=${x} series=${[{label:"Chiffre d'affaires",values:r("revenue")},{label:"Charges",values:r("charges")},{label:"Bénéfice avant don",values:r("before")}]} />
        </${v}>
        <div class="grid c2">
          <${v} title="Marge vs médiane du secteur">
            <${de} labels=${$} format=${l} zero=${!1} series=${[{label:"Marge",values:r("margin")},{label:"Médiane du secteur",values:r("sectorMargin"),dashed:!0}]} height=${190} />
          </${v}>
          <${v} title="Ratios">
            <${de} labels=${$} format=${l} series=${[{label:"Charges / CA",values:r("chargesRatio")},{label:"Non déductibles / charges",values:r("nondeductibleRatio")}]} height=${190} />
          </${v}>
        </div>
        <${v} title="Anomalies de la période" flush>
          <${P} rows=${u.anomalies} maxHeight=${260} empty="Aucune anomalie." columns=${[{key:"week",label:"Semaine",render:p=>me(p.week),width:"64px"},{key:"level",label:"Niveau",render:p=>t`<${un} level=${p.level} />`},{key:"title",label:"Anomalie",render:p=>t`<div>${p.title}</div><div class="faint" style="font-size:11.5px">${p.details}</div>`},{key:"status",label:"Statut",render:p=>t`<${$n} status=${p.status} />`}]} />
        </${v}>
      </div>`}}</${_}>`:t`<${B} text="Sélectionnez une entreprise pour afficher ses courbes et son score." icon="chart" />`}
  </div>`}function Qn({investigationId:e,onClose:n}){let a=M("analyzer.grants.investigations",{},[]),[s,i]=y({investigationId:e||"",targetType:"business",targetId:"",hours:"72",reason:""}),[o,d]=y(""),u=M("analyzer.grants.targets",{type:s.targetType,q:o},[s.targetType,o]),[$,r]=j(),l=c=>m=>i({...s,[c]:m.currentTarget.value}),p=async()=>{await $(()=>S("analyzer.grants.request",{...s,hours:Number(s.hours)}),"Demande transmise aux juges.")&&n()};return t`<${q} title="Demander une autorisation d'accès bancaire" onClose=${n} footer=${t`<${b} onClick=${n}>Annuler</${b}><${b} kind="primary" busy=${r} disabled=${!s.investigationId||!s.targetId||!s.reason.trim()} onClick=${p}>Envoyer au juge</${b}>`}>
    <${g} label="Dossier d'enquête"><${I} value=${s.investigationId} placeholder="Choisir…" options=${(a.data||[]).map(c=>({value:c.id,label:`${c.number} — ${c.title}`}))} onChange=${l("investigationId")} /></${g}>
    <div class="grid c2">
      <${g} label="Type de cible"><${I} value=${s.targetType} options=${[{value:"business",label:"Entreprise"},{value:"person",label:"Personne"}]} onChange=${c=>i({...s,targetType:c.currentTarget.value,targetId:""})} /></${g}>
      <${g} label="Durée demandée (heures)"><${T} type="number" min="1" value=${s.hours} onInput=${l("hours")} /></${g}>
    </div>
    <${g} label="Cible">
      <${ne} value=${o} onInput=${d} placeholder=${s.targetType==="person"?"Nom (2 lettres min.)…":"Entreprise…"} />
      <${I} value=${s.targetId} placeholder="Choisir…" options=${(u.data||[]).map(c=>({value:c.id,label:c.label}))} onChange=${l("targetId")} />
    </${g}>
    <${g} label="Motif (soupçons, éléments du dossier)"><${K} rows="3" value=${s.reason} onInput=${l("reason")} /></${g}>
  </${q}>`}function _s({sel:e,setSel:n}){let a=M("analyzer.grants.investigations",{},[]),s=M(e.investigationId?"analyzer.bank.targets":null,{investigationId:e.investigationId},[e.investigationId]),[i,o]=y(!1),d=s.data&&s.data.grants||[];return t`<div class="row wrap" style="align-items:flex-end">
    <${g} label="Dossier d'enquête"><${I} value=${e.investigationId||""} placeholder="Choisir…" style="min-width:240px" options=${(a.data||[]).map(u=>({value:u.id,label:`${u.number} — ${u.title}`}))}
      onChange=${u=>n({investigationId:u.currentTarget.value,targetType:"",targetId:"",days:e.days})} /></${g}>
    <${g} label="Cible autorisée"><${I} value=${e.targetType&&e.targetId?`${e.targetType}|${e.targetId}`:""} style="min-width:220px"
      placeholder=${e.investigationId?d.length?"Choisir…":"Aucune autorisation active":"—"}
      options=${d.map(u=>({value:`${u.target_type}|${u.target_id}`,label:`${u.target_label} · ${u.number} (jusqu'au ${E(u.expires_at)})`}))}
      onChange=${u=>{let[$,...r]=u.currentTarget.value.split("|");n({...e,targetType:$,targetId:r.join("|")})}} /></${g}>
    <${g} label="Période"><${I} value=${String(e.days)} style="width:auto" options=${[7,14,30,60,90].map(u=>({value:String(u),label:`${u} jours`}))} onChange=${u=>n({...e,days:Number(u.currentTarget.value)})} /></${g}>
    <${b} icon="gavel" onClick=${()=>o(!0)}>Demander une autorisation</${b}>
    ${i?t`<${Qn} investigationId=${e.investigationId} onClose=${()=>o(!1)} />`:null}
  </div>`}var bn=e=>e.investigationId&&e.targetType&&e.targetId,Nt=e=>({investigationId:e.investigationId,targetType:e.targetType,targetId:e.targetId,days:e.days});function vn({title:e,items:n,render:a,empty:s}){return t`<${v} title=${t`${e} ${n.length?t`<${w} tone="bad">${n.length}</${w}>`:t`<${w} tone="ok">0</${w}>`}`}>
    ${n.length?t`<div class="col" style="gap:6px;font-size:12.5px;max-height:180px;overflow:auto">${n.map(a)}</div>`:t`<span class="faint">${s}</span>`}
  </${v}>`}function xo({sel:e,setSel:n}){let a=ue(),[s,i]=y({q:"",minAmount:""}),[o,d]=y({q:"",minAmount:""}),u=M(bn(e)?"analyzer.bank.view":null,{...Nt(e),...o},[e.investigationId,e.targetId,e.days,o.q,o.minAmount]),[$,r]=j(),l=async()=>await $(()=>S("analyzer.snapshots.attach",{...Nt(e)}),"Instantané figé joint au dossier d'enquête."),p=async()=>{let m=await $(()=>S("analyzer.bank.report",Nt(e)));m&&a.openApp("mcca.reports",{template:"audit",prefill:{title:m.title,html:m.html,refType:m.refType,refId:m.refId}})},c=async m=>{let f=await $(()=>S("analyzer.bank.csv",{...Nt(e),kind:m}));f&&mn(f)};return t`<div class="col" style="gap:12px">
    <${_s} sel=${e} setSel=${n} />
    <div class="alert info">Accès verrouillé : poste Orion OS ou site M.C.C.A, autorisation active d'un juge pour la cible ET le dossier d'enquête. Chaque ouverture, recherche et export est journalisé.</div>
    ${bn(e)?t`<${_} state=${u}>${m=>{let f=m.detections;return t`<div class="col" style="gap:12px">
          <div class="row wrap between">
            <div class="faint" style="font-size:12.5px">Autorisation ${m.grant.number} — ${m.grant.judge_name}, valable jusqu'au ${E(m.grant.expires_at)}</div>
            <div class="row wrap">
              <${b} icon="pin" busy=${r} onClick=${l}>Joindre au dossier d'enquête</${b}>
              <${b} icon="doc" busy=${r} kind="primary" onClick=${p}>Générer un rapport d'audit</${b}>
              <${b} icon="download" busy=${r} onClick=${()=>c("tx")}>CSV mouvements</${b}>
              <${b} icon="download" busy=${r} onClick=${()=>c("weekly")}>CSV réel / déclaré</${b}>
            </div>
          </div>
          <div class="grid c4">
            <${D} label="Entrées" value=${x(m.totals.in)} hint=${`${m.totals.count} mouvements`} />
            <${D} label="Sorties" value=${x(m.totals.out)} />
            <${D} label="Signaux détectés" value=${m.flags} tone=${m.flags?"bad":"ok"} />
            <${D} label="Écart réel − déclaré" value=${m.gap?x(m.gap.real-m.gap.declared):"—"} tone=${m.gap&&m.gap.real>m.gap.declared?"warn":""} hint=${m.gap&&m.gap.declared?`${Ce((m.gap.real-m.gap.declared)/m.gap.declared*100,1)} %`:m.target.type==="person"?"sans objet (personne)":""} />
          </div>
          ${m.target.type==="business"?t`<${v} title="Déclaré vs réel (entrées bancaires) par semaine">
            <${de} labels=${m.weekly.map(h=>me(h.week))} format=${x} series=${[{label:"Entrées réelles",values:m.weekly.map(h=>h.real)},{label:"CA déclaré",values:m.weekly.map(h=>h.declared===null?NaN:h.declared),dashed:!0}]} height=${200} />
            <${P} rows=${m.weekly} rowKey="week" columns=${[{key:"week",label:"Semaine",render:h=>`du ${F(h.week)}`},{key:"real",label:"Réel",num:!0,render:h=>x(h.real)},{key:"declared",label:"Déclaré",num:!0,render:h=>x(h.declared)},{key:"delta",label:"Δ $",num:!0,render:h=>h.delta===null?"—":t`<span class=${h.delta>0?"bad":""}>${x(h.delta)}</span>`},{key:"deltaPct",label:"Δ %",num:!0,render:h=>h.deltaPct===null?"—":`${Ce(h.deltaPct,1)} %`}]} />
          </${v}>`:t`<${v} title="Flux hebdomadaires"><${de} labels=${m.weekly.map(h=>me(h.week))} format=${x} series=${[{label:"Entrées",values:m.weekly.map(h=>h.real)},{label:"Sorties",values:m.weekly.map(h=>h.outflow)}]} height=${200} /></${v}>`}
          <div class="grid c2">
            <${vn} title="Fractionnement" items=${f.structuring} empty="Aucun fractionnement détecté."
              render=${h=>t`<div>${h.count} ${h.direction==="in"?"entrées":"sorties"} sous le seuil (${x(h.threshold)}) entre le ${E(h.from)} et le ${E(h.to)} — total <b class="num">${x(h.total)}</b></div>`} />
            <${vn} title="Allers-retours" items=${f.roundTrips} empty="Aucun aller-retour détecté."
              render=${h=>t`<div>${x(h.amount)} ${h.direction==="out-in"?"envoyés à":"reçus de"} <b>${h.counterparty}</b> le ${E(h.first.at)}, ${x(h.returned)} en retour sous ${Ce(h.hours,1)} h</div>`} />
            <${vn} title="Espèces vs CA déclaré" items=${f.cash} empty="Aucun pic d'espèces."
              render=${h=>t`<div>Semaine du ${F(h.week)} : dépôts ${x(h.deposits)}, retraits ${x(h.withdrawals)} — CA déclaré ${x(h.declared)}</div>`} />
            <${vn} title="Opérations nocturnes répétées" items=${f.night} empty="Aucune série nocturne."
              render=${h=>t`<div>Semaine du ${F(h.week)} : ${h.count} opérations nocturnes, ${x(h.total)}</div>`} />
          </div>
          <${v} title="Mouvements" flush actions=${t`
            <${T} placeholder="Libellé, contrepartie…" value=${s.q} onInput=${h=>i({...s,q:h.currentTarget.value})} style="width:180px" />
            <${T} type="number" placeholder="Montant min." value=${s.minAmount} onInput=${h=>i({...s,minAmount:h.currentTarget.value})} style="width:120px" />
            <${b} size="sm" icon="search" onClick=${()=>d(s)}>Rechercher</${b}>`}>
            <${P} rows=${m.tx} rowKey="at" maxHeight=${380} empty="Aucun mouvement." columns=${[{key:"at",label:"Date",render:h=>E(h.at),width:"130px"},{key:"amount",label:"Montant",num:!0,render:h=>t`<span class=${h.amount<0?"bad":"ok"}>${x(h.amount)}</span>`},{key:"kind",label:"Type"},{key:"label",label:"Libellé"},{key:"counterparty",label:"Contrepartie"}]} />
            ${m.truncated?t`<div class="faint" style="padding:8px 14px">Affichage limité aux 2 000 derniers mouvements (export CSV complet).</div>`:null}
          </${v}>
        </div>`}}</${_}>`:t`<${B} text="Choisissez un dossier d'enquête et une cible autorisée par un juge. Sans autorisation, les transactions restent masquées." icon="lock" />`}
  </div>`}function ko({sel:e,setSel:n}){let a=M(bn(e)?"analyzer.bank.graph":null,Nt(e),[e.investigationId,e.targetId,e.days]);return t`<div class="col" style="gap:12px">
    <${_s} sel=${e} setSel=${n} />
    ${bn(e)?t`<${_} state=${a}>${s=>t`<${v} title=${`Liens financiers — ${s.target.label}`}>
          <${ws} graph=${s} />
          <div style="height:10px"></div>
          <${P} rows=${s.edges.filter(i=>i.kind!=="role").sort((i,o)=>o.amount-i.amount)} rowKey="from" maxHeight=${220} columns=${[{key:"from",label:"De",render:i=>(s.nodes.find(o=>o.id===i.from)||{}).label||i.from},{key:"to",label:"Vers",render:i=>(s.nodes.find(o=>o.id===i.to)||{}).label||i.to},{key:"amount",label:"Montant",num:!0,render:i=>x(i.amount)},{key:"count",label:"Mouvements",num:!0,render:i=>i.kind==="donation"?"dons déclarés":i.count}]} />
        </${v}>`}</${_}>`:t`<${B} text="Le graphe des liens nécessite une autorisation active d'un juge pour la cible." icon="lock" />`}
  </div>`}function Cs({params:e={}}){let n=ue(),a=re(n.role,"mcca.bank"),[s,i]=y(e.tab&&(e.tab!=="bank"&&e.tab!=="graph"||a)?e.tab:"queue"),[o,d]=y(e.job||""),[u,$]=y({investigationId:e.investigationId||"",targetType:e.targetType||"",targetId:e.targetId||"",days:30}),r=p=>{d(p),i("company")},l=[{id:"queue",label:"Déclarations à vérifier"},{id:"anomalies",label:"Anomalies"},{id:"company",label:"Entreprise"},a&&{id:"bank",label:"Mouvements sous mandat"},a&&{id:"graph",label:"Graphe des liens"}].filter(Boolean);return t`<${z} title="Financial Analyzer" sub="Analyse des déclarations de toutes les entreprises et des mouvements bancaires sous autorisation judiciaire — usage interne M.C.C.A.">
    <${Q} tabs=${l} value=${s} onChange=${i} />
    <div style="height:12px"></div>
    ${s==="queue"?t`<${fo} onCompany=${r} />`:null}
    ${s==="anomalies"?t`<${yo} onCompany=${r} />`:null}
    ${s==="company"?t`<${ho} job=${o} setJob=${d} />`:null}
    ${s==="bank"?t`<${xo} sel=${u} setSel=${$} />`:null}
    ${s==="graph"?t`<${ko} sel=${u} setSel=${$} />`:null}
  </${z}>`}var Ss=e=>`${Ce(e*100,1)} %`,fn=e=>e??NaN;function wo({n:e,onCompany:n}){let a=M("analyzer.stats.global",{weeks:e},[e]);return t`<${_} state=${a}>${s=>t`<div class="col" style="gap:12px">
    <div class="grid c4">
      <${D} label="Recettes fiscales encaissées" value=${x(s.totals.collected)} hint=${`${e} semaines`} />
      <${D} label="CA total déclaré" value=${x(s.totals.revenue)} hint=${`${s.totals.companies} entreprises`} />
      <${D} label="Bénéfice total" value=${x(s.totals.before)} hint=${`marge ${$e(s.totals.margin)}`} />
      <${D} label="Déclarations à l'heure" value=${$e(s.totals.onTimeRate)} hint=${`${s.totals.declarations} déclarations`} />
      <${D} label="Impayés (échus)" value=${x(s.unpaid.total)} tone=${s.unpaid.total?"bad":""} />
      <${D} label="Subventions versées" value=${x(s.subsidies.paid)} hint=${`${s.subsidies.active} actives · ${x(s.subsidies.weekly)} / sem.`} />
      <${D} label="Trésorerie de l'État" value=${x(s.treasury.balance)} hint=${s.treasury.job} />
      <${D} label="Conformité moyenne" value=${s.complianceAverage??"—"} hint=${s.grades.map(i=>`${i.grade} : ${i.count}`).join(" · ")} />
    </div>
    <div class="grid c2">
      <${v} title="Recettes fiscales par semaine (encaissées)"><${de} labels=${s.weeks.map(i=>me(i.week))} format=${x} series=${[{label:"Impôts encaissés",values:s.weeks.map(i=>i.collected)}]} height=${200} /></${v}>
      <${v} title="CA et bénéfice déclarés"><${de} labels=${s.weeks.map(i=>me(i.week))} format=${x} series=${[{label:"CA",values:s.weeks.map(i=>i.revenue)},{label:"Bénéfice",values:s.weeks.map(i=>i.before)}]} height=${200} /></${v}>
      <${v} title="Taux de déclaration à l'heure"><${de} labels=${s.weeks.map(i=>me(i.week))} format=${Ss} series=${[{label:"À l'heure",values:s.weeks.map(i=>fn(i.onTimeRate))}]} height=${180} /></${v}>
      <${v} title="Solde de la trésorerie"><${de} labels=${s.treasury.history.map(i=>me(i.week))} format=${x} zero=${!1} series=${[{label:"Solde",values:s.treasury.history.map(i=>fn(i.balance))}]} height=${180} /></${v}>
      <${v} title="Répartition du CA par secteur"><${Tt} items=${s.bySector.slice(0,6).map(i=>({label:i.key,value:i.revenue}))} format=${x} /></${v}>
      <${v} title="Répartition du CA par statut"><${Tt} items=${s.byStatut.slice(0,6).map(i=>({label:i.key,value:i.revenue}))} format=${x} /></${v}>
      <${v} title="Subventions versées vs impôts encaissés"><${Ve} format=${x} items=${[{label:"Impôts encaissés (période)",value:s.subsidies.taxesCollected},{label:"Subventions versées (cumul)",value:s.subsidies.paid}]} /></${v}>
      <${v} title="Principaux impayés"><${Ve} format=${x} items=${s.unpaid.debtors.map(i=>({label:i.label,value:i.amount,color:"var(--bad)"}))} /></${v}>
    </div>
    <div class="grid c2">
      ${[["Classement CA",s.rankings.revenue,i=>x(i.revenue)],["Classement marge",s.rankings.margin,i=>$e(i.margin)],["Classement impôt",s.rankings.tax,i=>x(i.tax)]].map(([i,o,d])=>t`
        <${v} title=${i} flush><${P} rows=${o} rowKey="job" onRow=${u=>n(u.job)} columns=${[{key:"label",label:"Entreprise"},{key:"v",label:"Valeur",num:!0,render:d}]} /></${v}>`)}
      <${v} title="Conformité — entreprises prioritaires" flush><${P} rows=${s.rankings.compliance} rowKey="job" onRow=${i=>n(i.job)} columns=${[{key:"label",label:"Entreprise"},{key:"score",label:"Indice",num:!0},{key:"grade",label:"Note",render:i=>t`<${pn} grade=${i.grade} />`}]} /></${v}>
    </div>
    <${v} title="Détail par secteur" flush><${P} rows=${s.bySector} rowKey="key" columns=${[{key:"key",label:"Secteur"},{key:"companies",label:"Entreprises",num:!0},{key:"revenue",label:"CA",num:!0,render:i=>x(i.revenue)},{key:"before",label:"Bénéfice",num:!0,render:i=>x(i.before)},{key:"margin",label:"Marge",num:!0,render:i=>$e(i.margin)},{key:"tax",label:"Impôt",num:!0,render:i=>x(i.tax)}]} /></${v}>
  </div>`}</${_}>`}function _o({job:e,setJob:n,n:a}){let s=M("analyzer.companies",{},[]),i=M(e?"analyzer.stats.company":null,{job:e,weeks:a},[e,a]);return t`<div class="col" style="gap:12px">
    <${I} value=${e||""} placeholder="Choisir une entreprise…" style="min-width:260px;width:auto" options=${(s.data||[]).map(o=>({value:o.job,label:o.label}))} onChange=${o=>n(o.currentTarget.value)} />
    ${e?t`<${_} state=${i}>${o=>t`<${As} s=${o} full />`}</${_}>`:t`<${B} text="Sélectionnez une entreprise." icon="chart" />`}
  </div>`}function As({s:e,full:n=!1}){let a=e.weeks.map(d=>me(d.week)),s=d=>e.weeks.map(u=>fn(u[d])),i=e.totals,o=e.evolution||{};return t`<div class="col" style="gap:12px">
    <div class="grid c4">
      <${D} label="Chiffre d'affaires" value=${x(i.revenue)} delta=${o.revenue!==void 0&&o.revenue!==null?{text:`${ks(o.revenue)} sur 1 sem.`,tone:o.revenue>=0?"ok":"bad"}:null} />
      <${D} label="Bénéfice avant don" value=${x(i.before)} hint=${`marge ${$e(i.margin)}`} />
      <${D} label="Impôt" value=${x(i.tax)} hint=${`taux effectif ${$e(i.effectiveRate)}`} />
      <${D} label="Charges / CA" value=${$e(i.chargesRatio)} hint=${`non déductibles ${x(i.nondeductible)}`} />
    </div>
    <${v} title="Évolution hebdomadaire"><${de} labels=${a} format=${x} series=${[{label:"CA",values:s("revenue")},{label:"Charges",values:s("charges")},{label:"Bénéfice",values:s("before")},{label:"Impôt",values:s("tax")}]} /></${v}>
    <div class="grid c2">
      <${v} title="Ratios"><${de} labels=${a} format=${Ss} zero=${!1} series=${[{label:"Marge",values:s("margin")},{label:"Charges / CA",values:s("chargesRatio")},{label:"Taux effectif",values:s("effectiveRate")}]} height=${190} /></${v}>
      <${v} title="Synthèse"><${Y} items=${[["Dons",x(i.donation)],["Bénéfice imposable",x(i.taxable)],["Majorations",x(i.surcharge)],["CA moyen / sem.",`${x(e.averages.revenue)} (σ ${x(e.averages.revenueSd)})`],["Bénéfice moyen / sem.",`${x(e.averages.before)} (σ ${x(e.averages.beforeSd)})`],["Employés",e.employees??"—"],["CA / employé / sem.",x(e.revenuePerEmployee)],["Solde du compte société",x(e.balance)],["Déclarations à l'heure",$e(e.punctuality.declaredOnTime)],["Paiements à l'heure",$e(e.punctuality.paidOnTime)],["Semaines majorées",e.punctuality.surcharges],["Déclarations",`${e.punctuality.declared} / ${e.punctuality.expected}`]]} /></${v}>
    </div>
    ${n&&e.sectorCompare?t`<${v} title=${`Comparaison au secteur « ${e.sectorCompare.sector} » (${e.sectorCompare.companies} entreprises)`}>
      <${Y} items=${[["Rang CA dans le secteur",`${e.sectorCompare.rankRevenue} / ${e.sectorCompare.companies}`],["Rang marge dans le secteur",e.sectorCompare.rankMargin?`${e.sectorCompare.rankMargin} / ${e.sectorCompare.companies}`:"—"],["Rang CA global",`${e.rankRevenueGlobal} / ${e.companiesGlobal}`],["Marge : médiane (Q1 – Q3)",`${$e(e.sectorCompare.marginMedian)} (${$e(e.sectorCompare.marginQ1)} – ${$e(e.sectorCompare.marginQ3)})`],["CA : médiane (Q1 – Q3)",`${x(e.sectorCompare.revenueMedian)} (${x(e.sectorCompare.revenueQ1)} – ${x(e.sectorCompare.revenueQ3)})`]]} />
    </${v}>`:null}
    ${e.compliance?t`<${Co} c=${e.compliance} />`:null}
    <${v} title="Détail par semaine" flush><${P} rows=${e.weeks} rowKey="week" maxHeight=${320} columns=${[{key:"week",label:"Semaine",render:d=>`du ${F(d.week)}`},{key:"revenue",label:"CA",num:!0,render:d=>d.declared?d.missing?t`<${w} tone="bad">Non déclarée</${w}>`:x(d.revenue):"—"},{key:"charges",label:"Charges",num:!0,render:d=>x(d.charges)},{key:"before",label:"Bénéfice",num:!0,render:d=>x(d.before)},{key:"margin",label:"Marge",num:!0,render:d=>$e(d.margin)},{key:"tax",label:"Impôt",num:!0,render:d=>x(d.tax)},{key:"p",label:"Ponctualité",render:d=>d.declared?t`<span class="row" style="gap:4px"><${w} tone=${d.declaredOnTime?"ok":"warn"}>${d.declaredOnTime?"Déclarée à temps":"En retard"}</${w}>${d.status==="paid"?t`<${w} tone=${d.paidOnTime?"ok":"warn"}>${d.paidOnTime?"Payée":"Payée en retard"}</${w}>`:t`<${w}>Non payée</${w}>`}</span>`:"—"}]} /></${v}>
  </div>`}function Co({c:e}){return t`<${v} title="Indice de conformité">
    <div class="row wrap" style="gap:18px;align-items:flex-start">
      <div class="col" style="align-items:center;gap:4px"><${zt} value=${e.score} /><${pn} grade=${e.grade} label=${e.label} /></div>
      <div class="col grow" style="gap:4px;font-size:12.5px;min-width:220px">
        ${e.why&&e.why.length?e.why.map(n=>t`<div><span class="num bad">${n.pts}</span> ${n.text}</div>`):t`<span class="ok">Aucun manquement relevé.</span>`}
      </div>
    </div>
  </${v}>`}function So({onCompany:e}){let n=M("analyzer.compliance.list",{},[]);return t`<${v} flush><${_} state=${n}>${a=>t`<${P} rows=${a} rowKey="job" maxHeight=${520} onRow=${s=>e(s.job)} columns=${[{key:"label",label:"Entreprise"},{key:"score",label:"Indice",num:!0},{key:"grade",label:"Note",render:s=>t`<${pn} grade=${s.grade} label=${s.gradeLabel} />`},{key:"issues",label:"Manquements",num:!0},{key:"openNotices",label:"Mises en demeure",num:!0},{key:"unpaidFines",label:"Amendes impayées",num:!0,render:s=>x(s.unpaidFines)},{key:"book",label:"Comptabilité",render:s=>s.book?t`<${w} tone="ok">Transmise</${w}>`:t`<${w} tone="warn">Absente</${w}>`}]} />`}</${_}></${v}>`}function Ms({params:e={}}){let[n,a]=y(e.job?"company":"global"),[s,i]=y(e.job||""),[o,d]=y(12),[u,$]=j(),r=p=>{i(p),a("company")};return t`<${z} title="Statistiques" sub="Chiffres déclarés, fiscalité, ponctualité et conformité des entreprises."
    actions=${t`<${Lt} value=${o} onChange=${d} /><${b} icon="download" busy=${$} onClick=${async()=>{let p=await u(()=>S("analyzer.stats.csv",n==="company"&&s?{scope:"company",job:s,weeks:o}:{scope:"global",weeks:o}));p&&mn(p)}}>Export CSV</${b}>`}>
    <${Q} tabs=${[{id:"global",label:"Vue globale"},{id:"company",label:"Par entreprise"},{id:"compliance",label:"Conformité"}]} value=${n} onChange=${a} />
    <div style="height:12px"></div>
    ${n==="global"?t`<${wo} n=${o} onCompany=${r} />`:null}
    ${n==="company"?t`<${_o} job=${s} setJob=${i} n=${o} />`:null}
    ${n==="compliance"?t`<${So} onCompany=${r} />`:null}
  </${z}>`}function Ts(){let e=M("analyzer.business.dashboard",{},[]);return t`<${_} state=${e}>${n=>t`<${z} title=${`Tableau de bord — ${n.label}`} sub="Vos chiffres déclarés sur les 12 dernières semaines et votre indice de conformité.">
    <${As} s=${n} />
  </${z}>`}</${_}>`}function zs({open:e}){let n=M("analyzer.gov.dashboard",{},[]);return t`<${_} state=${n}>${a=>t`<${z} title="Tableau de bord du Gouvernement" sub="Finances publiques et santé des entreprises (12 semaines).">
    <div class="col" style="gap:12px">
      <div class="grid c4">
        <${D} label="Trésorerie de l'État" value=${x(a.treasury.balance)} />
        <${D} label="Recettes fiscales" value=${x(a.totals.collected)} hint="encaissées sur la période" />
        <${D} label="Impayés" value=${x(a.unpaid.total)} tone=${a.unpaid.total?"bad":""} />
        <${D} label="Subventions versées" value=${x(a.subsidies.paid)} hint=${`${x(a.subsidies.weekly)} / semaine en cours`} />
        <${D} label="CA des entreprises" value=${x(a.totals.revenue)} hint=${`${a.totals.companies} entreprises`} />
        <${D} label="Déclarations à l'heure" value=${$e(a.totals.onTimeRate)} />
        <${D} label="Conformité moyenne" value=${a.complianceAverage??"—"} hint=${a.grades.map(s=>`${s.grade} : ${s.count}`).join(" · ")} />
        <${D} label="Marge moyenne" value=${$e(a.totals.margin)} />
      </div>
      <${v} title="Recettes fiscales encaissées par semaine"><${de} labels=${a.weeks.map(s=>me(s.week))} format=${x} series=${[{label:"Impôts encaissés",values:a.weeks.map(s=>s.collected)}]} height=${190} /></${v}>
      ${a.summary?t`<div class="faint">Version résumée : détail complet sur le poste Orion OS ou le site.</div>`:t`<div class="grid c2">
        <${v} title="Solde de la trésorerie"><${de} labels=${a.treasury.history.map(s=>me(s.week))} format=${x} zero=${!1} series=${[{label:"Solde",values:a.treasury.history.map(s=>fn(s.balance))}]} height=${180} /></${v}>
        <${v} title="CA par secteur"><${Tt} items=${a.bySector.slice(0,6).map(s=>({label:s.key,value:s.revenue}))} format=${x} /></${v}>
        <${v} title="Principaux contributeurs (impôt)"><${Ve} format=${x} items=${a.rankings.tax.slice(0,8).map(s=>({label:s.label,value:s.tax}))} /></${v}>
        <${v} title="Principaux impayés"><${Ve} format=${x} items=${a.unpaid.debtors.slice(0,8).map(s=>({label:s.label,value:s.amount,color:"var(--bad)"}))} /></${v}>
      </div>`}
    </div>
  </${z}>`}</${_}>`}var Ao={active:["Active","ok"],expired:["Expirée",""],revoked:["Révoquée","bad"]},Mo={pending:["En attente","warn"],granted:["Accordée","ok"],refused:["Refusée","bad"],cancelled:["Annulée",""]};function To({request:e,defaults:n,onClose:a,onDone:s}){let i=M(e?null:"analyzer.grants.investigations",{},[]),[o,d]=y({investigationId:"",targetType:"business",targetId:"",hours:String(e?e.hours:n.defaultHours),reason:e?e.reason:"",note:""}),[u,$]=y(""),r=M(e?null:"analyzer.grants.targets",{type:o.targetType,q:u},[o.targetType,u]),[l,p]=j(),c=f=>h=>d({...o,[f]:h.currentTarget.value}),m=async()=>{let f=e?{requestId:e.id,hours:Number(o.hours),reason:o.reason,note:o.note}:{...o,hours:Number(o.hours)};await l(()=>S("analyzer.grants.issue",f),"Autorisation délivrée.")&&s()};return t`<${q} title=${e?`Accorder la demande de ${e.requester_name}`:"Délivrer une autorisation d'accès bancaire"} onClose=${a}
    footer=${t`<${b} onClick=${a}>Annuler</${b}><${b} kind="primary" busy=${p} disabled=${!o.reason.trim()||!e&&(!o.investigationId||!o.targetId)} onClick=${m}>Délivrer</${b}>`}>
    ${e?t`<${Y} items=${[["Dossier",e.investigation_number],["Cible",e.target_label],["Demandeur",e.requester_name]]} />`:t`
      <${g} label="Dossier d'enquête (ouvert)"><${I} value=${o.investigationId} placeholder="Choisir…" options=${(i.data||[]).map(f=>({value:f.id,label:`${f.number} — ${f.title}${f.target_label?` (${f.target_label})`:""}`}))} onChange=${c("investigationId")} /></${g}>
      <${g} label="Type de cible"><${I} value=${o.targetType} options=${[{value:"business",label:"Entreprise"},{value:"person",label:"Personne"}]} onChange=${f=>d({...o,targetType:f.currentTarget.value,targetId:""})} /></${g}>
      <${g} label="Cible"><${ne} value=${u} onInput=${$} placeholder="Rechercher…" /><${I} value=${o.targetId} placeholder="Choisir…" options=${(r.data||[]).map(f=>({value:f.id,label:f.label}))} onChange=${c("targetId")} /></${g}>`}
    <${g} label=${`Durée (heures, ${n.maxHours} max.)`}><${T} type="number" min="1" max=${n.maxHours} value=${o.hours} onInput=${c("hours")} /></${g}>
    <${g} label="Motif / fondement"><${K} rows="3" value=${o.reason} onInput=${c("reason")} /></${g}>
    ${e?t`<${g} label="Note au demandeur (facultatif)"><${T} value=${o.note} onInput=${c("note")} /></${g}>`:null}
  </${q}>`}function Ds(){let e=ue(),n=!!e.role.judge,a=M("analyzer.grants.list",{},[]),[s,i]=y("requests"),[o,d]=y(null),[u,$]=y(!1),[r]=j(),l=async m=>{let f=await O("Refuser la demande",`${m.target_label} — dossier ${m.investigation_number}`,{danger:!0,okLabel:"Refuser",input:{label:"Motif du refus",required:!0}});f&&await r(()=>S("analyzer.grants.refuse",{id:m.id,note:f}),"Demande refusée.")&&a.reload()},p=async m=>{let f=await O("Révoquer l'autorisation",`${m.number} — ${m.target_label}`,{danger:!0,okLabel:"Révoquer",input:{label:"Motif (facultatif)"}});f!==null&&await r(()=>S("analyzer.grants.revoke",{id:m.id,reason:f}),"Autorisation révoquée.")&&a.reload()},c=async m=>{await O("Annuler la demande ?")&&await r(()=>S("analyzer.grants.cancel",{id:m.id}),"Demande annulée.")&&a.reload()};return t`<${z} title="Autorisations d'accès bancaire" sub=${n?"Délivrez ou révoquez l'accès aux mouvements bancaires d'une cible, pour un dossier d'enquête et une durée limitée.":"Suivi de vos demandes adressées aux juges."}
    actions=${n?t`<${b} kind="primary" icon="gavel" onClick=${()=>d({request:null})}>Délivrer une autorisation</${b}>`:e.device!=="tablet"?t`<${b} kind="primary" icon="gavel" onClick=${()=>$(!0)}>Nouvelle demande</${b}>`:null}>
    ${u?t`<${Qn} onClose=${()=>{$(!1),a.reload()}} />`:null}
    <${_} state=${a}>${m=>t`
      <${Q} tabs=${[{id:"requests",label:"Demandes",count:m.requests.filter(f=>f.status==="pending").length},{id:"grants",label:"Autorisations"}]} value=${s} onChange=${i} />
      <div style="height:10px"></div>
      ${s==="requests"?t`<${v} flush><${P} rows=${m.requests} maxHeight=${520} empty="Aucune demande." columns=${[{key:"created_at",label:"Date",render:f=>E(f.created_at),width:"120px"},{key:"target_label",label:"Cible",render:f=>t`<div><b>${f.target_label}</b></div><div class="faint" style="font-size:11.5px">${f.target_type==="business"?"Entreprise":"Personne"} · dossier ${f.investigation_number}</div>`},{key:"requester_name",label:"Demandeur"},{key:"hours",label:"Durée",num:!0,render:f=>`${f.hours} h`},{key:"reason",label:"Motif",render:f=>t`<span style="font-size:12.5px">${f.reason}</span>${f.decision_note?t`<div class="faint" style="font-size:11.5px">Décision : ${f.decision_note}</div>`:null}`},{key:"status",label:"Statut",render:f=>t`<${V} status=${f.status} map=${Mo} />`},{key:"act",label:"",render:f=>f.status!=="pending"?null:n?t`<div class="row"><${b} size="sm" kind="primary" onClick=${()=>d({request:f})}>Accorder</${b}><${b} size="sm" kind="danger" onClick=${()=>l(f)}>Refuser</${b}></div>`:f.requester_identifier===e.role.identifier?t`<${b} size="sm" onClick=${()=>c(f)}>Annuler</${b}>`:null}]} /></${v}>`:t`<${v} flush><${P} rows=${m.grants} maxHeight=${520} empty="Aucune autorisation." columns=${[{key:"number",label:"N°",render:f=>t`<code class="mono">${f.number}</code>`},{key:"target_label",label:"Cible",render:f=>t`<div><b>${f.target_label}</b></div><div class="faint" style="font-size:11.5px">${f.target_type==="business"?"Entreprise":"Personne"} · dossier ${f.investigation_number||"—"}</div>`},{key:"judge_name",label:"Juge"},{key:"expires_at",label:"Jusqu'au",render:f=>E(f.expires_at)},{key:"state",label:"État",render:f=>t`<${V} status=${f.state} map=${Ao} />`},{key:"act",label:"",render:f=>n&&f.state==="active"?t`<${b} size="sm" kind="danger" onClick=${()=>p(f)}>Révoquer</${b}>`:null}]} /></${v}>`}
      ${o?t`<${To} request=${o.request} defaults=${m} onClose=${()=>d(null)} onDone=${()=>{d(null),a.reload()}} />`:null}
    `}</${_}>
  </${z}>`}W({id:"mcca.analyzer",title:"Financial Analyzer",icon:"magnifier",group:"mcca",need:"mcca.analyzer",devices:["pc","web"],order:30,component:Cs,size:[1180,760]});W({id:"mcca.stats",title:"Statistiques",icon:"chart",group:"mcca",need:"mcca.view",devices:["pc","web"],order:32,component:Ms,size:[1180,760]});W({id:"business.dashboard",title:"Tableau de bord",icon:"trend",group:"business",need:"boss",order:5,component:Ts,size:[1080,720]});W({id:"gov.dashboard",title:"Tableau de bord",icon:"seal",group:"gov",need:"governor",order:5,component:zs,size:[1080,720]});W({id:"justice.bankgrants",title:"Accès bancaires",icon:"bank",group:"justice",need:["judge","mcca.bank"],order:20,component:Ds,size:[1e3,660]});var Rs=`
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
`,zo={number:"Référence",company:"Entreprise",label:"Entreprise",job_label:"Entreprise",name:"Nom",statut:"Statut juridique",sector:"Secteur",status:"Statut",state:"État",motif:"Motif",reason:"Motif",week:"Semaine",revenue:"Chiffre d'affaires",charges:"Charges",taxable:"Base imposable",tax:"Impôt",surcharge:"Majoration",total:"Total",amount:"Montant",weeks:"Durée (semaines)",due_at:"Échéance",decided_at:"Décision du",paid_at:"Payé le",created_at:"Émis le",declared_at:"Déclaré le",registered_at:"Immatriculée le",address:"Adresse",phone:"Téléphone",lawyer:"Représentant",rate:"Taux",late:"En retard",overdue:"Délai dépassé",title:"Objet"},Do=/^(revenue|charges|taxable|tax|surcharge|total|amount|deductible|nondeductible|donation|amount_proposed|amount_requested|balance)$/,Ro=new Set(["header","body","html","text","id"]);function Io(e,n){return n==null||n===""?"—":typeof n=="boolean"?n?"Oui":"Non":Do.test(e)&&Number.isFinite(Number(n))?x(n):/_at$/.test(e)&&Number(n)>1e11?F(Number(n)):e==="rate"&&Number.isFinite(Number(n))?`${Number(n)<=1?Math.round(Number(n)*1e3)/10:n} %`:typeof n=="object"?Array.isArray(n)?n.map(a=>typeof a=="object"?JSON.stringify(a):String(a)).join(", "):"":String(n)}var Eo={tax_summary:"Résumé d'imposition",company_public:"Fiche publique entreprise",subsidy_notice:"Avis de subvention",sanction:"Avis de sanction",notice:"Mise en demeure",document:"Document officiel"};function Yn({kind:e,data:n}){let a=n&&typeof n=="object"?n:{},s=Object.entries(a).filter(([d,u])=>!Ro.has(d)&&(typeof u!="object"||u===null||Array.isArray(u))),i=typeof a.text=="string"?a.text:typeof a.body=="string"?a.body:"",o=a.header&&typeof a.header=="object"?a.header:{};return t`<div class="mir">
    <div class="mir-head"><${be} size=${58} /><div>
      <div class="k">${o.gov||"GOUVERNEMENT DE SAN ANDREAS"} · ${o.department||"DEPARTMENT OF THE TREASURY"}</div>
      <div class="h">${a.title&&typeof a.title=="string"?a.title:Eo[e]||"Information"}</div>
    </div></div>
    <div class="mir-body">
      <dl class="mir-kv">${s.filter(([d])=>d!=="title").slice(0,14).map(([d,u])=>t`<dt>${zo[d]||d.replace(/_/g," ")}</dt><dd>${Io(d,u)}</dd>`)}</dl>
      ${i?t`<div class="mir-text">${i.replace(/<[^>]*>/g," ").slice(0,1800)}</div>`:null}
    </div>
    <div class="mir-foot">DOCUMENT PUBLIC · ÉCRAN VISITEUR · ${E(Date.now())}</div>
  </div>`}function Is(e){H(()=>{let n=a=>{let s=a.data;if(typeof s=="string")try{s=JSON.parse(s)}catch{return}s&&typeof s=="object"&&e(s)};return window.addEventListener("message",n),()=>window.removeEventListener("message",n)},[])}function Es(){H(()=>{let e=document.createElement("style");return e.textContent=Rs,document.head.appendChild(e),document.body.style.background="#000",()=>e.remove()},[])}function jo(){let[e,n]=y(Date.now());return H(()=>{let a=setInterval(()=>n(Date.now()),15e3);return()=>clearInterval(a)},[]),new Date(e).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}function js(){Es();let e=jo(),[n,a]=y({active:!1,agent:"",label:new URLSearchParams(location.search).get("label")||"",off:!1});return Is(s=>{s.type==="state"&&a(i=>({...i,...s}))}),n.off?t`<div class="dui-black"></div>`:t`<div class="dui"><div class=${n.active?"dui-screen":"dui-screen idle"}>
    <div class="dui-band">SECURE GOV-NET // LEVEL 3 CLEARANCE</div>
    <${be} size=${210} />
    <div class="t">ORION OS</div>
    ${n.active?t`<div class="s">SESSION EN COURS</div><div class="a">${n.agent?"Agent "+n.agent:"Agent habilité"}</div>`:t`<div class="s">EN VEILLE</div><div class="a">Poste réservé au Pôle Finance — M.C.C.A</div>`}
    <div class="l">${n.label||"POSTE ORION OS"}</div>
    <div class="c">${e}</div>
  </div></div>`}function Ls(){Es();let[e,n]=y({hidden:!0,kind:null,data:null});return Is(a=>{a.type==="mirror"?n({hidden:!!a.hidden,kind:a.kind||null,data:a.data||null}):a.type==="hide"&&n({hidden:!0,kind:null,data:null})}),e.hidden?t`<div class="dui-black"></div>`:e.kind?t`<div class="dui"><${Yn} kind=${e.kind} data=${e.data} /></div>`:t`<div class="dui"><div class="dui-screen idle"><${be} size=${190} /><div class="t">GOUVERNEMENT</div><div class="s">ÉCRAN VISITEUR</div></div></div>`}var Ns=Rs;var Ps=!1;function Lo(){H(()=>{if(Ps)return;Ps=!0;let e=document.createElement("style");e.textContent=Ns,document.head.appendChild(e)},[])}function No(){Lo();let e=ue(),n=M("devices.screen.state"),[a,s]=j(),i=(d,u,$)=>a(()=>S(d,u),$).then(r=>(n.reload(),r)),o=async()=>{n.data&&n.data.screen&&!await O("Déplacer l'écran visiteur ?","L'écran actuel sera remplacé (masqué par défaut).")||await Mt("placeScreen",{})};return t`<${z} title="Affichage externe" sub="2ᵉ écran visiteur : seuls des documents publics peuvent y être projetés.">
    <${_} state=${n}>${d=>{let u=d.screen;return t`<div class="grid c2">
        <${v} title="Écran visiteur" actions=${u?t`<${w} tone=${u.hidden?"":"ok"}>${u.hidden?"Écran noir":"Affiché"}</${w}>`:null}>
          ${u?t`
            <div class="col">
              <${b} kind=${u.hidden?"primary":"danger"} icon=${u.hidden?"eye":"power"} busy=${s}
                onClick=${()=>i("devices.screen.hide",{hidden:!u.hidden},u.hidden?"Écran affiché.":"Écran masqué.")}>
                ${u.hidden?"Rallumer l'écran":"Masquer / Écran noir"}</${b}>
              <${Y} items=${[["Poste",d.post.label],["Contenu",u.content?u.content.label:"Aucun"],u.content&&["Projeté par",`${u.content.by||"—"} · ${E(u.content.at)}`]]} />
              <div class="row wrap">
                ${u.content?t`<${b} size="sm" icon="x" busy=${s} onClick=${()=>i("devices.mirror.clear",{},"Projection retirée.")}>Retirer le contenu</${b}>`:null}
                ${e.device==="pc"?t`<${b} size="sm" icon="pin" onClick=${o}>Déplacer l'écran</${b}>`:null}
                <${b} size="sm" kind="ghost" icon="trash" busy=${s} onClick=${async()=>{await O("Retirer l'écran visiteur ?","",{danger:!0,okLabel:"Retirer"})&&i("devices.screen.remove",{},"Écran retiré.")}}>Retirer l'écran</${b}>
              </div>
            </div>`:t`<div class="col">
              <div class="alert info">Aucun écran visiteur n'est posé pour ce poste. Placez-le face au bureau, à moins de quelques mètres.</div>
              <div class="row"><${b} kind="primary" icon="monitor" onClick=${o}>Poser l'écran visiteur</${b}></div>
            </div>`}
        </${v}>
        <${v} title="Aperçu">
          ${u&&!u.hidden&&u.content?t`<div class="mirror-preview"><${Yn} kind=${u.content.kind} data=${u.content.data} /></div>`:t`<div class="mirror-preview"></div>`}
          <div class="faint" style="font-size:12px;margin-top:8px">Contenus projetables : ${d.kinds.length?d.kinds.map($=>$.label).join(", "):"—"}.
            Utilisez le bouton « Projeter » dans les applications concernées. Aucune donnée d'enquête, d'analyse ou de note interne ne peut être affichée.</div>
        </${v}>
      </div>`}}</${_}>
    ${!n.loading&&!n.data&&!n.error?t`<${B} />`:null}
  </${z}>`}W({id:"system.display",title:"Affichage externe",icon:"cast",group:"system",need:"mcca",devices:["pc"],component:No,order:90,size:[920,560]});function Pt(){let[e,n]=y({loading:!0,data:null,error:null}),a=async()=>{try{n({loading:!1,data:await S("session.open"),error:null})}catch(s){n({loading:!1,data:null,error:s.message,code:s.code})}};return H(()=>{a()},[]),{...e,reload:a}}function gn({seconds:e=!1}){let[n,a]=y(new Date);return H(()=>{let s=setInterval(()=>a(new Date),1e3);return()=>clearInterval(s)},[]),t`<span class="num">${n.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit",second:e?"2-digit":void 0})}</span>`}function kt({network:e}){let n=e&&e.mode,a={online:["ONLINE VPS","ok","wifi"],offline:["VPS HORS LIGNE","warn","wifiOff"],local:["LOCAL AUTONOME","info","network"],web:["SITE GOUV-NET","gold","wifi"]},[s,i,o]=a[n]||["—","","network"];return t`<span class=${te("badge",i)} title=${e&&e.lastSync?"Dernière synchro "+ye(e.lastSync):""}><${ee} name=${o} size=${13} />${s}</span>`}function wt({unread:e=0,onOpenLink:n}){let[a,s]=y(!1),[i,o]=y(e),d=M(a?"notifications.list":null,{},[a]);H(()=>o(e),[e]);let u=async()=>{try{await S("notifications.read",{all:!0}),o(0),d.reload()}catch($){pe($.message,"bad")}};return t`<div style="position:relative">
    <${b} kind="ghost" size="sm" icon="bell" onClick=${()=>s(!a)}>${i?t`<span class="badge bad" style="padding:0 6px">${i}</span>`:null}</${b}>
    ${a?t`<div class="card" style="position:absolute;right:0;top:34px;width:340px;max-height:420px;overflow:auto;z-index:4000;box-shadow:var(--shadow)">
      <div class="row between"><h3 class="card-title" style="margin:0">Notifications</h3><${b} size="sm" kind="ghost" onClick=${u}>Tout lire</${b}></div>
      ${(d.data||[]).map($=>t`<div style=${`padding:8px 0;border-bottom:1px solid var(--line);${$.read_at?"opacity:.6":""}`} onClick=${()=>{$.link&&n&&(n($.link),s(!1))}}>
        <div style="font-weight:600">${$.title}</div><div class="muted" style="font-size:12.5px">${$.body}</div><div class="faint" style="font-size:11px">${ye($.created_at)}</div></div>`)}
      ${d.data&&!d.data.length?t`<div class="empty">Aucune notification.</div>`:null}
    </div>`:null}
  </div>`}function _t(e){let n=/^app:([\w.-]+)(?:\?(.*))?$/.exec(String(e||""));return n?{appId:n[1],params:Object.fromEntries(new URLSearchParams(n[2]||""))}:null}var Xn=10;function yn({session:e,onExit:n}){let a=bt(e),[s,i]=y([]),[o,d]=y(!1),[u,$]=y(""),r=st(null),l=(k,R={})=>{let L=ke(k);!L||!a.includes(L)||(d(!1),i(N=>{let G=N.find(ge=>ge.appId===k&&!L.multi);if(G)return N.map(ge=>ge===G?{...ge,params:{...R,_t:Date.now()},min:!1,z:++Xn}:ge);let[J,ve]=L.size||[1040,680],Z=N.length%6,U=r.current?r.current.getBoundingClientRect():{width:1600,height:900};return[...N,{wid:Math.random().toString(36).slice(2),appId:k,params:R,x:Math.max(10,Math.min(124+Z*34,U.width-J-10)),y:Math.max(10,24+Z*28),w:Math.min(J,U.width-20),h:Math.min(ve,U.height-20),z:++Xn,max:U.width<1100,min:!1}]}))},p=(k,R)=>i(L=>L.map(N=>N.wid===k?{...N,...R}:N)),c=k=>i(R=>R.filter(L=>L.wid!==k)),m=k=>p(k,{z:++Xn,min:!1});H(()=>{let k=R=>{R.key==="Escape"&&!document.querySelector(".modal-bg")&&o&&d(!1)};return window.addEventListener("keydown",k),()=>window.removeEventListener("keydown",k)},[o]);let f={...e,openApp:l},h={};for(let k of a)(h[k.group]=h[k.group]||[]).push(k);let C=u?a.filter(k=>k.title.toLowerCase().includes(u.toLowerCase())):null,A=s.filter(k=>!k.min).sort((k,R)=>R.z-k.z)[0];return t`<${Ae.Provider} value=${f}><div class="os">
    <div class="os-top">
      <${be} size=${26} />
      <div class="classif">SECURE GOV-NET // LEVEL 3 CLEARANCE</div>
      <div class="grow"></div>
      <span class="faint" style="font-size:12px">${e.post?"Poste : "+e.post:"Session web"}</span>
      <${kt} network=${e.network} />
      <${wt} unread=${e.unread} onOpenLink=${k=>{let R=_t(k);R&&l(R.appId,R.params)}} />
      <span style="font-size:12.5px"><b>${e.role.name}</b> <span class="faint">· ${e.role.governor?"Gouverneur":e.role.service&&e.role.service.gradeLabel||e.role.gradeLabel}</span></span>
      <${gn} />
      <${b} kind="ghost" size="sm" icon="power" title="Fermer la session" onClick=${n} />
    </div>
    <div class="os-desk" ref=${r} onMouseDown=${k=>{k.target===k.currentTarget&&d(!1)}}>
      <div class="os-wall"><${be} size=${190} /><div class="os-wall-t">U.S. FIELD OPERATIONS TERMINAL</div><div class="os-wall-s">ORION OS · Pôle Finance — M.C.C.A</div></div>
      <div class="os-icons">${a.filter(k=>k.desktop!==!1).slice(0,14).map(k=>t`<button class="os-icon" onDblClick=${()=>l(k.id)} onClick=${R=>{R.detail===1&&window.matchMedia("(pointer:coarse)").matches&&l(k.id)}}>
        <span class="os-icon-i"><${ee} name=${k.icon} size=${24} /></span><span>${k.title}</span></button>`)}</div>
      ${s.map(k=>t`<${Bs} key=${k.wid} w=${k} desk=${r} active=${A&&A.wid===k.wid} onFocus=${()=>m(k.wid)} onClose=${()=>c(k.wid)} onPatch=${R=>p(k.wid,R)}>
        ${(()=>{let L=ke(k.appId).component;return t`<${L} params=${k.params} open=${l} close=${()=>c(k.wid)} session=${f} />`})()}
      </${Bs}>`)}
      ${o?t`<div class="os-menu" onMouseDown=${k=>k.stopPropagation()}>
        <input class="input" placeholder="Rechercher une application…" value=${u} onInput=${k=>$(k.currentTarget.value)} autoFocus />
        <div class="os-menu-list">${C?C.map(k=>t`<${qs} a=${k} open=${l} />`):Object.entries(h).map(([k,R])=>t`<div class="os-menu-g">${vt[k]||k}</div>${R.map(L=>t`<${qs} a=${L} open=${l} />`)}`)}</div>
      </div>`:null}
    </div>
    <div class="os-task">
      <button class=${te("os-start",o&&"on")} onClick=${()=>{$(""),d(!o)}}><${be} size=${22} /><span>ORION</span></button>
      ${s.map(k=>{let R=ke(k.appId);return t`<button class=${te("os-tab",A&&A.wid===k.wid&&"on",k.min&&"min")}
        onClick=${()=>A&&A.wid===k.wid?p(k.wid,{min:!0}):m(k.wid)}><${ee} name=${R.icon} size=${15} /><span class="ellipsis">${R.title}</span></button>`})}
    </div>
    <${pt} /><${mt} />
  </div></${Ae.Provider}>`}var qs=({a:e,open:n})=>t`<button class="os-menu-i" onClick=${()=>n(e.id)}><${ee} name=${e.icon} /><span>${e.title}</span></button>`;function Bs({w:e,desk:n,active:a,onFocus:s,onClose:i,onPatch:o,children:d}){let u=ke(e.appId),$=(l,p)=>{if(e.max&&p==="move")return;l.preventDefault(),s();let c=l.clientX,m=l.clientY,f={x:e.x,y:e.y,w:e.w,h:e.h},h=n.current.getBoundingClientRect(),C=k=>{let R=k.clientX-c,L=k.clientY-m;o(p==="move"?{x:Math.max(-f.w+120,Math.min(h.width-120,f.x+R)),y:Math.max(0,Math.min(h.height-40,f.y+L))}:{w:Math.max(420,f.w+R),h:Math.max(300,f.h+L)})},A=()=>{window.removeEventListener("mousemove",C),window.removeEventListener("mouseup",A)};window.addEventListener("mousemove",C),window.addEventListener("mouseup",A)},r=e.max?`inset:0;z-index:${e.z}`:`left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;z-index:${e.z}`;return t`<div class=${te("os-win",a&&"on",e.min&&"hide",e.max&&"max")} style=${r} onMouseDown=${s}>
    <div class="os-win-bar" onMouseDown=${l=>$(l,"move")} onDblClick=${()=>o({max:!e.max})}>
      <${ee} name=${u.icon} size=${15} /><span class="grow ellipsis">${u.title}</span>
      <button onMouseDown=${l=>l.stopPropagation()} onClick=${()=>o({min:!0})}><${ee} name="min" size=${14} /></button>
      <button onMouseDown=${l=>l.stopPropagation()} onClick=${()=>o({max:!e.max})}><${ee} name=${e.max?"restore":"max"} size=${13} /></button>
      <button class="x" onMouseDown=${l=>l.stopPropagation()} onClick=${i}><${ee} name="x" size=${14} /></button>
    </div>
    <div class="os-win-body">${d}</div>
    ${e.max?null:t`<div class="os-win-rs" onMouseDown=${l=>$(l,"size")}></div>`}
  </div>`}var Fs=`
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
`;function Zn({session:e,onExit:n,initialApp:a,groups:s}){let i=bt(e).filter(m=>!s||s.includes(m.group)||m.group==="system"),[o,d]=y(a&&ke(a)&&i.includes(ke(a))?[{appId:a,params:{}}]:[]),u=o[o.length-1],$=(m,f={})=>{let h=ke(m);h&&i.includes(h)&&d(C=>[...C,{appId:m,params:f}])},r=()=>d(m=>m.slice(0,-1)),l={...e,openApp:$},p={};for(let m of i)(p[m.group]=p[m.group]||[]).push(m);let c=u&&ke(u.appId);return t`<${Ae.Provider} value=${l}><div class="tab-frame"><div class="tab">
    <div class="tab-top">
      <${be} size=${22} /><span class="classif">U.S. FIELD OPERATIONS TERMINAL</span><div class="grow"></div>
      <${kt} network=${e.network} />
      <${wt} unread=${e.unread} onOpenLink=${m=>{let f=_t(m);f&&$(f.appId,f.params)}} />
      <${gn} />
    </div>
    ${c?t`<div class="tab-bar"><${b} kind="ghost" size="sm" icon="back" onClick=${r}>Retour</${b}><b class="grow ellipsis">${c.title}</b><${b} kind="ghost" size="sm" icon="home" onClick=${()=>d([])} /></div>
      <div class="tab-body">${t`<${c.component} params=${u.params} open=${$} close=${r} session=${l} />`}</div>`:t`<div class="tab-body tab-home">
      <div class="tab-hello"><div><div class="faint" style="font-size:12px">Bienvenue</div><div style="font:600 20px var(--font-serif)">${e.role.name}</div>
        <div class="muted" style="font-size:12.5px">${[e.role.service&&e.role.service.label,e.role.boss&&"Direction · "+e.role.boss.label,e.role.judge&&"Magistrat",e.role.governor&&"Gouverneur"].filter(Boolean).join(" · ")||"Citoyen"}</div></div></div>
      ${Object.entries(p).map(([m,f])=>t`<div class="tab-g">${vt[m]||m}</div><div class="tab-grid">${f.map(h=>t`<button class="tab-app" onClick=${()=>$(h.id)}><span class="tab-app-i"><${ee} name=${h.icon} size=${26} /></span><span>${h.title}</span></button>`)}</div>`)}
      ${i.length?null:t`<div class="empty">Aucune application disponible.</div>`}
    </div>`}
    <div class="tab-home-bar"><button onClick=${()=>o.length?d([]):n()} title=${o.length?"Accueil":"Ranger la tablette"}></button></div>
    <${pt} /><${mt} />
  </div></div></${Ae.Provider}>`}var Os=`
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
`;function Vs(){let[e,n]=y(!!ut.token);return H(()=>Ra(()=>n(!1)),[]),e?t`<${qo} onLogout=${()=>{Ea(),n(!1)}} />`:t`<${Po} onDone=${()=>n(!0)} />`}function Po({onDone:e}){let[n,a]=y(""),[s,i]=y(""),[o,d]=y(""),[u,$]=y(!1);return t`<div class="login-bg"><form class="login-card" onSubmit=${async l=>{l.preventDefault(),$(!0),d("");try{await Ia(n.trim(),s),e()}catch(p){d(p.message)}finally{$(!1)}}}>
    <div class="row" style="gap:14px"><${be} size=${58} /><div><div class="classif">SECURE GOV-NET</div><div style="font:600 22px var(--font-serif)">Portail du Gouvernement</div><div class="muted" style="font-size:12.5px">État de San Andreas · Accès réservé</div></div></div>
    <${g} label="Identifiant"><${T} value=${n} onInput=${l=>a(l.currentTarget.value)} autoComplete="username" placeholder="prenom.nom" required /></${g}>
    <${g} label="Mot de passe" hint="Le mot de passe se choisit en jeu : tablette → Mon compte → Accès au site."><${T} type="password" value=${s} onInput=${l=>i(l.currentTarget.value)} autoComplete="current-password" required /></${g}>
    ${o?t`<div class="alert bad">${o}</div>`:null}
    <${b} kind="primary" busy=${u} type="submit" style="justify-content:center;height:38px">Se connecter</${b}>
    <div class="faint" style="font-size:11.5px;text-align:center">Toute connexion est journalisée. Usage frauduleux passible de poursuites.</div>
  </form></div>`}function qo({onLogout:e}){let n=Pt(),[a,s]=y(null),[i,o]=y(!1),[d,u]=y(!1);if(n.loading)return t`<${we} text="Ouverture de la session…" />`;if(n.error)return t`<div class="login-bg"><div class="login-card"><div class="alert bad">${n.error}</div><${b} onClick=${e}>Retour</${b}></div></div>`;let $={...n.data,refresh:n.reload},r=bt($);if(i)return t`<${yn} session=${$} onExit=${()=>o(!1)} />`;let l=(h,C={})=>{let A=ke(h);A&&r.includes(A)&&(s({appId:h,params:{...C,_t:Date.now()}}),u(!1))},p={...$,openApp:l},c={};for(let h of r)(c[h.group]=c[h.group]||[]).push(h);let m=a?ke(a.appId):r[0],f=a?a.params:{};return t`<${Ae.Provider} value=${p}><div class="web">
    <header class="web-top">
      <button class="btn ghost sm web-burger" onClick=${()=>u(!d)}><${ee} name="menu" /></button>
      <${be} size=${30} /><div><div class="classif" style="font-size:9.5px">SECURE GOV-NET</div><div style="font:600 15px var(--font-serif)">Portail du Gouvernement</div></div>
      <div class="grow"></div>
      <${kt} network=${$.network} />
      ${$.role.mcca||$.role.governor?t`<${b} size="sm" icon="monitor" onClick=${()=>o(!0)}>Orion OS</${b}>`:null}
      <${wt} unread=${$.unread} onOpenLink=${h=>{let C=_t(h);C&&l(C.appId,C.params)}} />
      <span style="font-size:13px"><b>${$.role.name}</b></span>
      <${b} size="sm" kind="ghost" icon="logout" onClick=${e}>Quitter</${b}>
    </header>
    <div class="web-main">
      <nav class=${te("web-nav",d&&"open")}>${Object.entries(c).map(([h,C])=>t`<div class="web-g">${vt[h]||h}</div>${C.map(A=>t`<button class=${te("web-i",m&&m.id===A.id&&"on")} onClick=${()=>l(A.id)}><${ee} name=${A.icon} /><span>${A.title}</span></button>`)}`)}</nav>
      <main class="web-body">${m?t`<${m.component} key=${m.id} params=${f} open=${l} close=${()=>s(null)} session=${p} />`:t`<div class="empty">Aucune application disponible pour votre compte.</div>`}</main>
    </div>
    <${pt} /><${mt} />
  </div></${Ae.Provider}>`}var Us=`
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
`;function Hs({name:e="",handle:n="",ready:a,onDone:s,variant:i="os"}){let[o,d]=y(0),[u,$]=y(0),[r,l]=y("type"),p=y(()=>Array.from({length:24},()=>"0123456789ABCDEF"[Math.floor(Math.random()*16)]).join(""))[0],c=n||"agent";return H(()=>{let f=c.length+p.length,h=Math.max(12,Math.floor(1200/f)),C=0,A=setInterval(()=>{C++,C<=c.length?d(C):$(C-c.length),C>=f&&(clearInterval(A),l("verify"))},h);return()=>clearInterval(A)},[]),H(()=>{if(r==="verify"&&a){l("ok");let m=setTimeout(s,380);return()=>clearTimeout(m)}},[r,a]),t`<div class=${"aa "+i}><div class="aa-card">
    <${be} size=${76} />
    <div class="classif" style="font-size:12px">SECURE GOV-NET // ENCRYPTED</div>
    <div class="aa-t">${i==="tablet"?"U.S. FIELD OPERATIONS TERMINAL":"ORION OS — AUTHENTIFICATION"}</div>
    <div class="aa-f"><span>IDENTIFIANT</span><code>${c.slice(0,o)}${r==="type"&&o<c.length?t`<i class="aa-c"></i>`:null}</code></div>
    <div class="aa-f"><span>JETON</span><code>${"•".repeat(u)}${r==="type"&&o>=c.length?t`<i class="aa-c"></i>`:null}</code></div>
    <div class="aa-s">${r==="type"?"Saisie sécurisée…":r==="verify"?t`<span class="spinner" style="width:12px;height:12px"></span> Vérification de l'habilitation…`:t`<span class="ok">✔ Accès autorisé${e?" — "+e:""}</span>`}</div>
  </div></div>`}var Gs=`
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
`;var Ws=document.createElement("style");Ws.textContent=Fs+Os+Us+Gs+`
.embed .tab-frame { position: fixed; inset: 0; } .embed .tab { width: 100%; height: 100%; border: 0; border-radius: 0; box-shadow: none; }
.embed .tab-home-bar { display: none; }`;document.head.appendChild(Ws);var Bt=new URLSearchParams(location.search),Js=Bt.get("mode");function Bo({shell:e,app:n,groups:a,onExit:s}){let i=Pt(),[o,d]=y(!1);if(i.error)return t`<div class="aa"><div class="aa-card"><div class="alert bad">${i.error}</div><${b} onClick=${s}>Fermer</${b}></div></div>`;if(!o)return t`<${Hs} variant=${e==="os"?"os":"tablet"} name=${i.data?i.data.role.name:""} handle=${i.data?i.data.account.handle:""} ready=${!!i.data} onDone=${()=>d(!0)} />`;let u={...i.data,refresh:i.reload};return e==="os"?t`<${yn} session=${u} onExit=${s} />`:t`<${Zn} session=${u} onExit=${s} initialApp=${n} groups=${a} />`}function Fo(){let[e,n]=y(null);H(()=>{let s=o=>{let d=o.data||{};d.action==="open"?n({shell:d.shell==="os"?"os":"tablet",app:d.app||null,groups:d.group?String(d.group).split(","):null,key:Date.now()}):d.action==="close"&&n(null)};window.addEventListener("message",s);let i=o=>{o.key!=="Escape"||!e||document.querySelector(".modal-bg")||document.querySelector(".os-menu")||a()};return window.addEventListener("keydown",i),()=>{window.removeEventListener("message",s),window.removeEventListener("keydown",i)}},[e]);let a=()=>{n(null),Mt("close")};return e?t`<${Bo} key=${e.key} shell=${e.shell} app=${e.app} groups=${e.groups} onExit=${a} />`:null}function Oo(){let e=Pt();return e.loading?t`<${we} />`:e.error?t`<div class="alert bad" style="margin:20px">${e.error}</div>`:t`<${Zn} session=${{...e.data,device:"tablet",refresh:e.reload}} initialApp=${Bt.get("app")} groups=${Bt.get("group")?Bt.get("group").split(","):null} onExit=${()=>{}} />`}var qt=document.getElementById("app");Js==="screen"?at(t`<${js} />`,qt):Js==="mirror"?at(t`<${Ls} />`,qt):Oe&&Bt.get("embed")?(document.body.classList.add("embed","solid"),at(t`<${Oo} />`,qt)):Oe?at(t`<${Fo} />`,qt):(document.body.classList.add("solid"),at(t`<${Vs} />`,qt));})();
