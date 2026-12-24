(()=>{var Cn,de,Ya,uo,Xe,Ja,Xa,Za,ta,yn,Ut,es,ia,na,aa,ts,kn={},wn=[],$o=/acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i,An=Array.isArray;function Ue(e,n){for(var a in n)e[a]=n[a];return e}function oa(e){e&&e.parentNode&&e.parentNode.removeChild(e)}function gt(e,n,a){var s,i,o,c={};for(o in n)o=="key"?s=n[o]:o=="ref"?i=n[o]:c[o]=n[o];if(arguments.length>2&&(c.children=arguments.length>3?Cn.call(arguments,2):a),typeof e=="function"&&e.defaultProps!=null)for(o in e.defaultProps)c[o]===void 0&&(c[o]=e.defaultProps[o]);return hn(e,c,s,i,null)}function hn(e,n,a,s,i){var o={type:e,props:n,key:a,ref:s,__k:null,__:null,__b:0,__e:null,__c:null,constructor:void 0,__v:i??++Ya,__i:-1,__u:0};return i==null&&de.vnode!=null&&de.vnode(o),o}function Ht(e){return e.children}function xn(e,n){this.props=e,this.context=n}function bt(e,n){if(n==null)return e.__?bt(e.__,e.__i+1):null;for(var a;n<e.__k.length;n++)if((a=e.__k[n])!=null&&a.__e!=null)return a.__e;return typeof e.type=="function"?bt(e):null}function po(e){if(e.__P&&e.__d){var n=e.__v,a=n.__e,s=[],i=[],o=Ue({},n);o.__v=n.__v+1,de.vnode&&de.vnode(o),ra(e.__P,o,n,e.__n,e.__P.namespaceURI,32&n.__u?[a]:null,s,a??bt(n),!!(32&n.__u),i),o.__v=n.__v,o.__.__k[o.__i]=o,os(s,o,i),n.__e=n.__=null,o.__e!=a&&ns(o)}}function ns(e){if((e=e.__)!=null&&e.__c!=null)return e.__e=e.__c.base=null,e.__k.some(function(n){if(n!=null&&n.__e!=null)return e.__e=e.__c.base=n.__e}),ns(e)}function sa(e){(!e.__d&&(e.__d=!0)&&Xe.push(e)&&!_n.__r++||Ja!=de.debounceRendering)&&((Ja=de.debounceRendering)||Xa)(_n)}function _n(){try{for(var e,n=1;Xe.length;)Xe.length>n&&Xe.sort(Za),e=Xe.shift(),n=Xe.length,po(e)}finally{Xe.length=_n.__r=0}}function as(e,n,a,s,i,o,c,d,$,l,r){var m,u,v,f,y,w,A=s&&s.__k||wn,z=n.length;for($=mo(a,n,A,$,z),m=0;m<z;m++)(v=a.__k[m])!=null&&(u=v.__i!=-1&&A[v.__i]||kn,v.__i=m,w=ra(e,v,u,i,o,c,d,$,l,r),f=v.__e,v.ref&&u.ref!=v.ref&&(u.ref&&la(u.ref,null,v),r.push(v.ref,v.__c||f,v)),y==null&&f!=null&&(y=f),4&v.__u?($=ss(v,$,e),u.__e&&(u.__e=null)):typeof v.type=="function"&&w!==void 0?$=w:f&&($=f.nextSibling),v.__u&=-7);return a.__e=y,$}function mo(e,n,a,s,i){var o,c,d,$,l,r=a.length,m=r,u=0;for(e.__k=new Array(i),o=0;o<i;o++)(c=n[o])!=null&&typeof c!="boolean"&&typeof c!="function"?(typeof c=="string"||typeof c=="number"||typeof c=="bigint"||c.constructor==String?c=e.__k[o]=hn(null,c,null,null,null):An(c)?c=e.__k[o]=hn(Ht,{children:c},null,null,null):c.constructor===void 0&&c.__b>0?c=e.__k[o]=hn(c.type,c.props,c.key,c.ref?c.ref:null,c.__v):e.__k[o]=c,$=o+u,c.__=e,c.__b=e.__b+1,d=null,(l=c.__i=vo(c,a,$,m))!=-1&&(m--,(d=a[l])&&(d.__u|=2)),d==null||d.__v==null?(l==-1&&(i>r?u--:i<r&&u++),typeof c.type!="function"&&(c.__u|=4)):l!=$&&(l==$-1?u--:l==$+1?u++:(l>$?u--:u++,c.__u|=4))):e.__k[o]=null;if(m)for(o=0;o<r;o++)(d=a[o])!=null&&!(2&d.__u)&&(d.__e==s&&(s=bt(d)),ls(d,d));return s}function ss(e,n,a){var s,i;if(typeof e.type=="function"){for(s=e.__k,i=0;s&&i<s.length;i++)s[i]&&(s[i].__=e,n=ss(s[i],n,a));return n}e.__e!=n&&(n&&e.type&&!n.parentNode&&(n=bt(e)),n=a.insertBefore(e.__e,n||null));do n=n&&n.nextSibling;while(n!=null&&n.nodeType==8);return n}function vo(e,n,a,s){var i,o,c,d=e.key,$=e.type,l=n[a],r=l!=null&&(2&l.__u)==0;if(l===null&&d==null||r&&d==l.key&&$==l.type)return a;if(s>(r?1:0)){for(i=a-1,o=a+1;i>=0||o<n.length;)if((l=n[c=i>=0?i--:o++])!=null&&!(2&l.__u)&&d==l.key&&$==l.type)return c}return-1}function Wa(e,n,a){n[0]=="-"?e.setProperty(n,a??""):e[n]=a==null?"":typeof a!="number"||$o.test(n)?a:a+"px"}function fn(e,n,a,s,i){var o,c;e:if(n=="style")if(typeof a=="string")e.style.cssText=a;else{if(typeof s=="string"&&(e.style.cssText=s=""),s)for(n in s)a&&n in a||Wa(e.style,n,"");if(a)for(n in a)s&&a[n]==s[n]||Wa(e.style,n,a[n])}else if(n[0]=="o"&&n[1]=="n")o=n!=(n=n.replace(es,"$1")),c=n.toLowerCase(),n=c in e||n=="onFocusOut"||n=="onFocusIn"?c.slice(2):n.slice(2),e.l||(e.l={}),e.l[n+o]=a,a?s?a[Ut]=s[Ut]:(a[Ut]=ia,e.addEventListener(n,o?aa:na,o)):e.removeEventListener(n,o?aa:na,o);else{if(i=="http://www.w3.org/2000/svg")n=n.replace(/xlink(H|:h)/,"h").replace(/sName$/,"s");else if(n!="width"&&n!="height"&&n!="href"&&n!="list"&&n!="form"&&n!="tabIndex"&&n!="download"&&n!="rowSpan"&&n!="colSpan"&&n!="role"&&n!="popover"&&n in e)try{e[n]=a??"";break e}catch{}typeof a=="function"||(a==null||a===!1&&n[4]!="-"?e.removeAttribute(n):e.setAttribute(n,n=="popover"&&a==1?"":a))}}function Qa(e){return function(n){if(this.l){var a=this.l[n.type+e];if(n[yn]==null)n[yn]=ia++;else if(n[yn]<a[Ut])return;return a(de.event?de.event(n):n)}}}function ra(e,n,a,s,i,o,c,d,$,l){var r,m,u,v,f,y,w,A,z,q,S,B,Q,Y,ve,ce,Z=n.type;if(n.constructor!==void 0)return null;128&a.__u&&($=!!(32&a.__u),o=[d=n.__e=a.__e]),(r=de.__b)&&r(n);e:if(typeof Z=="function"){m=c.length;try{if(z=n.props,q=Z.prototype&&Z.prototype.render,S=(r=Z.contextType)&&s[r.__c],B=r?S?S.props.value:r.__:s,a.__c?A=(u=n.__c=a.__c).__=u.__E:(q?n.__c=u=new Z(z,B):(n.__c=u=new xn(z,B),u.constructor=Z,u.render=go),S&&S.sub(u),u.state||(u.state={}),u.__n=s,v=u.__d=!0,u.__h=[],u._sb=[]),q&&u.__s==null&&(u.__s=u.state),q&&Z.getDerivedStateFromProps!=null&&(u.__s==u.state&&(u.__s=Ue({},u.__s)),Ue(u.__s,Z.getDerivedStateFromProps(z,u.__s))),f=u.props,y=u.state,u.__v=n,v)q&&Z.getDerivedStateFromProps==null&&u.componentWillMount!=null&&u.componentWillMount(),q&&u.componentDidMount!=null&&u.__h.push(u.componentDidMount);else{if(q&&Z.getDerivedStateFromProps==null&&z!==f&&u.componentWillReceiveProps!=null&&u.componentWillReceiveProps(z,B),n.__v==a.__v||!u.__e&&u.shouldComponentUpdate!=null&&u.shouldComponentUpdate(z,u.__s,B)===!1){n.__v!=a.__v&&(u.props=z,u.state=u.__s,u.__d=!1),n.__e=a.__e,n.__k=a.__k,n.__k.some(function(be){be&&(be.__=n)}),wn.push.apply(u.__h,u._sb),u._sb=[],u.__h.length&&c.push(u),d=bt(a);break e}u.componentWillUpdate!=null&&u.componentWillUpdate(z,u.__s,B),q&&u.componentDidUpdate!=null&&u.__h.push(function(){u.componentDidUpdate(f,y,w)})}if(u.context=B,u.props=z,u.__P=e,u.__e=!1,Q=de.__r,Y=0,q)u.state=u.__s,u.__d=!1,Q&&Q(n),r=u.render(u.props,u.state,u.context),wn.push.apply(u.__h,u._sb),u._sb=[];else do u.__d=!1,Q&&Q(n),r=u.render(u.props,u.state,u.context),u.state=u.__s;while(u.__d&&++Y<25);u.state=u.__s,u.getChildContext!=null&&(s=Ue(Ue({},s),u.getChildContext())),q&&!v&&u.getSnapshotBeforeUpdate!=null&&(w=u.getSnapshotBeforeUpdate(f,y)),ve=r!=null&&r.type===Ht&&r.key==null?rs(r.props.children):r,d=as(e,An(ve)?ve:[ve],n,a,s,i,o,c,d,$,l),u.base=n.__e,n.__u&=-161,u.__h.length&&c.push(u),A&&(u.__E=u.__=null)}catch(be){if(c.length=m,n.__v=null,$||o!=null){if(be.then){for(n.__u|=$?160:128;d&&d.nodeType==8&&d.nextSibling;)d=d.nextSibling;o!=null&&(o[o.indexOf(d)]=null),n.__e=d}else if(o!=null)for(ce=o.length;ce--;)oa(o[ce])}else n.__e=a.__e;n.__k==null&&(n.__k=a.__k||[]),be.then||is(n),de.__e(be,n,a)}}else o==null&&n.__v==a.__v?(n.__k=a.__k,n.__e=a.__e):d=n.__e=bo(a.__e,n,a,s,i,o,c,$,l);return(r=de.diffed)&&r(n),128&n.__u?void 0:d}function is(e){e&&(e.__c&&(e.__c.__e=!0),e.__k&&e.__k.some(is))}function os(e,n,a){for(var s=0;s<a.length;s++)la(a[s],a[++s],a[++s]);de.__c&&de.__c(n,e),e.some(function(i){try{e=i.__h,i.__h=[],e.some(function(o){o.call(i)})}catch(o){de.__e(o,i.__v)}})}function rs(e){return typeof e!="object"||e==null||e.__b>0?e:An(e)?e.map(rs):e.constructor!==void 0?null:Ue({},e)}function bo(e,n,a,s,i,o,c,d,$){var l,r,m,u,v,f,y,w=a.props||kn,A=n.props,z=n.type;if(z=="svg"?i="http://www.w3.org/2000/svg":z=="math"?i="http://www.w3.org/1998/Math/MathML":i||(i="http://www.w3.org/1999/xhtml"),o!=null){for(l=0;l<o.length;l++)if((v=o[l])&&"setAttribute"in v==!!z&&(z?v.localName==z:v.nodeType==3)){e=v,o[l]=null;break}}if(e==null){if(z==null)return document.createTextNode(A);e=document.createElementNS(i,z,A.is&&A),d&&(de.__m&&de.__m(n,o),d=!1),o=null}if(z==null)w===A||d&&e.data==A||(e.data=A);else{if(o=z=="textarea"&&A.defaultValue!=null?null:o&&Cn.call(e.childNodes),!d&&o!=null)for(w={},l=0;l<e.attributes.length;l++)w[(v=e.attributes[l]).name]=v.value;for(l in w)v=w[l],l=="dangerouslySetInnerHTML"?m=v:l=="children"||l in A||l=="value"&&"defaultValue"in A||l=="checked"&&"defaultChecked"in A||fn(e,l,null,v,i);for(l in A)v=A[l],l=="children"?u=v:l=="dangerouslySetInnerHTML"?r=v:l=="value"?f=v:l=="checked"?y=v:d&&typeof v!="function"||w[l]===v||fn(e,l,v,w[l],i);if(r)d||m&&(r.__html==m.__html||r.__html==e.innerHTML)||(e.innerHTML=r.__html),n.__k=[];else if(m&&(e.innerHTML=""),as(n.type=="template"?e.content:e,An(u)?u:[u],n,a,s,z=="foreignObject"?"http://www.w3.org/1999/xhtml":i,o,c,o?o[0]:a.__k&&bt(a,0),d,$),o!=null)for(l=o.length;l--;)oa(o[l]);d&&z!="textarea"||(l="value",z=="progress"&&f==null?e.removeAttribute("value"):f!=null&&(f!==e[l]||z=="progress"&&!f||z=="option"&&f!=w[l])&&fn(e,l,f,w[l],i),l="checked",y!=null&&y!=e[l]&&fn(e,l,y,w[l],i))}return e}function la(e,n,a){try{if(typeof e=="function"){var s=typeof e.__u=="function";s&&e.__u(),s&&n==null||(e.__u=e(n))}else e.current=n}catch(i){de.__e(i,a)}}function ls(e,n,a){var s,i;if(de.unmount&&de.unmount(e),(s=e.ref)&&(s.current&&s.current!=e.__e||la(s,null,n)),(s=e.__c)!=null){if(s.componentWillUnmount)try{s.componentWillUnmount()}catch(o){de.__e(o,n)}s.base=s.__P=s.__n=null}if(s=e.__k)for(i=0;i<s.length;i++)s[i]&&ls(s[i],n,a||typeof e.type!="function");a||oa(e.__e),e.__c=e.__=e.__e=void 0}function go(e,n,a){return this.constructor(e,a)}function ft(e,n,a){var s,i,o,c;n==document&&(n=document.documentElement),de.__&&de.__(e,n),i=(s=typeof a=="function")?null:a&&a.__k||n.__k,o=[],c=[],ra(n,e=(!s&&a||n).__k=gt(Ht,null,[e]),i||kn,kn,n.namespaceURI,!s&&a?[a]:i?null:n.firstChild?Cn.call(n.childNodes):null,o,!s&&a?a:i?i.__e:n.firstChild,s,c),os(o,e,c),e.props.children=null}function cs(e){function n(a){var s,i;return this.getChildContext||(s=new Set,(i={})[n.__c]=this,this.getChildContext=function(){return i},this.componentWillUnmount=function(){s=null},this.shouldComponentUpdate=function(o){this.props.value!=o.value&&s.forEach(function(c){c.__e=!0,sa(c)})},this.sub=function(o){s.add(o);var c=o.componentWillUnmount;o.componentWillUnmount=function(){s&&s.delete(o),c&&c.call(o)}}),a.children}return n.__c="__cC"+ts++,n.__=e,n.Provider=n.__l=(n.Consumer=function(a,s){return a.children(s)}).contextType=n,n}Cn=wn.slice,de={__e:function(e,n,a,s){for(var i,o,c;n=n.__;)if((i=n.__c)&&!i.__)try{if((o=i.constructor)&&o.getDerivedStateFromError!=null&&(i.setState(o.getDerivedStateFromError(e)),c=i.__d),i.componentDidCatch!=null&&(i.componentDidCatch(e,s||{}),c=i.__d),c)return i.__E=i}catch(d){e=d}throw e}},Ya=0,uo=function(e){return e!=null&&e.constructor===void 0},xn.prototype.setState=function(e,n){var a;a=this.__s!=null&&this.__s!=this.state?this.__s:this.__s=Ue({},this.state),typeof e=="function"&&(e=e(Ue({},a),this.props)),e&&Ue(a,e),e!=null&&this.__v&&(n&&this._sb.push(n),sa(this))},xn.prototype.forceUpdate=function(e){this.__v&&(this.__e=!0,e&&this.__h.push(e),sa(this))},xn.prototype.render=Ht,Xe=[],Xa=typeof Promise=="function"?Promise.prototype.then.bind(Promise.resolve()):setTimeout,Za=function(e,n){return e.__v.__b-n.__v.__b},_n.__r=0,ta=Math.random().toString(8),yn="__d"+ta,Ut="__a"+ta,es=/(PointerCapture)$|Capture$/i,ia=0,na=Qa(!1),aa=Qa(!0),ts=0;var At,$e,ca,ds,Gt=0,fs=[],ge=de,us=ge.__b,$s=ge.__r,ps=ge.diffed,ms=ge.__c,vs=ge.unmount,bs=ge.__;function Sn(e,n){ge.__h&&ge.__h($e,e,Gt||n),Gt=0;var a=$e.__H||($e.__H={__:[],__h:[]});return e>=a.__.length&&a.__.push({}),a.__[e]}function h(e){return Gt=1,fo(xs,e)}function fo(e,n,a){var s=Sn(At++,2);if(s.t=e,!s.__c&&(s.__=[a?a(n):xs(void 0,n),function(d){var $=s.__N?s.__N[0]:s.__[0],l=s.t($,d);$!==l&&(s.__N=[l,s.__[1]],s.__c.setState({}))}],s.__c=$e,!$e.__f)){var i=function(d,$,l){if(!s.__c.__H)return!0;var r=!1,m=s.__c.props!==d;if(s.__c.__H.__.some(function(v){if(v.__N){r=!0;var f=v.__[0];v.__=v.__N,v.__N=void 0,f!==v.__[0]&&(m=!0)}}),o){var u=o.call(this,d,$,l);return r?u||m:u}return!r||m};$e.__f=!0;var o=$e.shouldComponentUpdate,c=$e.componentWillUpdate;$e.componentWillUpdate=function(d,$,l){if(this.__e){var r=o;o=void 0,i(d,$,l),o=r}c&&c.call(this,d,$,l)},$e.shouldComponentUpdate=i}return s.__N||s.__}function V(e,n){var a=Sn(At++,3);!ge.__s&&hs(a.__H,n)&&(a.__=e,a.u=n,$e.__H.__h.push(a))}function xe(e){return Gt=5,yt(function(){return{current:e}},[])}function yt(e,n){var a=Sn(At++,7);return hs(a.__H,n)&&(a.__=e(),a.__H=n,a.__h=e),a.__}function ua(e,n){return Gt=8,yt(function(){return e},n)}function ys(e){var n=$e.context[e.__c],a=Sn(At++,9);return a.c=e,n?(a.__==null&&(a.__=!0,n.sub($e)),n.props.value):e.__}function yo(){for(var e;e=fs.shift();){var n=e.__H;if(e.__P&&n)try{n.__h.some(Tn),n.__h.some(da),n.__h=[]}catch(a){n.__h=[],ge.__e(a,e.__v)}}}ge.__b=function(e){$e=null,us&&us(e)},ge.__=function(e,n){e&&n.__k&&n.__k.__m&&(e.__m=n.__k.__m),bs&&bs(e,n)},ge.__r=function(e){$s&&$s(e),At=0;var n=($e=e.__c).__H;n&&(ca===$e?(n.__h=[],$e.__h=[],n.__.some(function(a){a.__N&&(a.__=a.__N),a.u=a.__N=void 0})):(n.__h.some(Tn),n.__h.some(da),n.__h=[],At=0)),ca=$e},ge.diffed=function(e){ps&&ps(e);var n=e.__c;n&&n.__H&&(n.__H.__h.length&&(fs.push(n)!==1&&ds===ge.requestAnimationFrame||((ds=ge.requestAnimationFrame)||ho)(yo)),n.__H.__.some(function(a){a.u&&(a.__H=a.u,a.u=void 0)})),ca=$e=null},ge.__c=function(e,n){n.some(function(a){try{a.__h.some(Tn),a.__h=a.__h.filter(function(s){return!s.__||da(s)})}catch(s){n.some(function(i){i.__h&&(i.__h=[])}),n=[],ge.__e(s,a.__v)}}),ms&&ms(e,n)},ge.unmount=function(e){vs&&vs(e);var n,a=e.__c;a&&a.__H&&(a.__H.__.some(function(s){try{Tn(s)}catch(i){n=i}}),a.__H=void 0,n&&ge.__e(n,a.__v))};var gs=typeof requestAnimationFrame=="function";function ho(e){var n,a=function(){clearTimeout(s),gs&&cancelAnimationFrame(n),setTimeout(e)},s=setTimeout(a,35);gs&&(n=requestAnimationFrame(a))}function Tn(e){var n=$e,a=e.__c;typeof a=="function"&&(e.__c=void 0,a()),$e=n}function da(e){var n=$e;e.__c=e.__(),$e=n}function hs(e,n){return!e||e.length!==n.length||n.some(function(a,s){return a!==e[s]})}function xs(e,n){return typeof n=="function"?n(e):n}var ws=function(e,n,a,s){var i;n[0]=0;for(var o=1;o<n.length;o++){var c=n[o++],d=n[o]?(n[0]|=c?1:2,a[n[o++]]):n[++o];c===3?s[0]=d:c===4?s[1]=Object.assign(s[1]||{},d):c===5?(s[1]=s[1]||{})[n[++o]]=d:c===6?s[1][n[++o]]+=d+"":c?(i=e.apply(d,ws(e,d,a,["",null])),s.push(i),d[0]?n[0]|=2:(n[o-2]=0,n[o]=i)):s.push(d)}return s},ks=new Map;function Tt(e){var n=ks.get(this);return n||(n=new Map,ks.set(this,n)),(n=ws(this,n.get(e)||(n.set(e,n=function(a){for(var s,i,o=1,c="",d="",$=[0],l=function(u){o===1&&(u||(c=c.replace(/^\s*\n\s*|\s*\n\s*$/g,"")))?$.push(0,u,c):o===3&&(u||c)?($.push(3,u,c),o=2):o===2&&c==="..."&&u?$.push(4,u,0):o===2&&c&&!u?$.push(5,0,!0,c):o>=5&&((c||!u&&o===5)&&($.push(o,0,c,i),o=6),u&&($.push(o,u,0,i),o=6)),c=""},r=0;r<a.length;r++){r&&(o===1&&l(),l(r));for(var m=0;m<a[r].length;m++)s=a[r][m],o===1?s==="<"?(l(),$=[$],o=3):c+=s:o===4?c==="--"&&s===">"?(o=1,c=""):c=s+c[0]:d?s===d?d="":c+=s:s==='"'||s==="'"?d=s:s===">"?(l(),o=1):o&&(s==="="?(o=5,i=c,c=""):s==="/"&&(o<5||a[r][m+1]===">")?(l(),o===3&&($=$[0]),o=$,($=$[0]).push(2,0,o),o=0):s===" "||s==="	"||s===`
`||s==="\r"?(l(),o=2):c+=s),o===3&&c==="!--"&&(o=4,$=$[0])}return l(),$}(e)),n),arguments,[])).length>1?n:n[0]}var _s=typeof location<"u"&&String(location.hostname||"").startsWith("cfx-nui-")?location.hostname.slice(8):null,Ze=typeof window<"u"&&(typeof window.GetParentResourceName=="function"||!!_s),Cs=_s||(Ze?window.GetParentResourceName():"orion_irs"),$a="orion.token",St={get token(){try{return sessionStorage.getItem($a)||""}catch{return""}},set token(e){try{e?sessionStorage.setItem($a,e):sessionStorage.removeItem($a)}catch{}}},As=Ze?"":location.pathname.replace(/\/[^/]*$/,"").replace(/\/$/,""),He=class extends Error{constructor(n,a){super(n),this.code=a}},Mn=new Set,Ts=e=>(Mn.add(e),()=>Mn.delete(e));async function C(e,n={}){let a;try{if(Ze)a=await(await fetch(`https://${Cs}/rpc`,{method:"POST",headers:{"Content-Type":"application/json; charset=UTF-8"},body:JSON.stringify({method:e,params:n})})).json();else{let s=await fetch(`${As}/api/orion/rpc`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${St.token}`},body:JSON.stringify({method:e,params:n})});if(s.status===401)throw St.token="",Mn.forEach(i=>i()),new He("Session expirée, reconnectez-vous.","auth");a=await s.json()}}catch(s){throw s instanceof He?s:new He(Ze?"Pas de réponse du serveur.":"Serveur injoignable.","network")}if(!a)throw new He("Pas de réponse du serveur.","network");if(a.error)throw new He(a.error,a.code);return a.data}async function Kt(e,n={}){if(!Ze)return null;try{return await(await fetch(`https://${Cs}/${e}`,{method:"POST",headers:{"Content-Type":"application/json; charset=UTF-8"},body:JSON.stringify(n)})).json()}catch{return null}}async function Ss(e,n){let a=await fetch(`${As}/api/orion/auth/login`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({handle:e,password:n})}),s=await a.json().catch(()=>({}));if(!a.ok||!s.token)throw new He(s.error||"Identifiants incorrects.","auth");return St.token=s.token,s}function Ms(){St.token="",Mn.forEach(e=>e())}var pa=Tt.bind(gt),ma={x:"M6 6l12 12M18 6 6 18",check:"m5 12 5 5 9-10",plus:"M12 5v14M5 12h14",minus:"M5 12h14",search:"M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM20 20l-4-4",inbox:"M4 13l2-8h12l2 8M4 13v6h16v-6M4 13h5l1 2h4l1-2h5",folder:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",file:"M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6",doc:"M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5",pen:"M4 20h4L19 9l-4-4L4 16zM13 7l4 4",user:"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6",users:"M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.5a3 3 0 0 1 0 6M18 14.5c2 .6 3.5 2.3 3.5 5",building:"M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5M9 10h.01M15 10h.01M9 13h.01M15 13h.01",bank:"M3 10h18L12 4zM5 10v8M9 10v8M15 10v8M19 10v8M3 20h18",chart:"M4 20V10M10 20V4M16 20v-7M22 20H2",trend:"M3 17l6-6 4 4 8-8M15 7h6v6",shield:"M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",seal:"M12 2l2.4 2.1 3.2-.4.9 3.1 2.8 1.6-1.2 3 1.2 3-2.8 1.6-.9 3.1-3.2-.4L12 22l-2.4-2.1-3.2.4-.9-3.1-2.8-1.6 1.2-3-1.2-3 2.8-1.6.9-3.1 3.2.4z",scale:"M12 3v18M5 21h14M4 8h16M7 8l-3 7h6zM17 8l-3 7h6z",coins:"M9 8c3.9 0 7-1.3 7-3s-3.1-3-7-3-7 1.3-7 3 3.1 3 7 3zM2 5v4c0 1.7 3.1 3 7 3M2 9v4c0 1.7 3.1 3 7 3M2 13v4c0 1.7 3.1 3 7 3M15 12c3.9 0 7-1.3 7-3M22 9v10c0 1.7-3.1 3-7 3s-7-1.3-7-3v-6",receipt:"M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3",calendar:"M4 6h16v15H4zM4 10h16M8 3v5M16 3v5",clock:"M12 7v5l3 2M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z",bell:"M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0",mail:"M3 6h18v12H3zM3 7l9 7 9-7",chat:"M4 4h16v12H7l-3 3z",note:"M5 3h10l4 4v14H5zM15 3v4h4M8 12h8M8 16h6",pin:"M12 21s-7-6.2-7-12a7 7 0 1 1 14 0c0 5.8-7 12-7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",lock:"M6 11h12v10H6zM8 11V7a4 4 0 1 1 8 0v4",unlock:"M6 11h12v10H6zM8 11V7a4 4 0 0 1 7.5-2",eye:"M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",eyeOff:"M3 3l18 18M10.6 10.6a3 3 0 0 0 4.2 4.2M9.9 5.2A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7c1.6 0 3-.4 4.3-1",monitor:"M3 4h18v12H3zM8 20h8M12 16v4",tablet:"M6 2h12a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2",settings:"M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",power:"M12 3v9M6.3 6.3a8 8 0 1 0 11.4 0",logout:"M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11",home:"M3 11 12 4l9 7v9H3zM9 20v-6h6v6",grid:"M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",menu:"M4 6h16M4 12h16M4 18h16",back:"M15 6l-6 6 6 6",next:"M9 6l6 6-6 6",down:"M6 9l6 6 6-6",up:"M6 15l6-6 6 6",max:"M5 5h14v14H5z",min:"M5 18h14",restore:"M8 8h11v11H8zM5 16V5h11",alert:"M12 3 2 21h20zM12 10v4M12 17h.01",info:"M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 11v5M12 8h.01",flag:"M5 21V4M5 4h11l-2 4 2 4H5",link:"M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1",download:"M12 3v12M7 10l5 5 5-5M4 21h16",upload:"M12 21V9M7 14l5-5 5 5M4 3h16",print:"M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z",trash:"M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14",refresh:"M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7",send:"M4 12 20 4l-6 16-3-7z",star:"M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",target:"M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zM12 12h.01",magnifier:"M10 4a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM21 21l-6.5-6.5M8 10h4M10 8v4",briefcase:"M3 8h18v12H3zM8 8V5h8v3M3 13h18",wifi:"M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01",wifiOff:"M3 3l18 18M8.5 16a5 5 0 0 1 7 0M5 12.5a10 10 0 0 1 5-2.7M2 9a15 15 0 0 1 5.5-3.3M14 9.6a10 10 0 0 1 5 2.9M17.5 6.2A15 15 0 0 1 22 9M12 19.5h.01",network:"M12 3v6M5 21v-4h14v4M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 15v2",cast:"M3 8V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6M3 12a8 8 0 0 1 8 8M3 16a4 4 0 0 1 4 4M3 20h.01",megaphone:"M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1zM17 9a4 4 0 0 1 0 6",hand:"M8 13V5a1.5 1.5 0 0 1 3 0v6M11 10V4a1.5 1.5 0 0 1 3 0v6M14 10V5.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7 6 6 0 0 1-5-3l-2.6-4.4a1.5 1.5 0 0 1 2.6-1.5L8 15",gavel:"M14 4l6 6M4 20l8-8M11 7l6 6M9 9l6-6 6 6-6 6zM3 21h8",tasks:"M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"};function X({name:e,size:n=18,stroke:a=1.8,style:s,title:i}){let o=ma[e]||ma.info;return pa`<svg viewBox="0 0 24 24" width=${n} height=${n} fill="none" stroke="currentColor" stroke-width=${a}
    stroke-linecap="round" stroke-linejoin="round" style=${s} aria-hidden=${i?void 0:"true"}>${i?pa`<title>${i}</title>`:null}<path d=${o} /></svg>`}var ec=Object.keys(ma);function _e({size:e=34,text:n="GOVERNMENT OF SAN ANDREAS"}){let a="sealpath"+e;return pa`<svg class="seal" viewBox="0 0 100 100" width=${e} height=${e} aria-hidden="true">
    <circle cx="50" cy="50" r="48" fill="#0B1628" stroke="#D4AF37" stroke-width="2.5" />
    <circle cx="50" cy="50" r="38" fill="none" stroke="#D4AF37" stroke-width="1" />
    <defs><path id=${a} d="M50,50 m-42,0 a42,42 0 1,1 84,0 a42,42 0 1,1 -84,0" /></defs>
    <text font-size="7.2" fill="#D4AF37" font-family="Georgia,serif" letter-spacing="1.6"><textPath href=${"#"+a}>${n} • DEPT. OF FINANCE •</textPath></text>
    <path d="M50 24 l5 10 11 1.6-8 7.8 1.9 11L50 49.2 40.1 54.4 42 43.4l-8-7.8L45 34z" fill="#D4AF37" />
    <path d="M30 62h40M33 67h34M36 72h28" stroke="#D4AF37" stroke-width="2.2" stroke-linecap="round" />
  </svg>`}var me=Tt.bind(gt),Mt=["var(--c1)","var(--c2)","var(--c3)","var(--c4)","var(--c5)","var(--c6)"],va=new Intl.NumberFormat("fr-FR",{maximumFractionDigits:1}),zn=e=>{let n=Math.abs(e);return n>=1e6?va.format(e/1e6)+" M":n>=1e3?va.format(e/1e3)+" k":va.format(e)};function xo(e,n,a=4){e===n&&(n=e+1);let s=n-e,i=s/a,o=10**Math.floor(Math.log10(i)),c=[1,2,2.5,5,10].map(r=>r*o).find(r=>s/r<=a)||10*o,d=Math.floor(e/c)*c,$=Math.ceil(n/c)*c,l=[];for(let r=d;r<=$+c/2;r+=c)l.push(+r.toFixed(10));return l}function fe({labels:e=[],series:n=[],height:a=220,format:s=zn,zero:i=!0}){let[o,c]=h(null),d=640,$=a,l=52,r=12,m=12,u=26,v=n.flatMap(S=>S.values).filter(Number.isFinite);if(!v.length||e.length<1)return me`<div class="empty">Pas encore de données.</div>`;let f=xo(i?Math.min(0,...v):Math.min(...v),Math.max(...v)),y=f[0],w=f[f.length-1],A=S=>l+(e.length===1?(d-l-r)/2:S/(e.length-1)*(d-l-r)),z=S=>m+(1-(S-y)/(w-y||1))*($-m-u),q=Math.ceil(e.length/8);return me`<div style="position:relative">
    <svg viewBox=${`0 0 ${d} ${$}`} width="100%" style="display:block" onMouseLeave=${()=>c(null)}>
      ${f.map(S=>me`<g><line x1=${l} x2=${d-r} y1=${z(S)} y2=${z(S)} stroke="var(--line)" /><text x=${l-6} y=${z(S)+4} text-anchor="end" font-size="10.5" fill="var(--faint)">${zn(S)}</text></g>`)}
      ${e.map((S,B)=>B%q===0?me`<text x=${A(B)} y=${$-7} text-anchor="middle" font-size="10.5" fill="var(--faint)">${S}</text>`:null)}
      ${n.map((S,B)=>{let Q=S.values.map((Y,ve)=>Number.isFinite(Y)?`${A(ve)},${z(Y)}`:null).filter(Boolean).join(" ");return me`<polyline points=${Q} fill="none" stroke=${S.color||Mt[B%6]} stroke-width="2" stroke-dasharray=${S.dashed?"5 4":""} stroke-linejoin="round" />`})}
      ${o!==null?me`<line x1=${A(o)} x2=${A(o)} y1=${m} y2=${$-u} stroke="var(--line-strong)" />`:null}
      ${o!==null?n.map((S,B)=>Number.isFinite(S.values[o])?me`<circle cx=${A(o)} cy=${z(S.values[o])} r="3.5" fill=${S.color||Mt[B%6]} />`:null):null}
      ${e.map((S,B)=>me`<rect x=${A(B)-(d-l-r)/Math.max(1,e.length-1)/2} y=${m} width=${(d-l-r)/Math.max(1,e.length-1)} height=${$-m-u} fill="transparent" onMouseEnter=${()=>c(B)} />`)}
    </svg>
    ${n.length>1?me`<div class="row wrap" style="gap:14px;font-size:12px;margin-top:4px">${n.map((S,B)=>me`<span class="row" style="gap:6px"><i style=${`width:12px;height:3px;background:${S.color||Mt[B%6]};display:inline-block`}></i>${S.label}</span>`)}</div>`:null}
    ${o!==null?me`<div class="card" style=${"position:absolute;top:0;right:0;padding:6px 10px;font-size:12px;pointer-events:none"}>
      <div class="faint">${e[o]}</div>${n.map(S=>me`<div>${S.label} : <b class="num">${Number.isFinite(S.values[o])?s(S.values[o]):"—"}</b></div>`)}</div>`:null}
  </div>`}function et({items:e=[],format:n=zn,max:a}){if(!e.length)return me`<div class="empty">Pas encore de données.</div>`;let s=a||Math.max(...e.map(i=>Math.abs(i.value)||0))||1;return me`<div class="col" style="gap:7px">${e.map((i,o)=>me`<div>
    <div class="row between" style="font-size:12.5px"><span class="ellipsis">${i.label}</span><span class="num">${n(i.value)}${i.note?me` <span class="faint">${i.note}</span>`:null}</span></div>
    <div style="height:7px;background:var(--bg-2);border-radius:4px;overflow:hidden"><div style=${`height:100%;width:${Math.max(1,Math.abs(i.value)/s*100)}%;background:${i.color||(i.value<0?"var(--bad)":Mt[o%6])}`}></div></div>
  </div>`)}</div>`}function Jt({items:e=[],size:n=150,format:a=zn}){let s=e.reduce((c,d)=>c+Math.max(0,d.value||0),0);if(!s)return me`<div class="empty">Pas encore de données.</div>`;let i=0,o=15.915;return me`<div class="row" style="gap:16px;align-items:center">
    <svg viewBox="0 0 42 42" width=${n} height=${n}>${e.map((c,d)=>{let $=Math.max(0,c.value)/s*100,l=25-i;return i+=$,me`<circle cx="21" cy="21" r=${o} fill="none" stroke=${Mt[d%6]} stroke-width="6" stroke-dasharray=${`${$} ${100-$}`} stroke-dashoffset=${l}><title>${c.label} : ${a(c.value)}</title></circle>`})}</svg>
    <div class="col" style="gap:4px;font-size:12.5px">${e.map((c,d)=>me`<span class="row" style="gap:7px"><i style=${`width:10px;height:10px;border-radius:2px;background:${Mt[d%6]};display:inline-block`}></i>${c.label} <b class="num">${Math.round(c.value/s*100)} %</b></span>`)}</div>
  </div>`}function Wt({value:e=0,label:n="",invert:a=!1,size:s=120}){let i=Math.max(0,Math.min(100,Number(e)||0)),o=a?100-i:i,c=o>=75?"var(--ok)":o>=50?"var(--warn)":"var(--bad)",d=i/100*Math.PI,$=40,l=50-$*Math.cos(d),r=50-$*Math.sin(d);return me`<svg viewBox="0 0 100 60" width=${s} height=${s*.6}>
    <path d="M10 50 A40 40 0 0 1 90 50" fill="none" stroke="var(--bg-2)" stroke-width="9" stroke-linecap="round" />
    <path d=${`M10 50 A40 40 0 0 1 ${l.toFixed(2)} ${r.toFixed(2)}`} fill="none" stroke=${c} stroke-width="9" stroke-linecap="round" />
    <text x="50" y="47" text-anchor="middle" font-size="17" font-weight="700" fill="var(--text)">${Math.round(i)}</text>
    ${n?me`<text x="50" y="58" text-anchor="middle" font-size="7.5" fill="var(--faint)">${n}</text>`:null}
  </svg>`}var t=Tt.bind(gt);var ko=new Intl.NumberFormat("fr-FR"),k=e=>e==null||Number.isNaN(Number(e))?"—":`${ko.format(Math.round(Number(e)))} $`,Ee=(e,n=0)=>e==null||Number.isNaN(Number(e))?"—":new Intl.NumberFormat("fr-FR",{maximumFractionDigits:n,minimumFractionDigits:n}).format(Number(e)),ke=(e,n=1)=>e==null||!Number.isFinite(Number(e))?"—":`${Ee(Number(e)*100,n)} %`,H=e=>e?new Date(typeof e=="string"&&/^\d{4}-\d{2}-\d{2}$/.test(e)?e+"T12:00:00":Number(e)||e).toLocaleDateString("fr-FR"):"—",N=e=>e?new Date(Number(e)||e).toLocaleString("fr-FR",{dateStyle:"short",timeStyle:"short"}):"—";function pe(e){if(!e)return"—";let n=Math.round((Date.now()-Number(e))/1e3);return n<60?"à l'instant":n<3600?`il y a ${Math.floor(n/60)} min`:n<86400?`il y a ${Math.floor(n/3600)} h`:n<7*86400?`il y a ${Math.floor(n/86400)} j`:H(e)}var ie=(...e)=>e.filter(Boolean).join(" "),Le=cs(null),oe=()=>ys(Le);function le(e,n){return e?!n||n==="any"||n==="citizen"?!0:Array.isArray(n)?n.some(a=>le(e,a)):n==="boss"?!!e.boss:n==="gov"?!!e.service||e.governor:n==="mcca"?e.mcca||e.governor:n.startsWith("mcca.")?e.governor||e.mcca&&!!(e.perms||{})[n.slice(5)]:n.startsWith("service.")?e.governor||!!e.service&&!!(e.service.perms||{})[n.slice(8)]:n==="staff"?e.mcca||e.judge||e.governor:!!e[n]:!1}function T(e,n={},a=[]){let[s,i]=h({data:null,error:null,loading:!!e}),o=xe(0),c=ua(async()=>{if(!e){i({data:null,error:null,loading:!1});return}let d=++o.current;i($=>({...$,loading:!0,error:null}));try{let $=await C(e,n);d===o.current&&i({data:$,error:null,loading:!1})}catch($){d===o.current&&i({data:null,error:$.message||String($),loading:!1})}},[e,JSON.stringify(n)]);return V(()=>{c()},[c,...a]),{...s,reload:c,setData:d=>i($=>({...$,data:typeof d=="function"?d($.data):d}))}}function j(){let[e,n]=h(!1);return[ua(async(s,i)=>{n(!0);try{let o=await s();return i&&ye(i,"ok"),o}catch(o){ye(o.message||String(o),"bad");return}finally{n(!1)}},[]),e]}var Dn=null;function ye(e,n=""){Dn&&Dn({text:e,kind:n,id:Math.random()})}function zt(){let[e,n]=h([]);return V(()=>(Dn=a=>{n(s=>[...s.slice(-4),a]),setTimeout(()=>n(s=>s.filter(i=>i.id!==a.id)),4200)},()=>{Dn=null}),[]),t`<div class="toasts">${e.map(a=>t`<div key=${a.id} class=${ie("toast",a.kind)}>${a.text}</div>`)}</div>`}function p({kind:e="",size:n="",icon:a,children:s,busy:i,...o}){return t`<button type="button" class=${ie("btn",e,n)} disabled=${i||o.disabled} ...${o}>
    ${i?t`<span class="spinner" style="width:13px;height:13px"></span>`:a?t`<${X} name=${a} />`:null}${s}</button>`}function g({label:e,hint:n,error:a,children:s,style:i}){return t`<div class="field" style=${i}>${e?t`<label>${e}</label>`:null}${s}${a?t`<div class="err">${a}</div>`:n?t`<div class="hint">${n}</div>`:null}</div>`}var M=e=>t`<input class="input" ...${e} />`,K=e=>t`<textarea class="textarea" ...${e}></textarea>`;function R({options:e=[],placeholder:n,...a}){return t`<select class="select" ...${a}>
    ${n!==void 0?t`<option value="">${n}</option>`:null}
    ${e.map(s=>typeof s=="object"?t`<option value=${s.value}>${s.label}</option>`:t`<option value=${s}>${s}</option>`)}
  </select>`}var ne=({label:e,checked:n,onChange:a})=>t`<label class="check"><input type="checkbox" checked=${n} onChange=${s=>a(s.currentTarget.checked)} />${e}</label>`;function b({title:e,actions:n,children:a,class:s,flush:i,style:o}){return t`<section class=${ie("card",i&&"flush",s)} style=${o}>
    ${e||n?t`<div class="row between" style=${i?"padding:12px 14px 0":""}><h3 class="card-title" style="margin:0">${e}</h3>${n?t`<div class="row">${n}</div>`:null}</div>`:null}
    ${e||n?t`<div style="height:10px"></div>`:null}
    ${a}
  </section>`}function D({title:e,sub:n,actions:a,children:s}){return t`<div class="page">
    <div class="page-head"><div><h1>${e}</h1>${n?t`<div class="sub">${n}</div>`:null}</div>${a?t`<div class="row wrap">${a}</div>`:null}</div>
    ${s}
  </div>`}function L({label:e,value:n,delta:a,tone:s,hint:i}){return t`<div class="card stat"><div class="l">${e}</div><div class=${ie("v",s)}>${n}</div>${a?t`<div class=${ie("d",a.tone)}>${a.text}</div>`:null}${i?t`<div class="d faint">${i}</div>`:null}</div>`}var x=({tone:e="",children:n})=>t`<span class=${ie("badge",e)}>${n}</span>`;function P({columns:e,rows:n,onRow:a,selected:s,empty:i="Aucun élément.",rowKey:o="id",maxHeight:c}){return!n||!n.length?t`<${F} text=${i} />`:t`<div class="table-wrap" style=${c?`max-height:${c}px`:""}><table class="table">
    <thead><tr>${e.map(d=>t`<th class=${d.num?"num":""} style=${d.width?`width:${d.width}`:""}>${d.label}</th>`)}</tr></thead>
    <tbody>${n.map((d,$)=>t`<tr key=${d[o]??$} class=${ie(a&&"click",s&&d[o]===s&&"sel")} onClick=${a?()=>a(d):void 0}>
      ${e.map(l=>t`<td class=${l.num?"num":""}>${l.render?l.render(d):d[l.key]??"—"}</td>`)}
    </tr>`)}</tbody>
  </table></div>`}var F=({text:e="Rien à afficher.",icon:n="inbox"})=>t`<div class="empty"><${X} name=${n} />${e}</div>`,De=({text:e="Chargement…"})=>t`<div class="loading"><span class="spinner"></span>${e}</div>`,tt=({error:e,onRetry:n})=>t`<div class="alert bad row between"><span>${e}</span>${n?t`<${p} size="sm" onClick=${n}>Réessayer</${p}>`:null}</div>`;function _({state:e,children:n,empty:a}){return e.loading&&!e.data?t`<${De} />`:e.error?t`<${tt} error=${e.error} onRetry=${e.reload} />`:a&&(!e.data||Array.isArray(e.data)&&!e.data.length)?t`<${F} text=${a} />`:n(e.data)}function te({tabs:e,value:n,onChange:a}){return t`<div class="tabs">${e.map(s=>t`<button class=${s.id===n?"on":""} onClick=${()=>a(s.id)}>${s.label}${s.count?t` <span class="badge gold">${s.count}</span>`:null}</button>`)}</div>`}function I({title:e,onClose:n,children:a,footer:s,wide:i}){return V(()=>{let o=c=>{c.key==="Escape"&&n&&n()};return window.addEventListener("keydown",o),()=>window.removeEventListener("keydown",o)},[n]),t`<div class="modal-bg" onMouseDown=${o=>{o.target===o.currentTarget&&n&&n()}}>
    <div class=${ie("modal",i&&"wide")}>
      <div class="modal-head"><h2>${e}</h2>${n?t`<${p} kind="ghost" size="sm" icon="x" onClick=${n} />`:null}</div>
      <div class="modal-body">${a}</div>
      ${s?t`<div class="modal-foot">${s}</div>`:null}
    </div></div>`}var In=null;function U(e,n="",{danger:a=!1,okLabel:s="Confirmer",input:i=null}={}){return new Promise(o=>{In?In({title:e,text:n,danger:a,okLabel:s,input:i,resolve:o}):o(window.confirm(e))})}function Dt(){let[e,n]=h(null),[a,s]=h("");if(V(()=>(In=c=>{s(""),n(c)},()=>{In=null}),[]),!e)return null;let i=c=>{e.resolve(c),n(null)},o=!!e.input;return t`<${I} title=${e.title} onClose=${()=>i(o?null:!1)} footer=${t`
    <${p} onClick=${()=>i(o?null:!1)}>Annuler</${p}>
    <${p} kind=${e.danger?"danger":"primary"} disabled=${o&&e.input.required&&!a.trim()} onClick=${()=>i(o?a.trim():!0)}>${e.okLabel}</${p}>`}>
    ${e.text?t`<div>${e.text}</div>`:null}
    ${o?t`<${g} label=${e.input.label}><${K} value=${a} onInput=${c=>s(c.currentTarget.value)} placeholder=${e.input.placeholder||""} /></${g}>`:null}
  </${I}>`}var ae=({items:e})=>t`<dl class="kv">${e.filter(Boolean).map(([n,a])=>t`<dt>${n}</dt><dd>${a??"—"}</dd>`)}</dl>`;function se({value:e,onInput:n,placeholder:a="Rechercher…",style:s}){return t`<div style=${`position:relative;${s||""}`}><span style="position:absolute;left:9px;top:8px;opacity:.6"><${X} name="search" size=${16} /></span>
    <input class="input" style="padding-left:32px" value=${e} onInput=${i=>n(i.currentTarget.value)} placeholder=${a} /></div>`}function G({status:e,map:n}){let s=(n||wo)[e]||[e,""];return t`<${x} tone=${s[1]}>${s[0]}</${x}>`}var wo={draft:["Brouillon",""],submitted:["Déposé","info"],review:["En instruction","gold"],missing:["Pièces manquantes","warn"],accepted:["Accepté","ok"],refused:["Refusé","bad"],closed:["Clos",""],pending:["En attente","warn"],paid:["Payé","ok"],active:["Actif","ok"],expired:["Expiré",""],revoked:["Révoqué","bad"],open:["Ouvert","info"],done:["Terminé","ok"],failed:["Échec","bad"],signed:["Signé","ok"],validated:["Validé","ok"],cancelled:["Annulé",""]};function ue({href:e,children:n}){return e?t`<a href=${e} onClick=${s=>{s.preventDefault(),typeof window.invokeNative=="function"?window.invokeNative("openUrl",e):window.open(e,"_blank","noopener")}} rel="noopener noreferrer">${n||e.replace(/^https:\/\//,"").slice(0,48)}</a>`:"—"}var Rn=new Map;function J(e){if(Rn.has(e.id))throw new Error(`app déjà enregistrée : ${e.id}`);Rn.set(e.id,{devices:["pc","tablet","web"],group:"system",order:50,need:"any",...e})}var we=e=>Rn.get(e),nt={citizen:"Mon espace citoyen",business:"Espace entreprise",service:"Mon service",mcca:"M.C.C.A — Pôle finance",justice:"Justice",gov:"Gouvernement",system:"Système"};function Ne(e){return e?[...Rn.values()].filter(n=>n.devices.includes(e.device)&&le(e.role,n.need)).sort((n,a)=>n.order-a.order||n.title.localeCompare(a.title)):[]}var zs="Le mot de passe du site se change en jeu (tablette ou poste) : votre personnage y est authentifié par le serveur.";function _o(){let e=oe(),[n,a]=h(""),[s,i]=h(""),[o,c]=j(),d=e.device!=="web",$=async()=>{if(n!==s)return o(async()=>{throw new Error("Les deux mots de passe ne correspondent pas.")});let r=await o(()=>C("account.setWebPassword",{password:n}),"Accès au site activé.");return r&&(a(""),i(""),e.refresh&&e.refresh()),r},l=e.role;return t`<${D} title="Mon compte" sub="Compte lié à votre personnage, créé automatiquement.">
    <div class="grid c2">
      <${b} title="Identité">
        <${ae} items=${[["Nom",l.name],["Identifiant du site",t`<code class="mono gold">${e.account.handle}</code>`],["Métier",l.job||"—"],["Grade",l.gradeLabel||"—"],["Habilitations",t`<span class="row wrap" style="gap:5px">${[t`<${x}>Citoyen</${x}>`,l.boss&&t`<${x} tone="info">Direction · ${l.boss.label}</${x}>`,l.service&&t`<${x} tone="gold">${l.service.label}</${x}>`,l.governor&&t`<${x} tone="gold">Gouverneur</${x}>`,l.judge&&t`<${x} tone="info">Magistrat</${x}>`].filter(Boolean)}</span>`]]} />
      </${b}>
      <${b} title="Accès au site web">
        <div class="col">
          <div class=${e.account.webAccess?"alert ok":"alert info"}>${e.account.webAccess?"Accès au site actif.":"L'accès au site n'est pas encore activé."}
            ${" "}Connectez-vous avec l'identifiant <b class="mono">${e.account.handle}</b>.</div>
          ${d?t`
            <${g} label="Nouveau mot de passe" hint="8 caractères minimum. Il remplace l'ancien et déconnecte les autres sessions."><${M} type="password" value=${n} onInput=${r=>a(r.currentTarget.value)} /></${g}>
            <${g} label="Confirmer"><${M} type="password" value=${s} onInput=${r=>i(r.currentTarget.value)} /></${g}>
            <div class="row end">
              ${e.account.webAccess?t`<${p} kind="danger" busy=${c} onClick=${()=>o(()=>C("account.revokeWeb"),"Accès au site révoqué.").then(()=>e.refresh&&e.refresh())}>Révoquer l'accès</${p}>`:null}
              <${p} kind="primary" busy=${c} disabled=${n.length<8} onClick=${$}>${e.account.webAccess?"Changer le mot de passe":"Activer l'accès"}</${p}>
            </div>`:t`<div class="muted">${zs}</div>`}
        </div>
      </${b}>
    </div>
  </${D}>`}function Co(){let[e,n]=h(""),a=T("audit.list",{q:e},[e]);return t`<${D} title="Journal d'audit" sub="Toutes les actions sensibles, horodatées." actions=${t`<${se} value=${e} onInput=${n} />`}>
    <${b} flush><${_} state=${a}>${s=>t`<${P} maxHeight=${640} rows=${s} columns=${[{key:"created_at",label:"Date",render:i=>N(i.created_at),width:"130px"},{key:"actor_name",label:"Agent",render:i=>t`<div>${i.actor_name}</div><div class="faint" style="font-size:11.5px">${i.actor_grade} · ${i.device}</div>`},{key:"action",label:"Action",render:i=>t`<code class="mono">${i.action}</code>`},{key:"target",label:"Cible"},{key:"details",label:"Détails",render:i=>t`<span class="muted" style="font-size:12.5px">${i.details}</span>`}]} />`}</${_}></${b}>
  </${D}>`}J({id:"base.account",title:"Mon compte",icon:"user",group:"system",need:"any",order:900,component:_o,size:[760,520]});J({id:"base.audit",title:"Journal d'audit",icon:"clock",group:"system",need:"mcca.logs",devices:["pc","web"],order:910,component:Co});var Pe=["","lundi","mardi","mercredi","jeudi","vendredi","samedi","dimanche"];var Te=(e,n=0)=>Number.isFinite(Number(e))&&e!==null&&e!==""?Number(e):n;function Ao(e,n){e=Math.max(0,Math.floor(Te(e)));let a=0,s=0;for(let i of n||[]){let o=i&&i.upto!==null&&i.upto!==void 0&&i.upto!==""?Number(i.upto):null,c=o===null?e:Math.min(e,o);if(c>s&&(a+=(c-s)*Te(i&&i.rate)/100),o===null||e<=o)break;s=o}return Math.floor(a+.5)}function It(e,n={},{donationCap:a=.6,linked:s=!1}={}){let i=Math.floor(Te(e.revenue)),o=Math.floor(Te(e.charges)),c=Math.floor(Te(e.nondeductible)),d=Math.floor(Te(e.donation)),$=o-c,l=i-$,r=Math.floor(Math.max(0,l)*Te(a,.6)),m=s?0:Math.max(0,Math.min(d,r)),u=Math.max(0,l-m),v=n.mode==="progressive"?"progressive":"flat",f,y;return v==="progressive"?(f=Ao(u,n.brackets),y=u>0?f/u:0):(y=Te(n.rate,.5),f=Math.floor(u*y+.5)),{deductible:$,before:l,cap:r,kept:m,excess:d-m,taxable:u,tax:f,mode:v,rate:Math.round(y*1e6)/1e6,linked:!!s}}function Is(e){if(!e)return 0;let n=e.base_paid?0:Math.max(0,Te(e.tax)+Te(e.surcharge)-Te(e.plan_paid));return Math.max(0,n+Te(e.redress_due))}function Ds(e,n){if(e)return Array.isArray(e)?e[n-1]:e[n]??e[String(n)]}function Rs({evaded:e,level:n,levels:a,grace:s=!1,recidive:i=!1}){let o=Te(Ds(a,n));s&&n<=2&&(o=Te(Ds(a,1)));let c=Math.floor(Math.max(0,e)*o+.5)*(i?2:1);return{rate:o,penalty:c}}function Es(e){let n=0;return(e||[]).map(a=>{let s=a.upto===null||a.upto===void 0||a.upto===""?null:Number(a.upto),i={from:n,to:s,rate:Te(a.rate)};return s!==null&&(n=s),i})}function Ce(e){let n=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(e||""));return n?`semaine du ${n[3]}/${n[2]}/${n[1]}`:String(e||"—")}var js={declared:["À payer","warn"],paying:["Paiement en cours","info"],paid:["Payé","ok"],reset:["Remis à zéro",""],missing:["Non déclaré","bad"]};function Ls(e){return e?e.missing&&e.status!=="reset"?e.status==="paid"?"missing_paid":"missing":e.status:"none"}function Ie({kind:e,refId:n,label:a="Projeter",size:s="sm"}){let i=oe(),[o,c]=j();return!i||i.device!=="pc"||!e||!n?null:t`<${p} size=${s} icon="cast" busy=${c} title="Afficher sur l'écran visiteur"
    onClick=${()=>o(()=>C("devices.mirror.project",{kind:e,refId:String(n)}),"Affiché sur l'écran visiteur.")}>${a}</${p}>`}var ze=(e,n=2)=>`${(Math.round((Number(e)||0)*100*10**n)/10**n).toLocaleString("fr-FR")} %`,En=e=>/^\d+$/.test(String(e??"").trim()),ht=e=>e?`${e.slice(8,10)}/${e.slice(5,7)}`:"—";function xt({d:e}){if(!e)return t`<${x} tone="bad">Non déclaré</${x}>`;let n=Ls(e);if(n==="missing")return t`<${x} tone="bad">Non déclaré${Number(e.surcharge)?` · ${k(e.surcharge)}`:""}</${x}>`;if(n==="missing_paid")return t`<${x} tone="warn">Amende payée, à déclarer</${x}>`;let[a,s]=js[e.status]||[e.status,""];return t`<span class="row" style="gap:5px">
    <${x} tone=${s}>${e.status==="declared"&&e.base_paid?"Redressement à payer":a}</${x}>
    ${e.procedure_flag?t`<${x} tone="bad">Procédure</${x}>`:null}
    ${e.late?t`<${x} tone="warn">Tardive</${x}>`:null}
  </span>`}function at({s:e,compact:n}){return e?e.mode!=="progressive"?t`<div class="row between"><span>Taux unique sur le bénéfice imposable</span><b class="num gold">${ze(e.rate)}</b></div>`:t`<div class="col" style="gap:6px">
    <${P} rows=${Es(e.brackets).map((a,s)=>({id:s,...a}))} columns=${[{key:"from",label:"Tranche de bénéfice",render:a=>a.to===null?`Au-delà de ${k(a.from)}`:`${k(a.from)} à ${k(a.to)}`},{key:"rate",label:"Taux",num:!0,render:a=>`${a.rate} %`}]} />
    ${n?null:t`<div class="faint" style="font-size:12px">Barème progressif : chaque tranche de bénéfice imposable est taxée à son propre taux.</div>`}
  </div>`:null}function st({s:e}){if(!e)return null;let n=e.lateFee,a=e.missingFine;return t`<${ae} items=${[["Jour de déclaration",t`Chaque <b>${Pe[e.day]}</b>, pour la semaine écoulée`],n?["Retard de paiement",`+${n.firstRate} % le lendemain, puis +${n.dailyRate} % par jour (plafond ${n.maxRate} %)`]:["Retard de paiement","Aucune majoration"],a&&a.enabled!==!1?["Défaut de déclaration",`${k(a.perDay)} par jour de retard${a.maxDays?` (${a.maxDays} jours max.)`:""}, procédure après ${a.procedureAfter} jours`]:["Défaut de déclaration","Pas d'amende"],["Dons aux associations",`Déductibles dans la limite de ${ze(e.donationCap??.6,0)} du bénéfice avant don ; jamais si l'association est dirigée par la direction de l'entreprise`]]} />`}function jn({value:e,onChange:n,associations:a=[],terms:s,donationCap:i,disabled:o}){let c=l=>r=>n({...e,[l]:r.currentTarget.value}),d=En(e.nondeductible)&&En(e.charges)&&Number(e.nondeductible)>Number(e.charges)?"Ne peut pas dépasser le total des charges.":null,$=l=>e[l]!==""&&e[l]!==void 0&&!En(e[l])?"Nombre entier positif uniquement.":null;return t`<div class="col" style="gap:10px">
    <div class="grid c3">
      <${g} label="Chiffre d'affaires ($)" error=${$("revenue")}><${M} inputmode="numeric" value=${e.revenue} onInput=${c("revenue")} placeholder="0" disabled=${o} /></${g}>
      <${g} label="Total des charges ($)" error=${$("charges")}><${M} inputmode="numeric" value=${e.charges} onInput=${c("charges")} placeholder="0" disabled=${o} /></${g}>
      <${g} label="Dont non déductibles ($)" error=${$("nondeductible")||d}><${M} inputmode="numeric" value=${e.nondeductible} onInput=${c("nondeductible")} placeholder="0" disabled=${o} /></${g}>
    </div>
    <div class="grid c2">
      <${g} label="Don à une association (facultatif)">
        <${R} value=${e.assoc||""} onChange=${c("assoc")} disabled=${o||!a.length} placeholder=${a.length?"Aucun don":"Aucune association disponible"}
          options=${a.map(l=>({value:l.id,label:`${l.name}${l.active===!1?" (inactive)":""}${l.linked?" — don non déductible":""}`}))} />
      </${g}>
      <${g} label="Montant du don ($)" error=${$("donation")} hint=${`Déductible jusqu'à ${ze(i??.6,0)} du bénéfice avant don.`}>
        <${M} inputmode="numeric" value=${e.donation} onInput=${c("donation")} placeholder="0" disabled=${o||!e.assoc} />
      </${g}>
    </div>
  </div>`}function Ln(e,n=[]){let a={revenue:String(e.revenue??"").trim(),charges:String(e.charges??"").trim(),nondeductible:String(e.nondeductible??"").trim()||"0",donation:String(e.donation??"").trim()||"0"};if(!a.revenue||!a.charges)return{error:"Renseignez le chiffre d'affaires et le total des charges."};if(![a.revenue,a.charges,a.nondeductible,a.donation].every(En))return{error:"Montants invalides : nombres entiers positifs uniquement."};let s={revenue:Number(a.revenue),charges:Number(a.charges),nondeductible:Number(a.nondeductible),donation:Number(a.donation),assoc:e.assoc||null};if(s.nondeductible>s.charges)return{error:"Les charges non déductibles ne peuvent pas dépasser le total des charges."};if(s.donation>0&&!s.assoc)return{error:"Choisissez l'association bénéficiaire du don."};s.assoc||(s.donation=0);let i=n.find(o=>o.id===s.assoc);return{a:s,linked:!!(i&&i.linked),assocName:i?i.name:null}}function ba({a:e,r:n,assocName:a}){let s=[["Chiffre d'affaires",k(e.revenue)],["Charges déductibles",`− ${k(n.deductible)}`,`${k(e.charges)} de charges dont ${k(e.nondeductible)} non déductibles`],["Bénéfice avant don",k(n.before)],e.donation?["Don retenu",`− ${k(n.kept)}`,n.linked?`Don de ${k(e.donation)} à ${a||"l'association"} non déductible (association liée à la direction)`:n.excess>0?`Don de ${k(e.donation)} plafonné`:a||""]:null,["Bénéfice imposable",k(n.taxable)],["Impôt",k(n.tax),n.mode==="flat"?`Taux unique ${ze(n.rate)}`:`Barème progressif (taux effectif ${ze(n.rate)})`]].filter(Boolean);return t`<div class="col" style="gap:4px">${s.map(([i,o,c])=>t`<div class="row between" style="border-bottom:1px dashed var(--line);padding:4px 0">
    <span>${i}${c?t`<div class="faint" style="font-size:11.5px">${c}</div>`:null}</span><b class="num">${o}</b></div>`)}</div>`}function To({d:e,settlements:n=[]}){let a=e.missing,s={revenue:e.revenue,charges:e.charges,nondeductible:e.nondeductible,donation:e.donation},i={deductible:e.deductible,before:e.before_donation,kept:e.donation_kept,excess:e.donation-e.donation_kept,taxable:e.taxable,tax:e.tax,mode:e.mode,rate:e.rate,linked:e.assoc_linked},o=e.due??Is(e);return t`<div class="col" style="gap:10px">
    <div class="row between wrap"><div><b>${e.job_label}</b> · ${Ce(e.week)}</div><${xt} d=${e} /></div>
    ${a?t`<div class="alert bad">Aucune déclaration n'a été envoyée pour cette semaine : une amende de ${k(e.surcharge)} court par jour de retard.</div>`:t`<${ba} a=${s} r=${i} assocName=${e.assoc_name} />`}
    <div class="col" style="gap:4px">
      ${!a&&Number(e.surcharge)?t`<div class="row between"><span>Majoration de retard</span><b class="num warn">+ ${k(e.surcharge)}</b></div>`:null}
      ${Number(e.surcharge_waived)?t`<div class="row between"><span>Majoration retirée${e.waive_reason?t` <span class="faint">(${e.waive_reason})</span>`:null}</span><b class="num ok">− ${k(e.surcharge_waived)}</b></div>`:null}
      ${Number(e.redress_due)?t`<div class="row between"><span>Redressement fiscal à payer</span><b class="num bad">+ ${k(e.redress_due)}</b></div>`:null}
      ${Number(e.redress_paid)?t`<div class="row between"><span>Redressement / amende déjà réglés</span><b class="num">${k(e.redress_paid)}</b></div>`:null}
      ${Number(e.paid_total)?t`<div class="row between"><span>Total déjà versé</span><b class="num ok">${k(e.paid_total)}</b></div>`:null}
      <div class="row between" style="font-size:15px;border-top:1px solid var(--line-strong);padding-top:6px"><b>Reste à payer</b><b class="num gold">${k(e.status==="declared"?o:0)}</b></div>
    </div>
    ${e.pay_error&&e.status==="declared"?t`<div class="alert bad">Dernier paiement refusé : ${e.pay_error}</div>`:null}
    ${e.status==="paying"?t`<div class="alert info">Paiement de ${k(e.pay_amount)} en cours d'exécution en jeu.</div>`:null}
    <div class="faint" style="font-size:12px">
      ${a?"Défaut constaté automatiquement":`Déclarée par ${e.declared_name} le ${N(e.declared_at)}`}${e.paid_at&&e.status==="paid"?` · payée le ${N(e.paid_at)}`:""}
      ${e.sheet_url?t` · Comptabilité : <${ue} href=${e.sheet_url}>ouvrir</${ue}>`:null}
    </div>
    ${n.length?t`<div><div class="card-title">Redressements</div><${P} rows=${n} columns=${[{key:"created_at",label:"Date",render:c=>H(c.created_at)},{key:"evaded",label:"Éludé",num:!0,render:c=>k(c.evaded)},{key:"level",label:"Niveau",render:c=>`N${c.level}${c.doubled?" ×2":""}`},{key:"penalty",label:"Amende",num:!0,render:c=>k(c.penalty)},{key:"reason",label:"Motif",render:c=>t`<span class="muted" style="font-size:12px">${c.reason}</span>`}]} /></div>`:null}
  </div>`}function Qt({id:e,onClose:n,footer:a,onChanged:s}){let i=T("tax.declaration",{id:e},[e]);return t`<${I} title="Déclaration fiscale" wide onClose=${n} footer=${t`
      ${i.data?t`<${Ie} kind="tax_summary" refId=${e} />`:null}
      ${i.data&&a?a(i.data.declaration,()=>{i.reload(),s&&s()}):null}
      <${p} onClick=${n}>Fermer</${p}>`}>
    <${_} state=${i}>${o=>t`<${To} d=${o.declaration} settlements=${o.settlements} />`}</${_}>
  </${I}>`}var ga=({body:e})=>e?t`<div class="doc-body" style="line-height:1.55" dangerouslySetInnerHTML=${{__html:e}}></div>`:null;var Ns={revenue:"",charges:"",nondeductible:"",assoc:"",donation:""},So=/^https:\/\/docs\.google\.com\/spreadsheets\/d\/[\w-]+/;function Mo({d:e,target:n,lateW:a,onDone:s}){let[i,o]=h(Ns),[c,d]=h("form"),[$,l]=j();V(()=>{o(Ns),d("form")},[n]);let r=e.associations||[],m=Ln(i,r),u=m.a?It(m.a,e,{donationCap:e.donationCap,linked:m.linked}):null,v=It({revenue:Number(i.revenue)||0,charges:Number(i.charges)||0,nondeductible:Number(i.nondeductible)||0,donation:i.assoc&&Number(i.donation)||0},e,{donationCap:e.donationCap,linked:m.linked}),f=a&&!a.paid?a.fine:0,y=async()=>{await $(()=>C("tax.boss.declare",{week:n,...m.a}),"Déclaration envoyée.")&&s()};return t`<${b} title=${`Déclarer — ${Ce(n)}`} actions=${a?t`<${x} tone="bad">En retard</${x}>`:t`<${x} tone="ok">Ouvert aujourd'hui</${x}>`}>
    ${a?t`<div class="alert bad" style="margin-bottom:10px">Cette semaine n'a pas été déclarée à temps. ${a.paid?`L'amende de ${k(a.fine)} est déjà payée : il reste l'impôt à régler.`:`L'amende de ${k(a.fine)} est conservée (elle ne grimpe plus une fois la déclaration envoyée) et s'ajoute à l'impôt.`}</div>`:null}
    ${e.donationBan?t`<div class="alert bad" style="margin-bottom:10px">Dons bloqués jusqu'au ${H(e.donationBan)} (sanction fiscale).</div>`:null}
    ${c==="form"?t`
      <${jn} value=${i} onChange=${o} associations=${r} donationCap=${e.donationCap} />
      <div class="grid c2" style="margin-top:12px">
        <${L} label="Bénéfice imposable" value=${k(v.taxable)} />
        <${L} label=${f?"Impôt + amende":"Impôt à payer"} value=${k(v.tax+f)} tone="gold" hint=${e.mode==="flat"?`Taux unique ${ze(e.rate)}`:"Barème progressif"} />
      </div>
      ${m.linked?t`<div class="alert" style="margin-top:10px">L'association choisie est dirigée par la direction de votre entreprise : le don ne sera pas déductible.</div>`:null}
      <div class="row between wrap" style="margin-top:12px">
        <span class="faint" style="font-size:12px">Une seule déclaration par semaine : elle ne pourra plus être modifiée.</span>
        <${p} kind="primary" icon="check" disabled=${!!m.error} title=${m.error||""} onClick=${()=>d("recap")}>Vérifier la déclaration</${p}>
      </div>
      ${m.error&&(i.revenue||i.charges)?t`<div class="faint" style="font-size:12px;margin-top:4px">${m.error}</div>`:null}`:t`
      <div class="card-title">Récapitulatif avant envoi</div>
      <${ba} a=${m.a} r=${u} assocName=${m.assocName} />
      ${a?t`<div class="row between" style="padding:6px 0"><span>Amende pour défaut de déclaration${a.paid?" (déjà payée)":""}</span><b class="num">${a.paid?"":"+ "}${k(a.fine)}</b></div>`:null}
      <div class="row between" style="font-size:15px;padding-top:6px"><b>Total à payer</b><b class="num gold">${k(u.tax+f)}</b></div>
      <div class="row end" style="margin-top:12px"><${p} onClick=${()=>d("form")}>Modifier</${p}><${p} kind="primary" icon="send" busy=${l} onClick=${y}>Valider et envoyer</${p}></div>`}
  </${b}>`}function zo({d:e,onDone:n}){let[a,s]=h(e.book?e.book.url:""),[i,o]=h(e.book&&e.book.login||""),[c,d]=h(e.book&&e.book.password||""),[$,l]=j(),r=So.test(a.trim()),m=async()=>{await $(()=>C("tax.boss.setBook",{url:a.trim(),login:r?"":i,password:r?"":c}),a.trim()?"Lien de comptabilité enregistré.":"Lien retiré.")&&n()};return t`<${b} title="Comptabilité de l'entreprise" actions=${e.book?t`<${x} tone="ok">Lien enregistré</${x}>`:t`<${x}>Facultatif</${x}>`}>
    <div class="col" style="gap:8px">
      <${g} label="Google Sheets ou site de comptabilité (https)"><${M} value=${a} maxlength="300" placeholder="https://docs.google.com/spreadsheets/d/…" onInput=${u=>s(u.currentTarget.value)} /></${g}>
      ${a.trim()&&!r?t`<div class="grid c2">
        <${g} label="Identifiant du site"><${M} value=${i} maxlength="100" autocomplete="off" onInput=${u=>o(u.currentTarget.value)} /></${g}>
        <${g} label="Mot de passe du site"><${M} value=${c} maxlength="100" autocomplete="off" onInput=${u=>d(u.currentTarget.value)} /></${g}>
      </div>`:null}
      <div class="row between wrap">
        <span class="faint" style="font-size:12px">${e.book?`Modifié le ${H(e.book.set_at)} par ${e.book.set_name}. `:""}Recommandé : il facilite les contrôles. Partagez la feuille en lecture « à toute personne disposant du lien ».</span>
        <div class="row">${e.book?t`<${ue} href=${e.book.url}>Ouvrir</${ue}>`:null}<${p} kind="primary" busy=${l} onClick=${m}>Enregistrer</${p}></div>
      </div>
    </div>
  </${b}>`}function Ps({params:e={}}){let n=T("tax.boss.overview",{},[]),[a,s]=h("week"),[i,o]=h(e.id||null),[c,d]=j();V(()=>{e.id&&o(e.id)},[e.id]),V(()=>{if(!n.data||!n.data.paying)return;let l=setTimeout(n.reload,4e3);return()=>clearTimeout(l)},[n.data]);let $=async(l,r)=>{if(!await U("Payer cet impôt ?",`${k(l.due)} seront prélevés sur le compte société et versés à la trésorerie de l'État.`,{okLabel:"Payer"}))return;await c(()=>C("tax.boss.pay",{id:l.id}),"Paiement lancé : il est exécuté en jeu dans quelques instants.")&&(n.reload(),r&&r())};return t`<${D} title="Impôts" sub=${n.data?`${n.data.company} — déclaration hebdomadaire, chaque ${Pe[n.data.day]}`:"Déclaration hebdomadaire"}
    actions=${t`<${p} size="sm" icon="refresh" onClick=${n.reload}>Actualiser</${p}>`}>
    <${_} state=${n}>${l=>{if(!l.taxable)return t`<${F} text="Votre entreprise n'est pas soumise à l'impôt." />`;let r=l.lateWeeks[0]||null,m=r?r.week:!l.current&&l.open?l.week:null,u=[{key:"week",label:"Semaine",render:v=>Ce(v.week)},{key:"taxable",label:"Bénéfice imposable",num:!0,render:v=>v.missing?"—":k(v.taxable)},{key:"tax",label:"Impôt",num:!0,render:v=>k(v.tax)},{key:"due",label:"Reste dû",num:!0,render:v=>v.status==="declared"&&v.due?t`<b class="warn">${k(v.due)}</b>`:"—"},{key:"status",label:"État",render:v=>t`<${xt} d=${v} />`},{key:"act",label:"",render:v=>v.status==="declared"&&v.due>0?t`<${p} size="sm" kind="primary" busy=${d} onClick=${f=>{f.stopPropagation(),$(v)}}>Payer</${p}>`:null}];return t`<div class="col" style="gap:12px">
        <div class="grid c4">
          <${L} label="Semaine à déclarer" value=${Ce(l.week).replace("semaine du ","")} hint=${l.open?"Déclarations ouvertes":`Ouvertes le ${Pe[l.day]}`} />
          <${L} label="Reste à payer" value=${k(l.dueTotal)} tone=${l.dueTotal?"warn":"ok"} hint=${`${l.unpaid.length} semaine(s)`} />
          <${L} label="Semaines non déclarées" value=${l.lateWeeks.length} tone=${l.lateWeeks.length?"bad":""} />
          <${L} label="Comptabilité" value=${l.book?"Déposée":"Non déposée"} tone=${l.book?"ok":""} />
        </div>
        <${te} value=${a} onChange=${s} tabs=${[{id:"week",label:"Semaine en cours"},{id:"unpaid",label:"À payer",count:l.unpaid.length},{id:"history",label:"Historique"},{id:"books",label:"Comptabilité"},{id:"subsidies",label:"Subventions",count:l.subsidies.filter(v=>v.status==="active").length}]} />
        ${a==="week"?t`<div class="grid c2" style="align-items:start">
          ${m?t`<${Mo} d=${l} target=${m} lateW=${r} onDone=${n.reload} />`:l.current?t`<${b} title=${`Déclaration — ${Ce(l.current.week)}`}>
                <div class="col" style="gap:10px"><div class="row between"><${xt} d=${l.current} /><b class="num gold">${k(l.current.status==="declared"?l.current.due:0)}</b></div>
                <div class="row end"><${p} onClick=${()=>o(l.current.id)}>Voir le reçu</${p}>${l.current.status==="declared"&&l.current.due>0?t`<${p} kind="primary" busy=${d} onClick=${()=>$(l.current)}>Payer</${p}>`:null}</div></div>
              </${b}>`:t`<${b} title="Déclarations fermées"><div class="muted">Les déclarations sont ouvertes uniquement le <b>${Pe[l.day]}</b>, pour la semaine écoulée. Revenez ce jour-là.</div></${b}>`}
          <${b} title="Barème en vigueur"><div class="col" style="gap:10px"><${at} s=${l} /><${st} s=${l} /></div></${b}>
        </div>`:null}
        ${a==="unpaid"?t`<${b} flush><${P} rows=${l.unpaid} columns=${u} onRow=${v=>o(v.id)} empty="Rien à payer : votre entreprise est à jour." /></${b}>`:null}
        ${a==="history"?t`<${b} flush><${P} rows=${l.history} columns=${u} onRow=${v=>o(v.id)} empty="Aucune déclaration." /></${b}>`:null}
        ${a==="books"?t`<${zo} d=${l} onDone=${n.reload} />`:null}
        ${a==="subsidies"?t`<${b} flush><${P} rows=${l.subsidies} empty="Aucune subvention." columns=${[{key:"number",label:"N°"},{key:"amount",label:"Par semaine",num:!0,render:v=>k(v.amount)},{key:"paid_weeks",label:"Versements",render:v=>`${v.paid_weeks}${v.weeks?` / ${v.weeks}`:""}`},{key:"total_paid",label:"Total reçu",num:!0,render:v=>k(v.total_paid)},{key:"status",label:"État",render:v=>t`<${x} tone=${v.status==="active"?"ok":""}>${v.status==="active"?"En cours":v.status==="done"?"Terminée":"Arrêtée"}</${x}>`}]} /></${b}>`:null}
        ${i?t`<${Qt} id=${i} onClose=${()=>o(null)} onChanged=${n.reload}
          footer=${(v,f)=>v.status==="declared"&&v.due>0?t`<${p} kind="primary" busy=${d} onClick=${()=>$(v,f)}>Payer ${k(v.due)}</${p}>`:null} />`:null}
      </div>`}}</${_}>
  </${D}>`}function qs(){let e=T("tax.rules",{},[]);return t`<${D} title="Règles en vigueur" sub="Barème fiscal et textes publiés par le M.C.C.A">
    <${_} state=${e}>${n=>t`<div class="grid c2" style="align-items:start">
      <${b} title=${n.doc?`${n.doc.title} (version ${n.doc.version})`:"Texte des règles"}>
        ${n.doc?t`<div class="col" style="gap:10px">
          ${n.doc.url?t`<div class="row"><${ue} href=${n.doc.url}>Ouvrir le document PDF</${ue}></div>`:null}
          <${ga} body=${n.doc.body} />
          <div class="faint" style="font-size:12px">Publié le ${N(n.doc.at)} par ${n.doc.published_name}.</div>
        </div>`:t`<${F} text="Aucun texte publié pour le moment." icon="doc" />`}
      </${b}>
      <div class="col" style="gap:12px">
        <${b} title="Barème en vigueur"><${at} s=${n} /></${b}>
        <${b} title="Échéances et sanctions"><${st} s=${n} /></${b}>
      </div>
    </div>`}</${_}>
  </${D}>`}function Bs({params:e={}}){let n=T("fiscal.docs.inbox",{},[]),[a,s]=h(e.id||null),[i,o]=h("all");V(()=>{e.id&&s(e.id)},[e.id]);let c=async d=>{if(s(d.id),!d.read_at)try{await C("fiscal.docs.read",{id:d.id}),n.setData($=>({...$,unread:Math.max(0,$.unread-1),list:$.list.map(l=>l.id===d.id?{...l,read_at:Date.now()}:l)}))}catch{}};return V(()=>{if(n.data&&a){let d=n.data.list.find($=>$.id===a);d&&!d.read_at&&c(d)}},[n.data&&n.data.list.length,a]),t`<${D} title="Courriers reçus" sub="Documents transmis par le gouvernement à votre entreprise">
    <${_} state=${n}>${d=>{let $=d.list.filter(r=>i==="all"||(i==="unread"?!r.read_at:r.kind===i)),l=d.list.find(r=>r.id===a);return t`<div class="split">
        <${b} flush>
          <div style="padding:10px"><${te} value=${i} onChange=${o} tabs=${[{id:"all",label:"Tous"},{id:"unread",label:"Non lus",count:d.unread}]} /></div>
          ${$.length?t`<div class="list scroll" style="max-height:520px">${$.map(r=>t`<div class=${ie("item",r.id===a&&"on")} onClick=${()=>c(r)}>
            <div class="row between"><b class="ellipsis" style=${r.read_at?"font-weight:500":""}>${r.title}</b>${r.read_at?null:t`<${x} tone="gold">Nouveau</${x}>`}</div>
            <div class="faint" style="font-size:12px">${d.kinds[r.kind]||r.kind} · ${H(r.created_at)}</div></div>`)}</div>`:t`<${F} text="Aucun courrier." icon="mail" />`}
        </${b}>
        <${b}>${l?t`<div class="col" style="gap:10px">
          <div class="row between wrap"><h2 style="margin:0">${l.title}</h2><${x} tone=${l.kind==="formal_notice"||l.kind==="warrant"?"bad":"info"}>${d.kinds[l.kind]||l.kind}</${x}></div>
          <div class="faint" style="font-size:12px">Envoyé le ${N(l.created_at)} par ${l.sent_name}${l.sent_service?` — ${l.sent_service}`:""}${l.read_at?` · lu le ${N(l.read_at)}${l.read_name?` par ${l.read_name}`:""}`:""}</div>
          ${l.url?t`<div class="alert info"><${ue} href=${l.url}>Ouvrir le document joint (PDF)</${ue}></div>`:null}
          <div class="paper" style="padding:24px 28px"><${ga} body=${l.body} /></div>
        </div>`:t`<${F} text="Sélectionnez un courrier." icon="mail" />`}</${b}>
      </div>`}}</${_}>
  </${D}>`}var fa={pending:["En attente du Gouverneur","warn"],accepted:["Validé","ok"],refused:["Refusé","bad"],cancelled:["Retiré",""]},Fs=e=>({day:e.day,mode:e.mode,rate:e.rate,brackets:e.brackets||[],lateFee:e.late_fee,missingFine:e.missing_fine});function Do({current:e,onClose:n,onDone:a}){let[s,i]=h({day:String(e.day),mode:e.mode,rate:String(Math.round(e.rate*1e4)/100),brackets:(e.brackets||[]).map(r=>({upto:r.upto===null||r.upto===void 0?"":String(r.upto),rate:String(r.rate)})),late:e.lateFee?{firstRate:String(e.lateFee.firstRate),dailyRate:String(e.lateFee.dailyRate),maxRate:String(e.lateFee.maxRate)}:{firstRate:"5",dailyRate:"7",maxRate:"30"},miss:{enabled:e.missingFine?e.missingFine.enabled!==!1:!0,perDay:String((e.missingFine||{}).perDay??5e3),maxDays:(e.missingFine||{}).maxDays?String(e.missingFine.maxDays):"",procedureAfter:String((e.missingFine||{}).procedureAfter??7)},reason:""}),[o,c]=j(),d=(r,m)=>i({...s,[r]:m}),$=(r,m,u)=>d("brackets",s.brackets.map((v,f)=>f===r?{...v,[m]:u}:v)),l=async()=>{let r={day:Number(s.day),mode:s.mode,rate:s.rate,reason:s.reason,brackets:s.brackets.map((m,u)=>({upto:u===s.brackets.length-1?null:m.upto,rate:m.rate})),lateFee:s.late,missingFine:s.miss};await o(()=>C("tax.scale.propose",r),"Proposition transmise au Gouverneur.")&&(a(),n())};return t`<${I} title="Proposer un nouveau barème" wide onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}><${p} kind="primary" busy=${c} disabled=${s.reason.trim().length<10} onClick=${l}>Transmettre au Gouverneur</${p}>`}>
    <div class="col" style="gap:12px">
      <div class="grid c3">
        <${g} label="Jour de déclaration"><${R} value=${s.day} onChange=${r=>d("day",r.currentTarget.value)} options=${[1,2,3,4,5,6,7].map(r=>({value:String(r),label:Pe[r]}))} /></${g}>
        <${g} label="Mode de calcul"><${R} value=${s.mode} onChange=${r=>d("mode",r.currentTarget.value)} options=${[{value:"flat",label:"Taux unique"},{value:"progressive",label:"Barème progressif"}]} /></${g}>
        <${g} label="Taux unique (%)"><${M} value=${s.rate} inputmode="decimal" onInput=${r=>d("rate",r.currentTarget.value)} /></${g}>
      </div>
      <${g} label="Tranches du barème progressif (taux en %)" hint="Chaque tranche est taxée à son taux ; la dernière n'a pas de plafond.">
        <div class="col" style="gap:6px">${s.brackets.map((r,m)=>t`<div class="row">
          <span class="faint" style="width:70px">Tranche ${m+1}</span>
          ${m<s.brackets.length-1?t`<${M} style="max-width:180px" placeholder="Plafond ($)" value=${r.upto} onInput=${u=>$(m,"upto",u.currentTarget.value)} />`:t`<span style="width:180px" class="muted">Au-delà</span>`}
          <${M} style="max-width:110px" placeholder="Taux %" value=${r.rate} onInput=${u=>$(m,"rate",u.currentTarget.value)} />
          ${s.brackets.length>1?t`<${p} size="sm" kind="ghost" icon="trash" onClick=${()=>d("brackets",s.brackets.filter((u,v)=>v!==m))} />`:null}
        </div>`)}
        ${s.brackets.length<10?t`<div><${p} size="sm" icon="plus" onClick=${()=>d("brackets",[...s.brackets.slice(0,-1),{upto:"",rate:""},s.brackets[s.brackets.length-1]||{upto:"",rate:"0"}])}>Ajouter une tranche</${p}></div>`:null}</div>
      </${g}>
      <div class="grid c3">
        <${g} label="Majoration J+1 (%)"><${M} value=${s.late.firstRate} onInput=${r=>d("late",{...s.late,firstRate:r.currentTarget.value})} /></${g}>
        <${g} label="Puis par jour (%)"><${M} value=${s.late.dailyRate} onInput=${r=>d("late",{...s.late,dailyRate:r.currentTarget.value})} /></${g}>
        <${g} label="Plafond (%)"><${M} value=${s.late.maxRate} onInput=${r=>d("late",{...s.late,maxRate:r.currentTarget.value})} /></${g}>
      </div>
      <div class="grid c3">
        <${g} label="Amende de non-déclaration ($/jour)"><${M} value=${s.miss.perDay} onInput=${r=>d("miss",{...s.miss,perDay:r.currentTarget.value})} /></${g}>
        <${g} label="Plafond (jours, vide = aucun)"><${M} value=${s.miss.maxDays} onInput=${r=>d("miss",{...s.miss,maxDays:r.currentTarget.value})} /></${g}>
        <${g} label="Procédure après (jours)"><${M} value=${s.miss.procedureAfter} onInput=${r=>d("miss",{...s.miss,procedureAfter:r.currentTarget.value})} /></${g}>
      </div>
      <${ne} label="Amende de non-déclaration active" checked=${s.miss.enabled} onChange=${r=>d("miss",{...s.miss,enabled:r})} />
      <${g} label="Motif de la proposition (transmis au Gouverneur)"><${K} rows="3" value=${s.reason} onInput=${r=>d("reason",r.currentTarget.value)} /></${g}>
    </div>
  </${I}>`}function Os({r:e}){return t`<div class="grid c2" style="align-items:start">
    <div><div class="card-title">Barème actuel (au dépôt)</div>${e.previous?t`<div class="col" style="gap:8px"><${at} s=${e.previous} compact /><${st} s=${e.previous} /></div>`:t`<span class="faint">—</span>`}</div>
    <div><div class="card-title gold">Barème proposé</div><div class="col" style="gap:8px"><${at} s=${Fs(e)} compact /><${st} s=${Fs(e)} /></div></div>
  </div>`}function ya({governor:e}){let n=T("tax.scale.list",{},[]),[a,s]=h(!1),[i,o]=h(null),[c,d]=j(),$=async(r,m)=>{let u=await U(m?`Valider le barème ${r.number} ?`:`Refuser le barème ${r.number} ?`,m?"Il s'appliquera immédiatement aux prochaines déclarations.":"",{danger:!m,okLabel:m?"Valider":"Refuser",input:{label:m?"Observation (facultatif)":"Motif du refus",required:!m}});u===null||u===!1||await c(()=>C("tax.scale.decide",{id:r.id,accept:m,decision:u||""}),m?"Barème validé et en vigueur.":"Proposition refusée.")&&(o(null),n.reload())},l=async r=>{await U("Retirer cette proposition ?")&&await c(()=>C("tax.scale.cancel",{id:r.id}),"Proposition retirée.")&&(o(null),n.reload())};return t`<${_} state=${n}>${r=>{let m={...r.current,donationCap:r.donationCap},u=r.requests.filter(v=>v.status==="pending");return t`<div class="col" style="gap:12px">
      ${e&&!u.length?t`<div class="alert ok">Aucune proposition de barème en attente de votre validation.</div>`:null}
      ${u.map(v=>t`<${b} title=${`${v.number} — en attente de validation`} actions=${t`<${x} tone="warn">À valider</${x}>`}>
        <div class="col" style="gap:10px">
          <div class="muted">Proposé par <b>${v.requested_name}</b> le ${N(v.created_at)}. Motif : ${v.reason}</div>
          <${Os} r=${v} />
          <div class="row end">
            ${r.can.propose&&!r.can.decide?t`<${p} onClick=${()=>l(v)}>Retirer</${p}>`:null}
            ${r.can.decide?t`<${p} kind="danger" busy=${d} onClick=${()=>$(v,!1)}>Refuser</${p}><${p} kind="primary" busy=${d} onClick=${()=>$(v,!0)}>Valider</${p}>`:null}
          </div>
        </div>
      </${b}>`)}
      <div class="grid c2" style="align-items:start">
        <${b} title="Barème en vigueur" actions=${r.can.propose&&!u.length?t`<${p} size="sm" kind="primary" icon="pen" onClick=${()=>s(!0)}>Proposer un changement</${p}>`:null}>
          <div class="col" style="gap:10px"><${at} s=${m} /><${st} s=${m} /></div>
        </${b}>
        <${b} title="Historique des propositions" flush><${P} rows=${r.requests} onRow=${o} empty="Aucune proposition." columns=${[{key:"number",label:"N°"},{key:"created_at",label:"Date",render:v=>N(v.created_at)},{key:"mode",label:"Proposition",render:v=>v.mode==="flat"?`Taux unique ${ze(v.rate)}`:"Barème progressif"},{key:"status",label:"Décision",render:v=>t`<${x} tone=${(fa[v.status]||[])[1]}>${(fa[v.status]||[v.status])[0]}</${x}>`}]} /></${b}>
      </div>
      ${a?t`<${Do} current=${r.current} onClose=${()=>s(!1)} onDone=${n.reload} />`:null}
      ${i?t`<${I} title=${`Proposition ${i.number}`} wide onClose=${()=>o(null)}>
        <div class="col" style="gap:10px">
          <div class="muted">Proposée par ${i.requested_name} le ${N(i.created_at)} — ${i.reason}</div>
          ${i.decided_name?t`<div class="alert">${(fa[i.status]||[i.status])[0]} par ${i.decided_name} le ${N(i.decided_at)}${i.decision?` : ${i.decision}`:""}</div>`:null}
          <${Os} r=${i} />
        </div>
      </${I}>`:null}
    </div>`}}</${_}>`}function Vs(){return t`<${D} title="Barème fiscal" sub="Validation des propositions du M.C.C.A — Pôle finance"><${ya} governor /></${D}>`}function Us({id:e,onClose:n,onDone:a}){let s=T("tax.admin.redressInfo",{id:e},[e]),[i,o]=h(null),[c,d]=h("1"),[$,l]=h(""),[r,m]=j();return V(()=>{if(s.data&&!i){let u=s.data.declaration;o({revenue:String(u.revenue),charges:String(u.charges),nondeductible:String(u.nondeductible),assoc:u.assoc_id||"",donation:u.donation?String(u.donation):""})}},[s.data]),t`<${I} title="Redressement fiscal" wide onClose=${n}>
    <${_} state=${s}>${u=>{if(!i)return null;let v=u.declaration,f=Ln(i,u.associations),y=f.a?It(f.a,u.terms,{donationCap:u.donationCap,linked:f.linked}):null,w=y?y.tax-u.baseTax:0,A=Number(c),{rate:z,penalty:q}=Rs({evaded:w,level:A,levels:Object.fromEntries(Object.entries(u.levels).map(([B,Q])=>[B,Q.rate])),grace:u.grace,recidive:u.recidive}),S=async()=>{if(f.error)return ye(f.error,"bad");if(!await U("Appliquer le redressement ?",`${k(w+q)} seront à payer par ${v.job_label}. Un avis lui sera envoyé.`,{danger:!0,okLabel:"Appliquer"}))return;await r(()=>C("tax.admin.redress",{id:e,...f.a,level:A,reason:$}),"Redressement appliqué.")&&(a&&a(),n())};return t`<div class="col" style="gap:12px">
        <div class="alert">${v.job_label} · ${Ce(v.week)} — impôt déjà établi : <b>${k(u.baseTax)}</b>. Recalcul ${u.terms.mode==="flat"?`au taux unique de ${ze(u.terms.rate)}`:"au barème progressif"} appliqué à cette déclaration.
          ${u.recidive?t` <${x} tone="bad">Récidive : amende doublée</${x}>`:null}${u.grace?t` <${x} tone="warn">Période d'adaptation</${x}>`:null}</div>
        <${jn} value=${i} onChange=${o} associations=${u.associations} donationCap=${u.donationCap} />
        <div class="grid c2">
          <${g} label="Niveau de sanction"><${R} value=${c} onChange=${B=>d(B.currentTarget.value)}
            options=${[1,2,3,4].map(B=>({value:String(B),label:`Niveau ${B} — ${ze(u.levels[B].rate,0)} de l'impôt éludé${u.levels[B].banWeeks?`, dons bloqués ${u.levels[B].banWeeks} sem.`:""}`}))} /></${g}>
          <${g} label="Motif (journalisé et communiqué à l'entreprise)"><${K} rows="2" maxlength="500" value=${$} onInput=${B=>l(B.currentTarget.value)} /></${g}>
        </div>
        ${y?t`<${b} title="Résultat">
          <div class="row between"><span>Impôt recalculé</span><b class="num">${k(y.tax)}</b></div>
          <div class="row between"><span>Impôt éludé</span><b class=${w>0?"num bad":"num"}>${k(w)}</b></div>
          <div class="row between"><span>Amende (${ze(z,0)}${u.recidive?", doublée":""})</span><b class="num">${k(w>0?q:0)}</b></div>
          <div class="row between" style="font-size:15px;border-top:1px solid var(--line-strong);padding-top:6px"><b>À payer par l'entreprise</b><b class="num gold">${w>0?k(w+q):"Aucun impôt éludé"}</b></div>
        </${b}>`:t`<div class="faint">${f.error}</div>`}
        ${u.settlements.length?t`<${P} rows=${u.settlements} columns=${[{key:"created_at",label:"Date",render:B=>H(B.created_at)},{key:"agent_name",label:"Agent"},{key:"evaded",label:"Éludé",num:!0,render:B=>k(B.evaded)},{key:"level",label:"Niveau",render:B=>`N${B.level}${B.doubled?" ×2":""}`},{key:"penalty",label:"Amende",num:!0,render:B=>k(B.penalty)}]} />`:null}
        <div class="row end"><${p} onClick=${n}>Annuler</${p}><${p} kind="danger" busy=${m} disabled=${!y||w<=0||$.trim().length<10} onClick=${S}>Appliquer le redressement</${p}></div>
      </div>`}}</${_}>
  </${I}>`}function Io({job:e,label:n,week:a,onClose:s,onDone:i}){let[o,c]=h(""),[d,$]=h(""),[l,r]=j(),m=Number(o)>=1&&d.trim().length>=10,u=async()=>{await l(()=>C("tax.admin.fine",{job:e,week:a,amount:Number(o),reason:d}),"Amende infligée.")&&(i&&i(),s())};return t`<${I} title=${`Infliger une amende — ${n}`} onClose=${s} footer=${t`<${p} onClick=${s}>Annuler</${p}>
    <${p} kind="danger" busy=${r} disabled=${!m} onClick=${u}>Infliger l'amende</${p}>`}>
    <div class="alert">${Ce(a)} — l'amende s'ajoute à ce que l'entreprise doit payer depuis son espace Impôts. Les patrons sont prévenus.</div>
    <${g} label="Montant ($)"><${M} type="number" min="1" value=${o} onInput=${v=>c(v.currentTarget.value)} /></${g}>
    <${g} label="Motif (communiqué à l'entreprise, 10 caractères minimum)"><${K} rows="3" maxlength="500" value=${d} onInput=${v=>$(v.currentTarget.value)} /></${g}>
  </${I}>`}function Hs(e,n,a){return(s,i)=>{let o=async()=>{let d=Number(s.paid_total)||0,$=await U("Annuler la déclaration",`${Ce(s.week)} — ${s.job_label} : impôt, majorations, amendes et redressement de la semaine sont effacés${d?`, ${k(d)} déjà payés sont remboursés depuis la trésorerie`:""}. L'entreprise pourra refaire sa déclaration.`,{danger:!0,okLabel:d?"Annuler et rembourser":"Annuler la déclaration",input:{label:"Justification (10 caractères minimum)",required:!0}});if($)try{let l=await C("tax.admin.reopen",{id:s.id,reason:$,refund:!0});ye(l.refunded?`Déclaration annulée, ${k(l.refunded)} remboursés.`:"Déclaration annulée.","ok"),i()}catch(l){ye(l.message,"bad")}},c=async()=>{let d=await U(s.missing?"Retirer l'amende":"Retirer la majoration",`${k(s.surcharge)} seront retirés. Elle ne reprendra plus ensuite.`,{okLabel:"Retirer",input:{label:"Justification (10 caractères minimum)",required:!0}});if(d)try{await C("tax.admin.waive",{id:s.id,reason:d}),ye("Majoration retirée.","ok"),i()}catch($){ye($.message,"bad")}};return t`
      ${e.waive&&s.status==="declared"&&!s.base_paid&&Number(s.surcharge)>0?t`<${p} onClick=${c}>Retirer la majoration</${p}>`:null}
      ${e.redress&&!s.missing&&(s.status==="declared"||s.status==="paid")?t`<${p} kind="danger" onClick=${()=>n(s.id)}>Redressement</${p}>`:null}
      ${e.waive&&a&&s.status!=="paying"?t`<${p} kind="danger" onClick=${()=>a({job:s.job,label:s.job_label,week:s.week})}>Amende</${p}>`:null}
      ${e.waive&&s.status!=="paying"&&!s.reopened?t`<${p} kind="danger" onClick=${o}>${Number(s.paid_total)?"Annuler et rembourser":"Annuler la déclaration"}</${p}>`:null}`}}function Ro({week:e,setWeek:n,onCompany:a}){let s=T("tax.admin.week",{week:e},[e]),[i,o]=h("all"),[c,d]=h(""),[$,l]=h(null),[r,m]=h(null),[u,v]=h(null),[f,y]=j();return t`<${_} state=${s}>${w=>{let A=S=>{if(c&&!`${S.label} ${S.job}`.toLowerCase().includes(c.toLowerCase()))return!1;let B=!S.decl||S.decl.missing?"none":S.decl.status==="paid"||S.decl.status==="reset"?"paid":"pending";return i==="all"||i===B},z=w.list.filter(A),q=async S=>{let B=await U(`Remettre à zéro — ${S.label}`,`La ${Ce(w.selected)} sera réglée à 0 $, sans débit ni amende (entreprise sans patron, paiement bloqué...).`,{danger:!0,okLabel:"Remettre à zéro",input:{label:"Justification (10 caractères minimum)",required:!0}});B&&await f(()=>C("tax.admin.reset",{job:S.job,week:w.selected,reason:B}),"Semaine remise à zéro.")&&s.reload()};return t`<div class="col" style="gap:12px">
      <div class="row wrap between">
        <div class="row wrap">
          <${R} value=${w.selected} onChange=${S=>n(S.currentTarget.value)} options=${w.weeks.map(S=>({value:S,label:`${Ce(S)}${S===w.week?" (à déclarer)":""}`}))} />
          <${se} value=${c} onInput=${d} placeholder="Entreprise…" />
        </div>
        <span class="faint" style="font-size:12px">Échéance : ${N(w.deadline)} · déclaration chaque ${Pe[w.day]}</span>
      </div>
      <div class="grid c4">
        <${L} label="Déclarées" value=${`${w.stats.declared} / ${w.stats.companies}`} />
        <${L} label="Non déclarées" value=${w.stats.missing} tone=${w.stats.missing?"bad":""} />
        <${L} label="Impôt établi" value=${k(w.stats.tax)} hint=${`dont ${k(w.stats.surcharge)} de majorations / amendes`} />
        <${L} label="Encaissé / reste dû" value=${k(w.stats.collected)} hint=${`${k(w.stats.due)} restent dus`} tone="gold" />
      </div>
      <${te} value=${i} onChange=${o} tabs=${[{id:"all",label:"Toutes"},{id:"none",label:"Non déclarées"},{id:"pending",label:"À payer"},{id:"paid",label:"Réglées"}]} />
      <${b} flush><${P} rows=${z} rowKey="job" maxHeight=${460} empty="Aucune entreprise." onRow=${S=>S.decl?l(S.decl.id):a(S.job)} columns=${[{key:"label",label:"Entreprise",render:S=>t`<div>${S.label}</div><div class="faint mono" style="font-size:11px">${S.job}</div>`},{key:"st",label:"État",render:S=>t`<${xt} d=${S.decl} />`},{key:"revenue",label:"CA",num:!0,render:S=>S.decl&&!S.decl.missing?k(S.decl.revenue):"—"},{key:"taxable",label:"Imposable",num:!0,render:S=>S.decl&&!S.decl.missing?k(S.decl.taxable):"—"},{key:"tax",label:"Impôt",num:!0,render:S=>S.decl?t`${k(S.decl.tax)}${Number(S.decl.surcharge)?t`<div class="warn" style="font-size:11px">+ ${k(S.decl.surcharge)}</div>`:null}`:"—"},{key:"due",label:"Reste dû",num:!0,render:S=>S.decl&&S.decl.status==="declared"?k(S.decl.due):"—"},{key:"book",label:"Compta",render:S=>S.book?t`<${x} tone="ok">Oui</${x}>`:t`<${x}>Non</${x}>`},{key:"act",label:"",render:S=>t`<div class="row" style="gap:4px" onClick=${B=>B.stopPropagation()}>
          <${p} size="sm" kind="ghost" icon="building" title="Historique de l'entreprise" onClick=${()=>a(S.job)} />
          ${w.can.waive&&!(S.decl&&S.decl.status==="paying")?t`<${p} size="sm" kind="ghost" icon="gavel" title="Infliger une amende" onClick=${()=>v({job:S.job,label:S.label,week:w.selected})} />`:null}
          ${w.can.waive&&(!S.decl||S.decl.missing||S.decl.status==="declared")&&!(S.decl&&S.decl.redress_due)?t`<${p} size="sm" kind="ghost" icon="refresh" title="Remettre à zéro" busy=${y} onClick=${()=>q(S)} />`:null}
        </div>`}]} /></${b}>
      ${$?t`<${Qt} id=${$} onClose=${()=>l(null)} onChanged=${s.reload} footer=${Hs(w.can,S=>{l(null),m(S)},S=>{l(null),v(S)})} />`:null}
      ${r?t`<${Us} id=${r} onClose=${()=>m(null)} onDone=${s.reload} />`:null}
      ${u?t`<${Io} ...${u} onClose=${()=>v(null)} onDone=${s.reload} />`:null}
    </div>`}}</${_}>`}function Eo({job:e,setJob:n}){let a=T("tax.admin.books",{},[]),s=T(e?"tax.admin.company":null,{job:e},[e]),i=oe(),o={waive:le(i.role,"mcca.taxWaive"),redress:le(i.role,"mcca.redress")},[c,d]=h(null),[$,l]=h(null);return t`<div class="col" style="gap:12px">
    <${R} value=${e||""} placeholder="Choisir une entreprise…" onChange=${r=>n(r.currentTarget.value)}
      options=${(a.data&&a.data.list||[]).map(r=>({value:r.job,label:r.label}))} />
    ${e?t`<${_} state=${s}>${r=>{let m=r.history.slice().reverse();return t`<div class="col" style="gap:12px">
        <div class="grid c4">
          <${L} label="Impôt établi (52 sem.)" value=${k(r.totals.tax)} />
          <${L} label="Versé" value=${k(r.totals.paid)} tone="ok" />
          <${L} label="Reste dû" value=${k(r.totals.due)} tone=${r.totals.due?"warn":""} />
          <${L} label="Semaines non déclarées" value=${r.totals.missing} tone=${r.totals.missing?"bad":""} hint=${r.recidive?"Récidive en cours":r.donationBan?`Dons bloqués jusqu'au ${H(r.donationBan)}`:""} />
        </div>
        <${b} title="Chiffre d'affaires, bénéfice imposable et impôt"><${fe} labels=${m.map(u=>ht(u.week))} format=${k} series=${[{label:"Chiffre d'affaires",values:m.map(u=>u.missing?null:Number(u.revenue))},{label:"Bénéfice imposable",values:m.map(u=>u.missing?null:Number(u.taxable))},{label:"Impôt",values:m.map(u=>Number(u.tax))}]} /></${b}>
        ${r.book?t`<${b} title="Comptabilité"><${ae} items=${[["Lien",t`<${ue} href=${r.book.url} />`],r.book.login?["Identifiant",t`<code class="mono">${r.book.login}</code>`]:null,r.book.login?["Mot de passe",t`<code class="mono">${r.book.password}</code>`]:null,["Déposé",`${H(r.book.set_at)} par ${r.book.set_name}`]]} /></${b}>`:null}
        <${b} flush><${P} rows=${r.history} onRow=${u=>d(u.id)} empty="Aucune déclaration." columns=${[{key:"week",label:"Semaine",render:u=>Ce(u.week)},{key:"revenue",label:"CA",num:!0,render:u=>u.missing?"—":k(u.revenue)},{key:"charges",label:"Charges",num:!0,render:u=>u.missing?"—":k(u.charges)},{key:"margin",label:"Bénéfice / CA",num:!0,render:u=>!u.missing&&Number(u.revenue)?ze(u.before_donation/u.revenue,1):"—"},{key:"tax",label:"Impôt",num:!0,render:u=>k(u.tax)},{key:"due",label:"Reste dû",num:!0,render:u=>u.status==="declared"?k(u.due):"—"},{key:"st",label:"État",render:u=>t`<${xt} d=${u} />`}]} /></${b}>
        ${r.settlements.length?t`<${b} title="Redressements"><${P} rows=${r.settlements} columns=${[{key:"created_at",label:"Date",render:u=>H(u.created_at)},{key:"week",label:"Semaine",render:u=>ht(u.week)},{key:"agent_name",label:"Agent"},{key:"evaded",label:"Éludé",num:!0,render:u=>k(u.evaded)},{key:"level",label:"Niveau",render:u=>`N${u.level}${u.doubled?" ×2":""}`},{key:"penalty",label:"Amende",num:!0,render:u=>k(u.penalty)},{key:"reason",label:"Motif"}]} /></${b}>`:null}
        ${c?t`<${Qt} id=${c} onClose=${()=>d(null)} onChanged=${s.reload} footer=${Hs(o,u=>{d(null),l(u)})} />`:null}
        ${$?t`<${Us} id=${$} onClose=${()=>l(null)} onDone=${s.reload} />`:null}
      </div>`}}</${_}>`:t`<${F} text="Sélectionnez une entreprise pour voir son historique fiscal." icon="building" />`}
  </div>`}function jo(){let e=T("tax.admin.books",{},[]),[n,a]=h("all"),s=i=>{try{navigator.clipboard.writeText(i),ye("Copié.","ok")}catch{ye(i)}};return t`<${_} state=${e}>${i=>t`<div class="col" style="gap:12px">
    <div class="grid c2"><${L} label="Comptabilités déposées" value=${`${i.deposited} / ${i.total}`} /><${L} label="Non déposées" value=${i.total-i.deposited} /></div>
    <${te} value=${n} onChange=${a} tabs=${[{id:"all",label:"Toutes"},{id:"yes",label:"Déposées"},{id:"no",label:"Manquantes"}]} />
    <${b} flush><${P} rowKey="job" rows=${i.list.filter(o=>n==="all"||n==="yes"==!!o.book)} columns=${[{key:"label",label:"Entreprise"},{key:"by",label:"Déposée par",render:o=>o.book?t`${o.book.set_name}<div class="faint" style="font-size:11px">${H(o.book.set_at)}</div>`:t`<${x}>Non déposée</${x}>`},{key:"url",label:"Lien et identifiants",render:o=>o.book?t`<${ue} href=${o.book.url} />${o.book.login?t`<div style="font-size:12px">Identifiant <code class="mono">${o.book.login}</code> <${p} size="sm" kind="ghost" onClick=${()=>s(o.book.login)}>Copier</${p}> · Mot de passe <code class="mono">${o.book.password}</code> <${p} size="sm" kind="ghost" onClick=${()=>s(o.book.password)}>Copier</${p}></div>`:t`<div class="faint" style="font-size:11px">Google Sheets</div>`}`:"—"}]} /></${b}>
  </div>`}</${_}>`}function Lo(){let e=oe(),n=T("fiscal.docs.sent",{},[]),[a,s]=h({job:"",kind:"reminder",title:"",url:"",body:""}),[i,o]=h(!1),[c,d]=j(),$=le(e.role,"mcca.docs"),l=m=>u=>s({...a,[m]:u.currentTarget.value}),r=async()=>{if(a.job==="__all__"&&!await U("Envoyer à toutes les entreprises ?","Le document sera déposé dans la boîte de chaque entreprise imposable."))return;await c(()=>C("fiscal.docs.send",a),"Document envoyé.")&&(o(!1),s({job:"",kind:"reminder",title:"",url:"",body:""}),n.reload())};return t`<${_} state=${n}>${m=>t`<div class="col" style="gap:12px">
    <div class="row between"><span class="muted">${m.list.length} document(s) envoyé(s) · ${m.list.filter(u=>!u.read_at).length} non lu(s)</span>
      ${$?t`<${p} kind="primary" icon="send" onClick=${()=>o(!0)}>Nouveau document</${p}>`:null}</div>
    <${b} flush><${P} rows=${m.list} maxHeight=${480} columns=${[{key:"created_at",label:"Date",render:u=>N(u.created_at)},{key:"job_label",label:"Entreprise"},{key:"kind",label:"Type",render:u=>m.kinds[u.kind]||u.kind},{key:"title",label:"Titre"},{key:"sent_name",label:"Expéditeur",render:u=>t`${u.sent_name}<div class="faint" style="font-size:11px">${u.sent_service}</div>`},{key:"read",label:"Lu",render:u=>u.read_at?t`<${x} tone="ok">Lu ${H(u.read_at)}</${x}>`:t`<${x} tone="warn">Non lu</${x}>`}]} /></${b}>
    ${i?t`<${I} title="Envoyer un document à une entreprise" onClose=${()=>o(!1)} footer=${t`<${p} onClick=${()=>o(!1)}>Annuler</${p}><${p} kind="primary" busy=${d} onClick=${r}>Envoyer</${p}>`}>
      <div class="col" style="gap:10px">
        <div class="grid c2">
          <${g} label="Destinataire"><${R} value=${a.job} onChange=${l("job")} placeholder="Choisir…" options=${[{value:"__all__",label:"Toutes les entreprises"},...m.companies.map(u=>({value:u.job,label:u.label}))]} /></${g}>
          <${g} label="Type"><${R} value=${a.kind} onChange=${l("kind")} options=${Object.entries(m.kinds).filter(([u])=>u!=="warrant").map(([u,v])=>({value:u,label:v}))} /></${g}>
        </div>
        <${g} label="Titre"><${M} value=${a.title} maxlength="150" onInput=${l("title")} /></${g}>
        <${g} label="Lien PDF (https, facultatif)" hint=${m.allowedHosts?`Hébergeurs autorisés : ${m.allowedHosts.join(", ")}`:"Tout lien https."}><${M} value=${a.url} onInput=${l("url")} placeholder="https://…" /></${g}>
        <${g} label="Message"><${K} rows="6" value=${a.body} onInput=${l("body")} /></${g}>
      </div>
    </${I}>`:null}
  </div>`}</${_}>`}function No(){let e=T("tax.rules",{},[]),[n,a]=h({title:"",url:"",body:"",notify:!1}),[s,i]=j(),o=async()=>{await s(()=>C("tax.rules.publish",n),"Règles publiées.")&&(a({title:"",url:"",body:"",notify:!1}),e.reload())},c=async()=>{await U("Retirer les règles publiées ?","",{danger:!0})&&await s(()=>C("tax.rules.withdraw"),"Règles retirées.")&&e.reload()};return t`<${_} state=${e}>${d=>t`<div class="grid c2" style="align-items:start">
    <${b} title="Publier une nouvelle version">
      <div class="col" style="gap:10px">
        <${g} label="Titre"><${M} value=${n.title} maxlength="150" onInput=${$=>a({...n,title:$.currentTarget.value})} /></${g}>
        <${g} label="Lien PDF (https)"><${M} value=${n.url} onInput=${$=>a({...n,url:$.currentTarget.value})} placeholder="https://…" /></${g}>
        <${g} label="Texte des règles"><${K} rows="8" value=${n.body} onInput=${$=>a({...n,body:$.currentTarget.value})} /></${g}>
        <${ne} label="Prévenir toutes les entreprises (courrier « Notification »)" checked=${n.notify} onChange=${$=>a({...n,notify:$})} />
        <div class="row end">${d.doc?t`<${p} kind="danger" onClick=${c}>Retirer la version en vigueur</${p}>`:null}<${p} kind="primary" busy=${i} onClick=${o}>Publier</${p}></div>
      </div>
    </${b}>
    <${b} title="Versions" flush><${P} rows=${d.versions} empty="Aucune version publiée." columns=${[{key:"version",label:"V."},{key:"title",label:"Titre",render:$=>t`${$.title}${$.url?t` · <${ue} href=${$.url}>PDF</${ue}>`:null}`},{key:"at",label:"Publiée",render:$=>t`${H($.at)}<div class="faint" style="font-size:11px">${$.published_name}</div>`},{key:"active",label:"",render:$=>$.active?t`<${x} tone="ok">En vigueur</${x}>`:t`<${x}>Archivée</${x}>`}]} /></${b}>
  </div>`}</${_}>`}function Gs({params:e={}}){let n=oe(),[a,s]=h(e.tab||"week"),[i,o]=h(e.week||null),[c,d]=h(e.job||null);V(()=>{e.tab&&s(e.tab),e.job&&(d(e.job),s("company"))},[e.tab,e.job]);let $=[{id:"week",label:"Par semaine"},{id:"company",label:"Par entreprise"},{id:"books",label:"Comptabilités"},le(n.role,["mcca.docs","mcca.view"])&&{id:"docs",label:"Courriers"},le(n.role,"mcca.docs")&&{id:"rules",label:"Règles en vigueur"},{id:"scale",label:"Barème"}].filter(Boolean);return t`<${D} title="Fiscalité" sub="Déclarations, paiements, majorations et redressements des entreprises">
    <${te} tabs=${$} value=${a} onChange=${s} />
    <div style="height:12px"></div>
    ${a==="week"?t`<${Ro} week=${i} setWeek=${o} onCompany=${l=>{d(l),s("company")}} />`:null}
    ${a==="company"?t`<${Eo} job=${c} setJob=${d} />`:null}
    ${a==="books"?t`<${jo} />`:null}
    ${a==="docs"?t`<${Lo} />`:null}
    ${a==="rules"?t`<${No} />`:null}
    ${a==="scale"?t`<${ya} />`:null}
  </${D}>`}function Po({a:e,roles:n,onClose:a,onDone:s}){let[i,o]=h(e?e.name:""),[c,d]=h(e?e.description:""),[$,l]=h(e?e.leaders||[]:[]),[r,m]=h(""),u=T(r.length>=2?"people.search":null,{q:r},[r]),[v,f]=j(),y=async()=>{await v(()=>C("fiscal.assoc.save",{id:e?e.id:void 0,name:i,description:c,leaders:$.map(w=>({identifier:w.identifier,role:w.role}))}),"Association enregistrée.")&&(s(),a())};return t`<${I} title=${e?`Modifier — ${e.name}`:"Nouvelle association"} onClose=${a} footer=${t`<${p} onClick=${a}>Annuler</${p}><${p} kind="primary" busy=${f} onClick=${y}>Enregistrer</${p}>`}>
    <div class="col" style="gap:10px">
      <${g} label="Nom"><${M} value=${i} maxlength="100" onInput=${w=>o(w.currentTarget.value)} /></${g}>
      <${g} label="Objet (facultatif)"><${K} rows="2" maxlength="500" value=${c} onInput=${w=>d(w.currentTarget.value)} /></${g}>
      <${g} label="Dirigeants" hint="Un don d'une entreprise dont la direction dirige l'association n'est pas déductible.">
        <div class="col" style="gap:6px">
          ${$.map((w,A)=>t`<div class="row"><span class="grow">${w.name}</span>
            <${R} value=${w.role} style="width:180px" onChange=${z=>l($.map((q,S)=>S===A?{...q,role:z.currentTarget.value}:q))} options=${n} />
            <${p} size="sm" kind="ghost" icon="trash" onClick=${()=>l($.filter((z,q)=>q!==A))} /></div>`)}
          <${se} value=${r} onInput=${m} placeholder="Ajouter un citoyen (nom)…" />
          ${r.length>=2&&u.data?t`<div class="list">${u.data.filter(w=>!$.some(A=>A.identifier===w.identifier)).slice(0,6).map(w=>t`<div class="item" onClick=${()=>{l([...$,{identifier:w.identifier,name:w.name,role:n[0]}]),m("")}}>${w.name} <span class="faint">${w.dob||""}</span></div>`)}</div>`:null}
        </div>
      </${g}>
    </div>
  </${I}>`}function Ks(){let e=T("fiscal.assoc.list",{},[]),[n,a]=h(null),[s,i]=h(null),o=T(s?"fiscal.assoc.donations":null,{id:s},[s]),[c]=j();return t`<${D} title="Associations" sub="Bénéficiaires de dons déductibles et leurs dirigeants"
    actions=${e.data&&e.data.canEdit?t`<${p} kind="primary" icon="plus" onClick=${()=>a({})}>Nouvelle association</${p}>`:null}>
    <${_} state=${e}>${d=>t`<div class="col" style="gap:12px">
      <${b} flush><${P} rows=${d.list} selected=${s} onRow=${$=>i($.id)} empty="Aucune association." columns=${[{key:"name",label:"Association",render:$=>t`<b>${$.name}</b>${$.description?t`<div class="faint" style="font-size:11.5px">${$.description}</div>`:null}`},{key:"leaders",label:"Dirigeants",render:$=>($.leaders||[]).length?$.leaders.map(l=>`${l.name} (${l.role})`).join(", "):"—"},{key:"total",label:"Dons reçus",num:!0,render:$=>t`${k($.stats.total)}<div class="faint" style="font-size:11px">${$.stats.donors} entreprise(s)</div>`},{key:"kept",label:"Déduits",num:!0,render:$=>k($.stats.kept)},{key:"active",label:"État",render:$=>$.active?t`<${x} tone="ok">Active</${x}>`:t`<${x}>Inactive</${x}>`},{key:"act",label:"",render:$=>d.canEdit?t`<div class="row" style="gap:4px" onClick=${l=>l.stopPropagation()}>
          <${p} size="sm" kind="ghost" icon="pen" onClick=${()=>a($)} />
          <${p} size="sm" kind="ghost" onClick=${()=>c(()=>C("fiscal.assoc.setActive",{id:$.id,active:!$.active}),$.active?"Association désactivée.":"Association activée.").then(e.reload)}>${$.active?"Désactiver":"Activer"}</${p}>
          <${p} size="sm" kind="ghost" icon="trash" onClick=${async()=>{await U(`Supprimer « ${$.name} » ?`,"Les déclarations passées gardent le nom de l'association.",{danger:!0})&&c(()=>C("fiscal.assoc.remove",{id:$.id}),"Association supprimée.").then(e.reload)}} />
        </div>`:null}]} /></${b}>
      ${s?t`<${b} title="Dons reçus"><${_} state=${o} empty="Aucun don déclaré.">${$=>t`<${P} rows=${$} columns=${[{key:"week",label:"Semaine",render:l=>Ce(l.week)},{key:"job_label",label:"Entreprise"},{key:"donation",label:"Don",num:!0,render:l=>k(l.donation)},{key:"kept",label:"Déduit",num:!0,render:l=>k(l.kept)},{key:"linked",label:"",render:l=>l.linked?t`<${x} tone="warn">Lié à la direction</${x}>`:null}]} />`}</${_}></${b}>`:null}
      ${n?t`<${Po} a=${n.id?n:null} roles=${d.roles} onClose=${()=>a(null)} onDone=${e.reload} />`:null}
    </div>`}</${_}>
  </${D}>`}function qo(){let e=T("fiscal.treasury.overview",{},[]);return t`<${_} state=${e}>${n=>t`<div class="col" style="gap:12px">
    <div class="grid c4">
      <${L} label="Solde de la trésorerie" value=${n.balance===null?"—":k(n.balance)} tone="gold" hint=${`Compte « ${n.treasury} »`} />
      <${L} label="Recettes fiscales (60 j)" value=${k(n.totals.taxIn)} tone="ok" />
      <${L} label="Impôts restant dus" value=${k(n.open.due)} hint=${`${n.open.count} déclaration(s)`} tone=${n.open.due?"warn":""} />
      <${L} label="Subventions versées (60 j)" value=${k(n.totals.subsidies)} hint=${`${n.subsidies.active} en cours · ${k(n.subsidies.weekly)}/sem.`} />
    </div>
    <${b} title="Flux par semaine"><${fe} labels=${n.weeks.map(a=>ht(a.week))} format=${k} series=${[{label:"Impôts encaissés",values:n.weeks.map(a=>a.taxIn)},{label:"Amendes",values:n.weeks.map(a=>a.fines)},{label:"Subventions versées",values:n.weeks.map(a=>a.subsidies)},{label:"Recettes de la ville",values:n.weeks.map(a=>a.externalIn),dashed:!0}]} /></${b}>
    <div class="grid c2" style="align-items:start">
      <${b} title="Répartition (60 jours)"><${et} format=${k} items=${[{label:"Impôts",value:n.totals.taxIn},{label:"Amendes",value:n.totals.fines},{label:"Autres encaissements",value:n.totals.otherIn},{label:"Recettes de la ville",value:n.totals.externalIn},{label:"Subventions",value:-n.totals.subsidies},{label:"Autres décaissements",value:-(n.totals.otherOut+n.totals.externalOut)}]} /></${b}>
      <${b} title=${`Retards et procédures (${n.lateCount})`} flush><${P} rows=${n.late} empty="Aucun retard." columns=${[{key:"job_label",label:"Entreprise"},{key:"week",label:"Semaine",render:a=>ht(a.week)},{key:"due",label:"Dû",num:!0,render:a=>k(a.due)},{key:"f",label:"",render:a=>t`${a.missing?t`<${x} tone="bad">Non déclaré</${x}>`:null}${a.procedure?t` <${x} tone="bad">Procédure</${x}>`:null}${Number(a.redress)?t` <${x} tone="warn">Redressement</${x}>`:null}`}]} /></${b}>
    </div>
    <${b} title="Déclarations par semaine" flush><${P} rowKey="week" rows=${n.weeks.slice().reverse()} columns=${[{key:"week",label:"Semaine",render:a=>Ce(a.week)},{key:"declared",label:"Déclarées",num:!0},{key:"missing",label:"Défauts",num:!0},{key:"paid",label:"Réglées",num:!0},{key:"taxDue",label:"Impôt établi",num:!0,render:a=>k(a.taxDue)},{key:"open",label:"Reste dû",num:!0,render:a=>k(a.open)},{key:"taxIn",label:"Encaissé",num:!0,render:a=>k(a.taxIn)}]} /></${b}>
  </div>`}</${_}>`}function Bo(){let[e,n]=h("60"),[a,s]=h(""),i=T("fiscal.treasury.ledger",{days:Number(e)},[e]);return t`<${_} state=${i}>${o=>{let c=o.list.filter($=>!a||$.kind===a),d=[...new Map(o.list.map($=>[$.kind,$.kindLabel])).entries()];return t`<div class="col" style="gap:12px">
      <div class="row wrap">
        <${R} value=${e} onChange=${$=>n($.currentTarget.value)} options=${[{value:"7",label:"7 jours"},{value:"30",label:"30 jours"},{value:"60",label:"60 jours"},{value:"180",label:"180 jours"}]} />
        <${R} value=${a} onChange=${$=>s($.currentTarget.value)} placeholder="Tous les mouvements" options=${d.map(([$,l])=>({value:$,label:l}))} />
        <span class="muted">Entrées ${k(c.filter($=>$.amount>0).reduce(($,l)=>$+l.amount,0))} · Sorties ${k(c.filter($=>$.amount<0).reduce(($,l)=>$-l.amount,0))}</span>
      </div>
      <${b} flush><${P} rows=${c} maxHeight=${520} empty="Aucun mouvement sur la période." columns=${[{key:"at",label:"Date",render:$=>N($.at)},{key:"kindLabel",label:"Type",render:$=>t`<${x} tone=${$.amount>0?"ok":"warn"}>${$.kindLabel}</${x}>`},{key:"label",label:"Contrepartie"},{key:"detail",label:"Détail",render:$=>t`<span class="muted" style="font-size:12px">${$.detail}</span>`},{key:"amount",label:"Montant",num:!0,render:$=>t`<b class=${$.amount>0?"ok":"bad"}>${$.amount>0?"+":"−"} ${k(Math.abs($.amount))}</b>`}]} /></${b}>
    </div>`}}</${_}>`}function Fo(){let e=T("fiscal.subsidies.list",{},[]),[n,a]=j(),s=async o=>{let c=await U(`Arrêter la subvention ${o.number} ?`,`${o.job_label} ne recevra plus de versement.`,{danger:!0,okLabel:"Arrêter",input:{label:"Motif",required:!0}});c&&await n(()=>C("fiscal.subsidies.stop",{id:o.id,reason:c}),"Subvention arrêtée.")&&e.reload()},i={active:["En cours","ok"],done:["Terminée",""],stopped:["Arrêtée","bad"]};return t`<${_} state=${e}>${o=>t`<div class="col" style="gap:12px">
    <div class="alert">Les subventions sont instruites par le M.C.C.A et <b>validées par le Gouverneur</b> (application Subventions) ; elles sont ensuite versées ici chaque semaine depuis la trésorerie${o.balance!==null?` (solde actuel ${k(o.balance)})`:""}.</div>
    <${b} flush><${P} rows=${o.list} empty="Aucune subvention." columns=${[{key:"number",label:"N°"},{key:"job_label",label:"Entreprise"},{key:"amount",label:"Par semaine",num:!0,render:c=>k(c.amount)},{key:"paid",label:"Versements",render:c=>`${c.paid_weeks}${c.weeks?` / ${c.weeks}`:""}`},{key:"total_paid",label:"Total versé",num:!0,render:c=>k(c.total_paid)},{key:"next",label:"Prochain",render:c=>c.status==="active"?ht(c.next_week):"—"},{key:"status",label:"État",render:c=>t`<${x} tone=${(i[c.status]||[])[1]}>${(i[c.status]||[c.status])[0]}</${x}>${c.last_error&&c.status==="active"?t`<div class="bad" style="font-size:11px">${c.last_error}</div>`:null}`},{key:"act",label:"",render:c=>o.canAdmin&&c.status==="active"?t`<div class="row" style="gap:4px">
        ${c.last_error?t`<${p} size="sm" busy=${a} onClick=${()=>n(()=>C("fiscal.subsidies.retry",{id:c.id}),"Nouvelle tentative lancée.").then(e.reload)}>Relancer</${p}>`:null}
        <${p} size="sm" kind="danger" onClick=${()=>s(c)}>Arrêter</${p}></div>`:null}]} /></${b}>
    <${b} title="Derniers versements" flush><${P} rows=${o.payments} empty="Aucun versement." columns=${[{key:"created_at",label:"Date",render:c=>N(c.paid_at||c.created_at)},{key:"job_label",label:"Entreprise"},{key:"week",label:"Semaine",render:c=>ht(c.week)},{key:"amount",label:"Montant",num:!0,render:c=>k(c.amount)},{key:"status",label:"État",render:c=>t`<${x} tone=${c.status==="paid"?"ok":c.status==="failed"?"bad":"info"}>${c.status==="paid"?"Versé":c.status==="failed"?`Échec : ${c.error||""}`:"En cours"}</${x}>`}]} /></${b}>
  </div>`}</${_}>`}function Js({params:e={}}){let[n,a]=h(e.tab||"overview");return V(()=>{e.tab&&a(e.tab)},[e.tab]),t`<${D} title="Trésorerie & mouvements" sub="Solde de l'État, recettes fiscales, amendes, subventions">
    <${te} value=${n} onChange=${a} tabs=${[{id:"overview",label:"Vue d'ensemble"},{id:"ledger",label:"Registre des mouvements"},{id:"subsidies",label:"Subventions en cours"}]} />
    <div style="height:12px"></div>
    ${n==="overview"?t`<${qo} />`:n==="ledger"?t`<${Bo} />`:t`<${Fo} />`}
  </${D}>`}var ha=["pc","web"];J({id:"business.tax",title:"Impôts",icon:"receipt",group:"business",need:"boss",order:10,component:Ps,size:[1040,700]});J({id:"business.rules",title:"Règles en vigueur",icon:"scale",group:"business",need:"boss",order:30,component:qs,size:[960,640]});J({id:"business.docs",title:"Courriers reçus",icon:"mail",group:"business",need:"boss",order:20,component:Bs,size:[1e3,660]});J({id:"mcca.taxation",title:"Fiscalité",icon:"coins",group:"mcca",need:"mcca.tax",devices:ha,order:20,component:Gs,size:[1180,760]});J({id:"mcca.associations",title:"Associations",icon:"users",group:"mcca",need:["mcca.assoc","mcca.tax"],devices:ha,order:45,component:Ks,size:[1e3,660]});J({id:"mcca.treasury",title:"Trésorerie & mouvements",icon:"bank",group:"mcca",need:"mcca.tax",devices:ha,order:25,component:Js,size:[1140,740]});J({id:"gov.taxsettings",title:"Barème fiscal",icon:"seal",group:"gov",need:"governor",order:30,component:Vs,size:[1040,700]});var je={active:["En activité","ok"],suspended:["Suspendue","warn"],closed:["Fermée","bad"]},Ws={active:["Actif","ok"],expired:["Expiré",""],revoked:["Révoqué","bad"]},ka={pending:["En attente","warn"],accepted:["Accordée","ok"],refused:["Refusée","bad"],cancelled:["Retirée",""]},it={collecting:["Gel en cours","info"],active:["Sous séquestre","gold"],releasing:["Levée en cours","warn"],released:["Levé",""]},Qs={pending:["À traiter","warn"],accepted:["Acceptée","ok"],refused:["Refusée","bad"],cancelled:["Retirée",""]},Ys={pending:["En file","warn"],done:["Envoyée","ok"],failed:["Échec","bad"]},Ge={person:"Particulier",business:"Entreprise"},xa=null;function ot(){let e=T(xa?null:"registry.config",{},[]);return e.data&&(xa=e.data),xa||{statuts:[],sectors:[],durations:[24,48,72,168,336],statusLabels:{},fieldLabels:{},proposable:[]}}var Rt=e=>e>=24&&e%24===0?`${e/24} jour${e/24>1?"s":""}`:`${e} h`;function Ke(e){if(!e||e<=0)return"—";let n=Math.floor(e/36e5);return n>=48?`${Math.floor(n/24)} j restants`:n>=1?`${n} h restantes`:`${Math.max(1,Math.round(e/6e4))} min restantes`}var qe=({tx:e,fr:n})=>t`<span class="row wrap" style="gap:4px">
  ${e?t`<${x} tone="info">Transactions</${x}>`:null}${n?t`<${x} tone="gold">Gel des avoirs</${x}>`:null}</span>`,Et=({w:e})=>t`<${G} status=${e.state} map=${Ws} />`,kt=({title:e,text:n="Visible uniquement avec un mandat DOJ actif."})=>t`<div class="alert warn row" style="gap:8px">
  <${X} name="lock" size=${16} /><div><b>${e}</b><div class="muted" style="font-size:12.5px">${n}</div></div></div>`;function wa({rows:e,maxHeight:n=320}){return t`<${P} maxHeight=${n} rowKey="at" rows=${e} empty="Aucun mouvement sur 30 jours." columns=${[{key:"at",label:"Date",width:"125px",render:a=>N(a.at)},{key:"label",label:"Libellé",render:a=>t`<div>${a.label||"—"}</div>${a.counterparty?t`<div class="faint" style="font-size:11.5px">${a.counterparty}</div>`:null}`},{key:"amount",label:"Montant",num:!0,render:a=>t`<span style=${a.amount<0?"color:var(--bad)":"color:var(--ok)"}>${k(a.amount)}</span>`}]} />`}function _a({rows:e,onRow:n}){return t`<${P} rows=${e} onRow=${n} empty="Aucun mandat." columns=${[{key:"number",label:"N°",render:a=>t`<code class="mono">${a.number}</code>`},{key:"rights",label:"Droits",render:a=>t`<${qe} tx=${a.can_transactions} fr=${a.can_freeze} />`},{key:"judge_name",label:"Juge"},{key:"expires_at",label:"Échéance",render:a=>a.state==="active"?Ke(a.remaining_ms):H(a.expires_at)},{key:"state",label:"État",render:a=>t`<${Et} w=${a} />`}]} />`}var rt=({left:e,right:n})=>t`<div class="split" style="align-items:start">${e}${n}</div>`,Be=({on:e,onClick:n,title:a,sub:s,right:i})=>t`<div class=${ie("item",e&&"on")} onClick=${n}>
  <div class="row between" style="gap:8px"><div class="grow"><div class="ellipsis" style="font-weight:600">${a}</div>${s?t`<div class="faint ellipsis" style="font-size:12px">${s}</div>`:null}</div>${i||null}</div></div>`;function Ca({value:e,onChange:n}){let a=e||{},s=(o,c)=>n({...a,[o]:c}),i=a.docMode||"none";return t`<${g} label="Document du mandat">
    <div class="col" style="gap:6px">
      <${R} value=${i} onChange=${o=>s("docMode",o.currentTarget.value)} options=${[{value:"none",label:"Aucun document"},{value:"text",label:"Rédiger le texte ici"},{value:"url",label:"Lien Google Docs"}]} />
      ${i==="url"?t`<${M} value=${a.docUrl||""} maxLength=${500} placeholder="https://docs.google.com/document/d/…" onInput=${o=>s("docUrl",o.currentTarget.value)} />`:null}
      ${i==="text"?t`<${K} rows=${10} value=${a.docBody||""} maxLength=${2e4} placeholder="Texte intégral du mandat…" onInput=${o=>s("docBody",o.currentTarget.value)} />`:null}
    </div>
  </${g}>`}var Aa=e=>!!e&&(e.docMode==="url"&&!/^https:\/\/(docs|drive)\.google\.com\//i.test(e.docUrl||"")||e.docMode==="text"&&(e.docBody||"").trim().length<10);function Ta({w:e}){return e.doc_mode==="url"&&e.doc_url?t`<div style="margin-top:10px"><a class="btn sm" href=${e.doc_url} target="_blank" rel="noopener"><${X} name="doc" /> Ouvrir le document (Google Docs)</a> <span class="faint mono" style="font-size:11px">${e.doc_url}</span></div>`:e.doc_mode==="text"&&e.doc_body?t`<div style="margin-top:10px"><h4 style="margin:0 0 4px">Texte du mandat</h4><div class="card" style="white-space:pre-wrap;padding:10px">${e.doc_body}</div></div>`:null}function Yt({mode:e,target:n,onClose:a,onDone:s}){let i=ot(),[o,c]=h(n?n.type:"business"),[d,$]=h(""),[l,r]=h(n||null),[m,u]=h(!1),[v,f]=h(!1),[y,w]=h(String((i.durations||[])[0]||24)),[A,z]=h(""),[q,S]=h(""),[B,Q]=h(""),[Y,ve]=h({docMode:"none"}),[ce,Z]=j(),be=T(l?null:"warrants.targets",{type:o,q:d},[o,d,!!l]),Qe=e==="request"?20:5,Vt=async()=>{let E=await ce(()=>C(e==="request"?"warrants.request":"warrants.create",{targetType:l.type||o,targetId:l.id,transactions:m,freeze:v,hours:Number(y),reason:A,reference:q,investigationId:B.trim()||void 0,...Y}),e==="request"?"Demande transmise aux magistrats.":"Mandat délivré.");E&&(s&&s(E),a())};return t`<${I} wide title=${e==="request"?"Demande de mandat":"Délivrer un mandat"} onClose=${a} footer=${t`
    <${p} onClick=${a}>Annuler</${p}>
    <${p} kind="primary" icon=${e==="request"?"send":"gavel"} busy=${Z} disabled=${!l||!m&&!v||A.trim().length<Qe||Aa(Y)} onClick=${Vt}>${e==="request"?"Envoyer la demande":"Délivrer le mandat"}</${p}>`}>
    <div class="grid c2">
      <${g} label="Cible">
        ${l?t`<div class="row between alert info"><span><b>${l.label}</b> <span class="faint">· ${Ge[l.type||o]}</span></span>
          ${n?null:t`<${p} size="sm" kind="ghost" icon="x" onClick=${()=>r(null)}>Changer</${p}>`}</div>`:t`<div class="col" style="gap:6px">
          <${R} value=${o} onChange=${E=>c(E.currentTarget.value)} options=${[{value:"business",label:"Entreprise"},{value:"person",label:"Particulier"}]} />
          <${se} value=${d} onInput=${$} placeholder=${o==="person"?"Nom, prénom (2 lettres min.)…":"Nom de l'entreprise…"} />
          <div class="list card flush" style="max-height:170px;overflow:auto">
            ${(be.data||[]).map(E=>t`<div class="item" onClick=${()=>r({...E,type:o})}><b>${E.label}</b> <span class="faint" style="font-size:12px">${E.sub}</span></div>`)}
            ${be.data&&!be.data.length?t`<div class="faint" style="padding:10px">Aucun résultat.</div>`:null}
          </div></div>`}
      </${g}>
      <div class="col">
        <${g} label="Droits ${e==="request"?"demandés":"accordés"}">
          <div class="col" style="gap:6px">
            <${ne} label="Consultation des mouvements bancaires" checked=${m} onChange=${u} />
            <${ne} label="Gel et mise sous séquestre des avoirs" checked=${v} onChange=${f} />
          </div>
        </${g}>
        <${g} label="Durée"><${R} value=${y} onChange=${E=>w(E.currentTarget.value)} options=${(i.durations||[]).map(E=>({value:String(E),label:Rt(E)}))} /></${g}>
      </div>
    </div>
    <${g} label=${e==="request"?"Exposé des motifs":"Motif"} hint=${`${A.trim().length} caractère(s) — ${Qe} minimum.`}>
      <${K} value=${A} onInput=${E=>z(E.currentTarget.value)} placeholder=${e==="request"?"Faits constatés, éléments de l'enquête, nécessité de la mesure…":"Motif de la décision"} />
    </${g}>
    <div class="grid c2">
      <${g} label="Référence (facultatif)"><${M} value=${q} maxLength=${60} onInput=${E=>S(E.currentTarget.value)} placeholder="N° de procédure, PV…" /></${g}>
      <${g} label="Enquête liée (facultatif)" hint="Identifiant de l'enquête M.C.C.A."><${M} value=${B} maxLength=${26} onInput=${E=>Q(E.currentTarget.value)} /></${g}>
    </div>
    <${Ca} value=${Y} onChange=${ve} />
  </${I}>`}var Oo={declared:["Déclarée","info"],paying:["Paiement en cours","warn"],paid:["Payée","ok"],reset:["Annulée",""]};function Xs({params:e={},session:n,open:a}){let[s,i]=h(e.tab||(e.identifier?"people":"companies")),o=T("registry.proposals",{status:"pending"},[]);return V(()=>{e.tab&&i(e.tab)},[e._t]),t`<${D} title="Registre des entreprises & fiches" sub="Registre officiel, fiches entreprises et particuliers. Toute consultation est journalisée.">
    <${te} value=${s} onChange=${i} tabs=${[{id:"companies",label:"Entreprises"},{id:"people",label:"Particuliers"},{id:"proposals",label:"Corrections proposées",count:(o.data||[]).length}]} />
    ${s==="companies"?t`<${Vo} initialJob=${e.job} session=${n} open=${a} />`:null}
    ${s==="people"?t`<${Jo} initial=${e.identifier} session=${n} open=${a} />`:null}
    ${s==="proposals"?t`<${Ko} session=${n} onChange=${o.reload} />`:null}
  </${D}>`}function Vo({initialJob:e,session:n,open:a}){let s=ot(),[i,o]=h(""),[c,d]=h(""),[$,l]=h(""),[r,m]=h(""),[u,v]=h(e||null),f=T("registry.companies",{q:i,statut:c,sector:$,status:r},[i,c,$,r]);return t`<${rt}
    left=${t`<${b} flush>
      <div class="col" style="padding:10px;gap:6px">
        <${se} value=${i} onInput=${o} placeholder="Nom, métier, avocat, téléphone…" />
        <div class="row" style="gap:6px">
          <${R} value=${c} onChange=${y=>d(y.currentTarget.value)} placeholder="Tous statuts" options=${s.statuts} />
          <${R} value=${$} onChange=${y=>l(y.currentTarget.value)} placeholder="Tous secteurs" options=${s.sectors.map(y=>({value:y.id,label:y.label}))} />
        </div>
        <${R} value=${r} onChange=${y=>m(y.currentTarget.value)} placeholder="Toutes situations" options=${Object.entries(je).map(([y,w])=>({value:y,label:w[0]}))} />
      </div>
      <${_} state=${f}>${y=>y.length?t`<div class="list" style="max-height:520px;overflow:auto">${y.map(w=>t`<${Be} key=${w.job} on=${w.job===u} onClick=${()=>v(w.job)}
        title=${w.label} sub=${`${w.statut||"—"} · ${w.sectorLabel}`}
        right=${t`<span class="row" style="gap:4px">${w.seized?t`<${x} tone="gold">Séquestre</${x}>`:null}${w.warrant?t`<${x} tone="info">Mandat</${x}>`:null}${w.proposals?t`<${x} tone="warn">${w.proposals}</${x}>`:null}${w.status!=="active"?t`<${G} status=${w.status} map=${je} />`:null}</span>`} />`)}</div>`:t`<${F} text="Aucune entreprise." />`}</${_}>
    </${b}>`}
    right=${u?t`<${Uo} key=${u} job=${u} session=${n} open=${a} onChanged=${f.reload} />`:t`<${b}><${F} icon="building" text="Sélectionnez une entreprise." /></${b}>`} />`}function Uo({job:e,session:n,open:a,onChanged:s}){let i=T("registry.company",{job:e},[e]),[o,c]=h("fiche"),[d,$]=h(!1),[l,r]=h(!1);if(i.loading&&!i.data)return t`<${b}><${De} /></${b}>`;if(i.error)return t`<${tt} error=${i.error} onRetry=${i.reload} />`;let m=i.data,u=m.company,v=()=>{i.reload(),s&&s()};return t`<div class="col">
    <${b} title=${t`${u.label} <span class="faint mono" style="font-size:11px;text-transform:none">${u.job}</span>`} actions=${t`
      <${G} status=${u.status} map=${je} />
      <${Ie} kind="company_public" refId=${u.job} />
      ${m.canEdit?t`<${p} size="sm" icon="pen" onClick=${()=>$(!0)}>Modifier</${p}>`:null}`}>
      <div class="grid c4">
        <${L} label="Statut juridique" value=${t`<span style="font-size:15px">${u.statut||"—"}</span>`} />
        <${L} label="Secteur" value=${t`<span style="font-size:15px">${m.public.sectorLabel}</span>`} />
        <${L} label="Employés" value=${m.esx?m.esx.employees:"—"} />
        <${L} label="Compte société" value=${m.society!==void 0?k(m.society):"🔒"} tone=${m.seizure?"warn":""} hint=${m.seizure?"Sous séquestre":""} />
      </div>
    </${b}>
    ${m.warrant?t`<div class="alert info row" style="gap:8px"><b>Mandat actif</b><${qe} tx=${m.warrant.transactions} fr=${m.warrant.freeze} /></div>`:null}
    <${te} value=${o} onChange=${c} tabs=${[{id:"fiche",label:"Fiche"},{id:"staff",label:"Employés"},{id:"finance",label:"Finances"},{id:"legal",label:"Mandats & séquestre",count:m.warrants.filter(f=>f.state==="active").length},{id:"proposals",label:"Corrections",count:m.proposals.filter(f=>f.status==="pending").length}]} />
    ${o==="fiche"?t`<div class="grid c2">
      <${b} title="Identification">
        <${ae} items=${[["Raison sociale",u.label],["Métier ESX",t`<code class="mono">${u.job}</code>`],["Statut juridique",u.statut||"—"],["Secteur",m.public.sectorLabel],["Date d'enregistrement",H(u.registered_at)],["Situation",t`<${G} status=${u.status} map=${je} />`],u.meta&&u.meta.owner?["Dirigeant déclaré",u.meta.owner.name||u.meta.owner.identifier]:null,["Avocat désigné",u.lawyer||"—"],["Adresse",u.address||"—"],["Téléphone de l'entreprise",u.phone||"—"],["Téléphone du patron",u.boss_phone||"—"]]} />
      </${b}>
      <div class="col">
        <${b} title="Compte rendu public" actions=${t`<span class="faint" style="font-size:11.5px">Visible du public et projetable</span>`}>
          ${u.public_note?t`<div style="white-space:pre-wrap">${u.public_note}</div>`:t`<div class="faint">Aucun compte rendu public.</div>`}
        </${b}>
        <${b} title="Livre de comptes">
          <${ae} items=${[["Lien",u.book_url?t`<${ue} href=${u.book_url}>Ouvrir le livre</${ue}>`:"—"],["Identifiant",u.book_login||"—"],["Mot de passe",u.book_password?t`<code class="mono">${u.book_password}</code>`:"—"]]} />
        </${b}>
        ${u.meta&&(u.meta.cases||u.meta.statusHistory||u.meta.legacy_notes)?t`<${b} title="Historique">
          <div class="timeline">
            ${(u.meta.cases||[]).map(f=>t`<div class="ev gold"><b>${f.type==="company_takeover"?"Reprise":"Création"}</b> — dossier ${f.number}<div class="faint" style="font-size:12px">${H(f.at)}</div></div>`)}
            ${(u.meta.statusHistory||[]).map(f=>t`<div class="ev ${f.to==="active"?"ok":"bad"}">${je[f.to]?je[f.to][0]:f.to} — ${f.by}<div class="faint" style="font-size:12px">${N(f.at)}${f.reason?" · "+f.reason:""}</div></div>`)}
            ${u.meta.legacy_notes?t`<div class="ev">Notes reprises de l'ancien registre (internes)<div class="muted" style="font-size:12px;white-space:pre-wrap">${u.meta.legacy_notes}</div></div>`:null}
          </div>
        </${b}>`:null}
      </div>
    </div>`:null}
    ${o==="staff"?t`<${b} flush>${m.employees?t`<${P} rowKey="identifier" rows=${m.employees} empty="Aucun employé." columns=${[{key:"name",label:"Nom",render:f=>t`${f.name} ${f.boss?t`<${x} tone="gold">Direction</${x}>`:null}`},{key:"gradeLabel",label:"Grade"},{key:"phone",label:"Téléphone",render:f=>f.phone||"—"}]} />`:t`<div style="padding:12px">${m.locks.employees?t`<${kt} title="Liste des employés" />`:t`<${F} text="Liste des employés non communiquée par Orion (contrôle sur place)." />`}</div>`}</${b}>`:null}
    ${o==="finance"?t`<div class="col">
      <${b} title="Déclarations récentes" flush>${m.declarations.length?t`<${P} rows=${m.declarations} columns=${[{key:"week",label:"Semaine",render:f=>H(f.week)},{key:"revenue",label:"Chiffre d'affaires",num:!0,render:f=>k(f.revenue)},{key:"charges",label:"Charges",num:!0,render:f=>k(f.charges)},{key:"tax",label:"Impôt",num:!0,render:f=>k(f.tax+(f.surcharge||0))},{key:"status",label:"État",render:f=>f.missing?t`<${x} tone="bad">Non déclarée</${x}>`:t`<${G} status=${f.status} map=${Oo} />`}]} />`:t`<${F} text="Aucune déclaration enregistrée." />`}</${b}>
      <${b} title="Mouvements bancaires (30 jours)" flush>
        ${m.transactions?t`<${wa} rows=${m.transactions} />`:t`<div style="padding:12px">${m.locks.transactions?t`<${kt} title="Mouvements bancaires" text="Mandat « transactions » requis." />`:t`<${F} text="Non disponible." />`}</div>`}
      </${b}>
      ${m.locks.vehicles?t`<${kt} title="Véhicules de l'entreprise" text="Sous mandat : consultation sur place ou via le registre du véhicule." />`:null}
    </div>`:null}
    ${o==="legal"?t`<div class="col">
      <${b} title="Mandats" flush actions=${le(n.role,"mcca")?t`<${p} size="sm" icon="gavel" onClick=${()=>r(!0)}>Demander un mandat</${p}>`:null}>
        <${_a} rows=${m.warrants} onRow=${f=>a&&a("justice.warrants",{id:f.id})} />
      </${b}>
      <${b} title="Séquestre">${m.seizure?t`<div class="col">
        <div class="row between"><${G} status=${m.seizure.status} map=${it} /><b style="font-size:18px">${k(m.seizure.total)}</b></div>
        <div class="faint" style="font-size:12.5px">Posé par ${m.seizure.agent_name} le ${N(m.seizure.created_at)}</div>
        ${m.canFreeze&&n.device==="pc"?t`<div class="row end"><${p} size="sm" icon="lock" onClick=${()=>a("mcca.seizures",{id:m.seizure.id})}>Ouvrir le séquestre</${p}></div>`:null}
      </div>`:t`<div class="faint">Aucun séquestre en cours.</div>`}</${b}>
    </div>`:null}
    ${o==="proposals"?t`<${b} flush><${Sa} rows=${m.proposals} canDecide=${m.canEdit} onChange=${v} /></${b}>`:null}
    ${d?t`<${Go} company=${u} onClose=${()=>$(!1)} onDone=${v} />`:null}
    ${l?t`<${Yt} mode="request" target=${{type:"business",id:u.job,label:u.label}} onClose=${()=>r(!1)} onDone=${v} />`:null}
  </div>`}var Ho=e=>{if(!e)return"";let n=new Date(Number(e));return`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,"0")}-${String(n.getDate()).padStart(2,"0")}`};function Go({company:e,onClose:n,onDone:a}){let s=ot(),[i,o]=h({statut:e.statut||"",sector:e.sector||"",status:e.status,lawyer:e.lawyer||"",address:e.address||"",phone:e.phone||"",boss_phone:e.boss_phone||"",public_note:e.public_note||"",registered_at:Ho(e.registered_at),reason:""}),[c,d]=j(),$=r=>m=>o({...i,[r]:m.currentTarget.value}),l=async()=>{await c(()=>C("registry.update",{job:e.job,...i}),"Fiche mise à jour.")&&(a(),n())};return t`<${I} wide title=${`Modifier la fiche — ${e.label}`} onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}><${p} kind="primary" busy=${d} onClick=${l}>Enregistrer</${p}>`}>
    <div class="grid c3">
      <${g} label="Statut juridique"><${R} value=${i.statut} onChange=${$("statut")} placeholder="—" options=${s.statuts} /></${g}>
      <${g} label="Secteur d'activité"><${R} value=${i.sector} onChange=${$("sector")} options=${s.sectors.map(r=>({value:r.id,label:r.label}))} /></${g}>
      <${g} label="Situation"><${R} value=${i.status} onChange=${$("status")} options=${Object.entries(je).map(([r,m])=>({value:r,label:m[0]}))} /></${g}>
    </div>
    ${i.status!==e.status&&i.status!=="active"?t`<${g} label="Motif (obligatoire)"><${M} value=${i.reason} onInput=${$("reason")} placeholder="Motif de la suspension / fermeture" /></${g}>`:null}
    <div class="grid c2">
      <${g} label="Avocat désigné"><${M} value=${i.lawyer} maxLength=${150} onInput=${$("lawyer")} /></${g}>
      <${g} label="Date d'enregistrement"><${M} type="date" value=${i.registered_at} onInput=${$("registered_at")} /></${g}>
      <${g} label="Adresse"><${M} value=${i.address} maxLength=${200} onInput=${$("address")} /></${g}>
      <div class="grid c2">
        <${g} label="Tél. entreprise"><${M} value=${i.phone} onInput=${$("phone")} /></${g}>
        <${g} label="Tél. patron"><${M} value=${i.boss_phone} onInput=${$("boss_phone")} /></${g}>
      </div>
    </div>
    <${g} label="Compte rendu public" hint="Visible de tous (annuaire, 2ᵉ écran). Aucune information d'enquête."><${K} value=${i.public_note} maxLength=${1e3} onInput=${$("public_note")} /></${g}>
  </${I}>`}function Sa({rows:e,canDecide:n,onChange:a,showCompany:s}){let i=ot(),[o,c]=j(),d=r=>(i.fieldLabels||{})[r]||r,$=(r,m)=>r==="sector"&&(i.sectors.find(u=>u.id===m)||{}).label||m,l=async(r,m)=>{let u=m?await U("Accepter la correction ?",`La fiche ${r.job_label} sera mise à jour.`,{okLabel:"Accepter",input:{label:"Commentaire (facultatif)"}}):await U("Refuser la correction","",{danger:!0,okLabel:"Refuser",input:{label:"Motif du refus",required:!0}});if(u===null||u===!1)return;await o(()=>C("registry.proposals.decide",{id:r.id,accept:m,decision:u||""}),m?"Correction appliquée.":"Correction refusée.")&&a&&a()};return e.length?t`<div class="list">${e.map(r=>t`<div class="item" style="cursor:default" key=${r.id}>
    <div class="row between"><div><b>${s?r.job_label+" — ":""}${r.proposer_name}</b> <span class="faint" style="font-size:12px">${pe(r.created_at)}</span></div><${G} status=${r.status} map=${Qs} /></div>
    <table class="table" style="margin:6px 0"><tbody>${Object.entries(r.changes||{}).map(([m,u])=>t`<tr><td class="muted" style="width:34%">${d(m)}</td>
      <td><s class="faint">${$(m,(r.previous||{})[m])||"—"}</s> → <b>${$(m,u)||"—"}</b></td></tr>`)}</tbody></table>
    ${r.message?t`<div class="muted" style="font-size:12.5px;white-space:pre-wrap">« ${r.message} »</div>`:null}
    ${r.decision?t`<div class="faint" style="font-size:12px">Décision de ${r.decided_name||"—"} : ${r.decision}</div>`:null}
    ${n&&r.status==="pending"?t`<div class="row end" style="margin-top:6px"><${p} size="sm" kind="danger" busy=${c} onClick=${()=>l(r,!1)}>Refuser</${p}><${p} size="sm" kind="primary" icon="check" busy=${c} onClick=${()=>l(r,!0)}>Accepter</${p}></div>`:null}
  </div>`)}</div>`:t`<${F} text="Aucune proposition de correction." />`}function Ko({session:e,onChange:n}){let[a,s]=h("pending"),i=T("registry.proposals",{status:a},[a]);return t`<${b} flush title="Corrections proposées par les patrons" actions=${t`<${R} value=${a} onChange=${o=>s(o.currentTarget.value)} options=${[{value:"pending",label:"À traiter"},{value:"all",label:"Toutes"}]} />`}>
    <${_} state=${i}>${o=>t`<${Sa} rows=${o} showCompany canDecide=${le(e.role,"mcca.tax")} onChange=${()=>{i.reload(),n&&n()}} />`}</${_}>
  </${b}>`}function Jo({initial:e,session:n,open:a}){let[s,i]=h(""),[o,c]=h(e||null),d=T(s.trim().length>=2?"registry.people":null,{q:s.trim()},[s]);return t`<${rt}
    left=${t`<${b} flush>
      <div style="padding:10px"><${se} value=${s} onInput=${i} placeholder="Nom, prénom, identifiant (2 lettres min.)" /></div>
      ${s.trim().length<2?t`<${F} icon="user" text="Recherchez une personne." />`:t`<${_} state=${d}>${$=>$.length?t`<div class="list" style="max-height:520px;overflow:auto">${$.map(l=>t`<${Be} key=${l.identifier} on=${l.identifier===o} onClick=${()=>c(l.identifier)} title=${l.name} sub=${`${l.jobLabel||"—"}${l.dob?" · né(e) le "+l.dob:""}`} />`)}</div>`:t`<${F} text="Aucun résultat." />`}</${_}>`}
    </${b}>`}
    right=${o?t`<${Wo} key=${o} identifier=${o} session=${n} open=${a} />`:t`<${b}><${F} icon="user" text="Sélectionnez une personne." /></${b}>`} />`}function Wo({identifier:e,session:n,open:a}){let s=T("registry.person",{identifier:e},[e]),[i,o]=h(!1);if(s.loading&&!s.data)return t`<${b}><${De} /></${b}>`;if(s.error)return t`<${tt} error=${s.error} onRetry=${s.reload} />`;let c=s.data,d=c.identity;return t`<div class="col">
    <${b} title=${c.name} actions=${t`${c.warrant?t`<${qe} tx=${c.warrant.transactions} fr=${c.warrant.freeze} />`:t`<${x}>Sans mandat</${x}>`}
      <${p} size="sm" icon="gavel" onClick=${()=>o(!0)}>Demander un mandat</${p}>`}>
      ${d?t`<${ae} items=${[["Nom",`${d.firstname} ${d.lastname}`],["Date de naissance",d.dob||"—"],["Sexe",d.sex==="m"?"Homme":d.sex==="f"?"Femme":d.sex||"—"],["Téléphone",d.phone||"—"],["Emploi",`${d.jobLabel||"—"}${d.grade?" — "+d.grade:""}`],["Identifiant",t`<code class="mono" style="font-size:11.5px">${c.identifier}</code>`]]} />`:t`<${kt} title="Identité" />`}
    </${b}>
    <div class="grid c2">
      <${b} title="Solde bancaire">${c.bank!==void 0?t`<div style="font-size:22px;font-weight:700">${k(c.bank)}</div>`:c.locks.balance?t`<${kt} title="Solde" />`:t`<div class="faint">Non communiqué.</div>`}</${b}>
      <${b} title="Séquestre">${c.seizure?t`<div class="row between"><${G} status=${c.seizure.status} map=${it} /><b>${k(c.seizure.total)}</b></div>`:t`<div class="faint">Aucun séquestre en cours.</div>`}</${b}>
    </div>
    <${b} title="Mouvements bancaires (30 jours)" flush>${c.transactions?t`<${wa} rows=${c.transactions} />`:t`<div style="padding:12px">${c.locks.transactions?t`<${kt} title="Mouvements bancaires" text="Mandat « transactions » requis." />`:t`<${F} text="Non disponible." />`}</div>`}</${b}>
    <${b} title="Mandats" flush><${_a} rows=${c.warrants} onRow=${$=>a&&a("justice.warrants",{id:$.id})} /></${b}>
    <div class="faint" style="font-size:12px">Véhicules : jamais communiqués par Orion (enquête de terrain).</div>
    ${i?t`<${Yt} mode="request" target=${{type:"person",id:c.identifier,label:c.name}} onClose=${()=>o(!1)} onDone=${s.reload} />`:null}
  </div>`}function Zs(){let[e,n]=h(""),[a,s]=h(null),i=T("registry.companies",{q:e},[e]),o=T(a?"registry.lookup":null,{job:a},[a]);return a?t`<${D} title="Business Lookup" actions=${t`<${p} icon="back" onClick=${()=>s(null)}>Retour</${p}>`}>
      <${_} state=${o}>${c=>t`<div class="col">
        <${b} title=${c.label} actions=${t`<${G} status=${c.status} map=${je} />`}>
          <${ae} items=${[["Statut juridique",c.statut||"—"],["Secteur",c.sectorLabel],["Adresse",c.address||"—"],["Avocat",c.lawyer||"—"],["Téléphone",c.phone||"—"],["Tél. patron",c.boss_phone||"—"],["Employés",c.employees??"—"],["Enregistrée le",H(c.registered_at)]]} />
        </${b}>
        <div class="grid c2">
          <${b} title="Direction">${c.bosses.length?t`<div class="list">${c.bosses.map(d=>t`<div class="item" style="cursor:default"><b>${d.name}</b> <span class="faint">· ${d.grade}</span><div class="faint" style="font-size:12px">${d.phone||"—"}</div></div>`)}</div>`:t`<div class="faint">Aucun dirigeant en poste.</div>`}</${b}>
          <${b} title="Situation judiciaire">
            <div class="col" style="gap:6px">
              ${c.warrant?t`<div class="row between"><span>Mandat actif</span><${qe} tx=${c.warrant.transactions} fr=${c.warrant.freeze} /></div><div class="faint" style="font-size:12px">${Ke(c.warrant.expires_at-Date.now())}</div>`:t`<div class="faint">Aucun mandat actif.</div>`}
              ${c.seized?t`<${x} tone="gold">Avoirs sous séquestre</${x}>`:null}
            </div>
          </${b}>
        </div>
        ${c.public_note?t`<${b} title="Compte rendu public"><div style="white-space:pre-wrap">${c.public_note}</div></${b}>`:null}
        <div class="faint" style="font-size:12px">Fiche complète (finances, employés, mandats) : poste Orion OS ou site M.C.C.A.</div>
      </div>`}</${_}>
    </${D}>`:t`<${D} title="Business Lookup" sub="Recherche d'entreprise — lecture seule.">
    <${se} value=${e} onInput=${n} placeholder="Nom de l'entreprise, téléphone…" />
    <${b} flush><${_} state=${i}>${c=>c.length?t`<div class="list">${c.map(d=>t`<${Be} key=${d.job} onClick=${()=>s(d.job)} title=${d.label} sub=${`${d.statut||"—"} · ${d.sectorLabel}${d.phone?" · "+d.phone:""}`}
      right=${t`<span class="row" style="gap:4px">${d.warrant?t`<${x} tone="info">Mandat</${x}>`:null}<${G} status=${d.status} map=${je} /></span>`} />`)}</div>`:t`<${F} text="Aucune entreprise." />`}</${_}></${b}>
  </${D}>`}function ei({session:e}){let n=T("business.registry.mine",{},[]),[a,s]=h(!1),[i,o]=h(!1),[c,d]=j();return t`<${D} title="Ma fiche au registre" sub="Informations officielles de votre entreprise auprès du M.C.C.A.">
    <${_} state=${n}>${$=>{let l=$.company;return l?t`<div class="col">
        <${b} title=${l.label} actions=${t`<${G} status=${l.status} map=${je} />${l.status!=="closed"?t`<${p} size="sm" kind="primary" icon="pen" disabled=${!!$.pending} onClick=${()=>s(!0)}>Proposer une correction</${p}>`:null}`}>
          <${ae} items=${[["Statut juridique",l.statut||"—"],["Secteur d'activité",l.sectorLabel],["Date d'enregistrement",H(l.registered_at)],["Avocat désigné",l.lawyer||"—"],["Adresse",l.address||"—"],["Téléphone de l'entreprise",l.phone||"—"],["Téléphone du patron",l.boss_phone||"—"]]} />
          ${l.public_note?t`<div class="alert" style="margin-top:10px;white-space:pre-wrap"><b>Compte rendu public</b><br />${l.public_note}</div>`:null}
        </${b}>
        ${$.pending?t`<div class="alert warn row between"><span>Une correction est en attente de validation par le M.C.C.A (${pe($.pending.created_at)}).</span>
          <${p} size="sm" busy=${d} onClick=${async()=>{await c(()=>C("business.registry.cancel",{id:$.pending.id}),"Proposition retirée.")&&n.reload()}}>Retirer</${p}></div>`:null}
        <${b} title="Livre de comptes" actions=${t`<${p} size="sm" icon="link" onClick=${()=>o(!0)}>${l.book_url?"Modifier":"Renseigner"}</${p}>`}>
          <${ae} items=${[["Lien",l.book_url?t`<${ue} href=${l.book_url}>Ouvrir</${ue}>`:"Non renseigné"],["Identifiant",l.book_login||"—"],["Mot de passe",l.hasBookPassword?"Enregistré":"—"]]} />
        </${b}>
        <${b} title="Historique des corrections" flush><${Sa} rows=${$.proposals} /></${b}>
        ${a?t`<${Qo} company=${l} onClose=${()=>s(!1)} onDone=${n.reload} />`:null}
        ${i?t`<${Yo} company=${l} onClose=${()=>o(!1)} onDone=${n.reload} />`:null}
      </div>`:t`<${b}><${F} icon="building" text="La fiche de votre entreprise est en cours de création au registre." /></${b}>`}}</${_}>
  </${D}>`}function Qo({company:e,onClose:n,onDone:a}){let s=ot(),[i,o]=h({statut:e.statut||"",sector:e.sector||"",lawyer:e.lawyer||"",address:e.address||"",phone:e.phone||"",boss_phone:e.boss_phone||"",public_note:e.public_note||""}),[c,d]=h(""),[$,l]=j(),r=v=>f=>o({...i,[v]:f.currentTarget.value}),m=Object.fromEntries(Object.entries(i).filter(([v,f])=>String(f)!==String(e[v]??""))),u=async()=>{await $(()=>C("business.registry.propose",{changes:m,message:c}),"Proposition envoyée au M.C.C.A.")&&(a(),n())};return t`<${I} wide title="Proposer une correction" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" icon="send" busy=${l} disabled=${!Object.keys(m).length} onClick=${u}>Envoyer (${Object.keys(m).length} champ${Object.keys(m).length>1?"s":""})</${p}>`}>
    <div class="alert info">Modifiez les champs à corriger. Un agent du M.C.C.A validera votre proposition.</div>
    <div class="grid c2">
      <${g} label="Statut juridique"><${R} value=${i.statut} onChange=${r("statut")} placeholder="—" options=${s.statuts} /></${g}>
      <${g} label="Secteur d'activité"><${R} value=${i.sector} onChange=${r("sector")} options=${s.sectors.map(v=>({value:v.id,label:v.label}))} /></${g}>
      <${g} label="Avocat désigné"><${M} value=${i.lawyer} maxLength=${150} onInput=${r("lawyer")} /></${g}>
      <${g} label="Adresse"><${M} value=${i.address} maxLength=${200} onInput=${r("address")} /></${g}>
      <${g} label="Téléphone de l'entreprise"><${M} value=${i.phone} onInput=${r("phone")} /></${g}>
      <${g} label="Téléphone du patron"><${M} value=${i.boss_phone} onInput=${r("boss_phone")} /></${g}>
    </div>
    <${g} label="Compte rendu public"><${K} value=${i.public_note} maxLength=${1e3} onInput=${r("public_note")} /></${g}>
    <${g} label="Message au M.C.C.A (facultatif)"><${K} value=${c} maxLength=${1e3} onInput=${v=>d(v.currentTarget.value)} placeholder="Justification, pièces disponibles…" /></${g}>
  </${I}>`}function Yo({company:e,onClose:n,onDone:a}){let[s,i]=h(e.book_url||""),[o,c]=h(e.book_login||""),[d,$]=h(""),[l,r]=j();return t`<${I} title="Livre de comptes" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}><${p} kind="primary" busy=${r} onClick=${async()=>{await l(()=>C("business.registry.setBook",{url:s,login:o,password:d}),"Livre de comptes enregistré.")&&(a(),n())}}>Enregistrer</${p}>`}>
    <${g} label="Lien Google Sheets" hint="https://docs.google.com/spreadsheets/… — laisser vide pour retirer."><${M} value=${s} onInput=${u=>i(u.currentTarget.value)} /></${g}>
    <${g} label="Identifiant (facultatif)"><${M} value=${o} maxLength=${100} onInput=${u=>c(u.currentTarget.value)} /></${g}>
    <${g} label="Mot de passe (facultatif)" hint=${e.hasBookPassword?"Laisser vide pour conserver le mot de passe actuel.":""}><${M} type="password" value=${d} maxLength=${200} onInput=${u=>$(u.currentTarget.value)} /></${g}>
  </${I}>`}function ti({params:e={},session:n,open:a}){let s=le(n.role,"judge"),i=le(n.role,"mcca"),[o,c]=h(e.tab||"warrants"),[d,$]=h(null),[l,r]=h(0),m=T("warrants.requests",{status:"pending"},[l]);return V(()=>{e.tab?c(e.tab):e.id&&c("warrants")},[e._t]),t`<${D} title="Mandats DOJ" sub=${s?"Délivrance, décisions et révocations — Department of Justice.":"Demandes de mandat et suivi des mandats délivrés."}
    actions=${t`${i?t`<${p} icon="send" onClick=${()=>$("request")}>Demander un mandat</${p}>`:null}
      ${s?t`<${p} kind="primary" icon="gavel" onClick=${()=>$("create")}>Délivrer un mandat</${p}>`:null}`}>
    <${te} value=${o} onChange=${c} tabs=${[{id:"warrants",label:"Mandats"},{id:"requests",label:"Demandes",count:(m.data||[]).length}]} />
    ${o==="warrants"?t`<${Xo} key=${"w"+l} initial=${e.tab?null:e.id} session=${n} open=${a} />`:t`<${er} key=${"r"+l} initial=${e.tab==="requests"?e.id:null} session=${n} onChange=${()=>r(l+1)} />`}
    ${d?t`<${Yt} mode=${d} onClose=${()=>$(null)} onDone=${()=>{r(l+1),c(d==="request"?"requests":"warrants")}} />`:null}
  </${D}>`}function Xo({initial:e,session:n,open:a}){let[s,i]=h(e?"all":"active"),[o,c]=h(""),[d,$]=h(e||null),l=T("warrants.list",{filter:s,q:o},[s,o]);return t`<${rt}
    left=${t`<${b} flush>
      <div class="col" style="padding:10px;gap:6px">
        <${se} value=${o} onInput=${c} placeholder="Cible, n°, référence, juge…" />
        <${R} value=${s} onChange=${r=>i(r.currentTarget.value)} options=${[{value:"active",label:"Actifs"},{value:"expired",label:"Expirés"},{value:"revoked",label:"Révoqués"},{value:"all",label:"Tous"}]} />
      </div>
      <${_} state=${l}>${r=>r.length?t`<div class="list" style="max-height:520px;overflow:auto">${r.map(m=>t`<${Be} key=${m.id} on=${m.id===d} onClick=${()=>$(m.id)}
        title=${m.target_label} sub=${`${m.number} · ${Ge[m.target_type]} · ${m.state==="active"?Ke(m.remaining_ms):N(m.expires_at)}`} right=${t`<${Et} w=${m} />`} />`)}</div>`:t`<${F} icon="gavel" text="Aucun mandat." />`}</${_}>
    </${b}>`}
    right=${d?t`<${Zo} key=${d} id=${d} session=${n} open=${a} onChange=${l.reload} />`:t`<${b}><${F} icon="gavel" text="Sélectionnez un mandat." /></${b}>`} />`}function Zo({id:e,session:n,open:a,onChange:s}){let i=T("warrants.get",{id:e},[e]),[o,c]=j();if(i.loading&&!i.data)return t`<${b}><${De} /></${b}>`;if(i.error)return t`<${tt} error=${i.error} onRetry=${i.reload} />`;let{warrant:d,request:$,seizures:l,investigation:r,canRevoke:m,canTransmit:u}=i.data,v=()=>{i.reload(),s&&s()},f=async()=>{let A=await U(`Révoquer le mandat ${d.number} ?`,"Les séquestres liés seront levés automatiquement.",{danger:!0,okLabel:"Révoquer",input:{label:"Motif (facultatif)"}});A!==null&&await o(()=>C("warrants.revoke",{id:d.id,reason:A}),"Mandat révoqué.")&&v()},y=async()=>{await U("Transmettre le mandat à l'entreprise ?",`Une copie du mandat sera déposée dans l'Espace entreprise de ${d.target_label}.`,{okLabel:"Transmettre"})&&await o(()=>C("warrants.transmit",{id:d.id}),"Mandat transmis à l'entreprise.")&&v()},w=()=>a&&(d.target_type==="business"?a("mcca.registry",{tab:"companies",job:d.target_id}):a("mcca.registry",{tab:"people",identifier:d.target_id}));return t`<div class="col">
    <${b} title=${t`Mandat <span class="mono">${d.number}</span>`} actions=${t`<${Et} w=${d} />`}>
      <${ae} items=${[["Cible",t`<b>${d.target_label}</b> <span class="faint">· ${Ge[d.target_type]}</span>`],["Droits",t`<${qe} tx=${d.can_transactions} fr=${d.can_freeze} />`],["Délivré par",`${d.judge_name} — ${N(d.created_at)}`],["Durée",d.hours?Rt(d.hours):"—"],["Échéance",t`${N(d.expires_at)}${d.state==="active"?t` <span class="faint">(${Ke(d.remaining_ms)})</span>`:""}`],d.reference?["Référence",d.reference]:null,r?["Enquête",`${r.number} — ${r.title}`]:d.investigation_id?["Enquête",t`<code class="mono">${d.investigation_id}</code>`]:null,d.revoked?["Révocation",`${d.revoked_name||"—"} — ${N(d.revoked_at)}${d.revoke_reason?" · "+d.revoke_reason:""}`]:null,d.target_type==="business"?["Transmission",d.transmitted_at?`Transmis le ${N(d.transmitted_at)}`:"Non transmis"]:null]} />
      <div style="margin-top:10px;white-space:pre-wrap" class="muted">${d.reason}</div>
      <${Ta} w=${d} />
      <div class="row end wrap" style="margin-top:12px">
        ${le(n.role,"mcca.view")&&n.device!=="tablet"?t`<${p} size="sm" icon="doc" onClick=${w}>Ouvrir la fiche</${p}>`:null}
        ${u?t`<${p} size="sm" icon="send" busy=${c} onClick=${y}>Transmettre à l'entreprise</${p}>`:null}
        ${m?t`<${p} size="sm" kind="danger" busy=${c} onClick=${f}>Révoquer</${p}>`:null}
      </div>
    </${b}>
    ${$?t`<${b} title="Demande d'origine"><${ae} items=${[["N°",$.number],["Agent",`${$.agent_name} — ${N($.created_at)}`],$.decision?["Décision",$.decision]:null]} /></${b}>`:null}
    ${l.length?t`<${b} title="Séquestres liés"><div class="list">${l.map(A=>t`<div class="item" style="cursor:default"><div class="row between"><span>${N(A.created_at)} — ${A.agent_name}</span><${G} status=${A.status} map=${it} /></div></div>`)}</div></${b}>`:null}
  </div>`}function er({initial:e,session:n,onChange:a}){let[s,i]=h(e?"all":"pending"),[o,c]=h(!1),[d,$]=h(e||null),l=T("warrants.requests",{status:s,mine:o},[s,o]);return t`<${rt}
    left=${t`<${b} flush>
      <div class="col" style="padding:10px;gap:6px">
        <${R} value=${s} onChange=${r=>i(r.currentTarget.value)} options=${[{value:"pending",label:"En attente"},{value:"accepted",label:"Accordées"},{value:"refused",label:"Refusées"},{value:"all",label:"Toutes"}]} />
        ${le(n.role,"mcca")?t`<${ne} label="Mes demandes uniquement" checked=${o} onChange=${c} />`:null}
      </div>
      <${_} state=${l}>${r=>r.length?t`<div class="list" style="max-height:520px;overflow:auto">${r.map(m=>t`<${Be} key=${m.id} on=${m.id===d} onClick=${()=>$(m.id)}
        title=${m.target_label} sub=${`${m.number} · ${m.agent_name} · ${pe(m.created_at)}`} right=${t`<${G} status=${m.status} map=${ka} />`} />`)}</div>`:t`<${F} text="Aucune demande." />`}</${_}>
    </${b}>`}
    right=${d&&l.data&&l.data.find(r=>r.id===d)?t`<${tr} key=${d} r=${l.data.find(r=>r.id===d)} session=${n} onChange=${()=>{l.reload(),a&&a()}} />`:t`<${b}><${F} text="Sélectionnez une demande." /></${b}>`} />`}function tr({r:e,session:n,onChange:a}){let s=ot(),[i,o]=h(String(e.hours)),[c,d]=h(!!e.want_transactions),[$,l]=h(!!e.want_freeze),[r,m]=j(),u=le(n.role,"judge"),v=async y=>{let w=y?await U("Accorder le mandat ?",`${e.target_label} — ${Rt(Number(i))}`,{okLabel:"Délivrer",input:{label:"Observations (facultatif)"}}):await U("Refuser la demande","",{danger:!0,okLabel:"Refuser",input:{label:"Motif du refus",required:!0}});w!==null&&await r(()=>C("warrants.decide",{id:e.id,accept:y,decision:w,hours:Number(i),transactions:c,freeze:$}),y?"Mandat délivré.":"Demande refusée.")&&a()},f=async()=>{await U("Retirer cette demande ?","",{danger:!0,okLabel:"Retirer"})&&await r(()=>C("warrants.cancelRequest",{id:e.id}),"Demande retirée.")&&a()};return t`<div class="col">
    <${b} title=${t`Demande <span class="mono">${e.number}</span>`} actions=${t`<${G} status=${e.status} map=${ka} />`}>
      <${ae} items=${[["Cible",t`<b>${e.target_label}</b> <span class="faint">· ${Ge[e.target_type]}</span>`],["Droits demandés",t`<${qe} tx=${e.want_transactions} fr=${e.want_freeze} />`],["Durée demandée",Rt(e.hours)],["Rédigée par",`${e.agent_name} — ${N(e.created_at)}`],e.reference?["Référence",e.reference]:null,e.investigation_id?["Enquête",t`<code class="mono">${e.investigation_id}</code>`]:null,e.judge_name?["Magistrat",`${e.judge_name} — ${N(e.decided_at)}`]:null,e.decision?["Décision",e.decision]:null]} />
      <h4 style="margin:12px 0 4px">Exposé des motifs</h4>
      <div style="white-space:pre-wrap">${e.reason}</div>
      <${Ta} w=${e} />
    </${b}>
    ${u&&e.status==="pending"?t`<${b} title="Décision du magistrat">
      <div class="grid c2">
        <${g} label="Droits accordés"><div class="col" style="gap:6px">
          ${e.want_transactions?t`<${ne} label="Consultation des mouvements bancaires" checked=${c} onChange=${d} />`:null}
          ${e.want_freeze?t`<${ne} label="Gel et mise sous séquestre des avoirs" checked=${$} onChange=${l} />`:null}
        </div></${g}>
        <${g} label="Durée"><${R} value=${i} onChange=${y=>o(y.currentTarget.value)} options=${(s.durations||[]).map(y=>({value:String(y),label:Rt(y)}))} /></${g}>
      </div>
      <div class="row end" style="margin-top:10px">
        <${p} kind="danger" busy=${m} onClick=${()=>v(!1)}>Refuser</${p}>
        <${p} kind="primary" icon="gavel" busy=${m} disabled=${!c&&!$} onClick=${()=>v(!0)}>Accorder</${p}>
      </div>
    </${b}>`:null}
    ${!u&&e.status==="pending"&&(e.agent_identifier===n.role.identifier||le(n.role,"mcca.manage"))?t`<div class="row end"><${p} kind="danger" busy=${m} onClick=${f}>Retirer la demande</${p}></div>`:null}
  </div>`}var nr={pending:["En file","warn"],running:["En cours","info"],done:["Exécutée","ok"],failed:["Échec","bad"]},ar={bank:"Compte bancaire",esx_bank:"Compte bancaire",society:"Compte société",fd:"Compte bancaire (FD)"};function ni({params:e={}}){let[n,a]=h(e.id?"all":"active"),[s,i]=h(e.id||null),[o,c]=h(!1),d=T("seizures.list",{filter:n},[n]),$=(d.data||[]).filter(l=>l.active).reduce((l,r)=>l+Number(r.total||0),0);return t`<${D} title="Séquestres" sub="Gel des avoirs sur mandat DOJ. L'argent entrant est repris automatiquement tant que le mandat est actif ; levée automatique à son expiration."
    actions=${t`<${p} kind="primary" icon="lock" onClick=${()=>c(!0)}>Nouveau séquestre</${p}>`}>
    <div class="grid c3">
      <${L} label="Séquestres actifs" value=${(d.data||[]).filter(l=>l.active).length} />
      <${L} label="Fonds sous séquestre" value=${k($)} tone="warn" />
      <${L} label="Levées en cours" value=${(d.data||[]).filter(l=>l.status==="releasing").length} />
    </div>
    <${rt}
      left=${t`<${b} flush>
        <div style="padding:10px"><${R} value=${n} onChange=${l=>a(l.currentTarget.value)} options=${[{value:"active",label:"En cours"},{value:"released",label:"Levés"},{value:"all",label:"Tous"}]} /></div>
        <${_} state=${d}>${l=>l.length?t`<div class="list" style="max-height:480px;overflow:auto">${l.map(r=>t`<${Be} key=${r.id} on=${r.id===s} onClick=${()=>i(r.id)}
          title=${r.target_label} sub=${`${Ge[r.target_type]} · ${k(r.total)} · ${pe(r.created_at)}`} right=${t`<${G} status=${r.status} map=${it} />`} />`)}</div>`:t`<${F} icon="lock" text="Aucun séquestre." />`}</${_}>
      </${b}>`}
      right=${s?t`<${sr} key=${s} id=${s} onChange=${d.reload} />`:t`<${b}><${F} icon="lock" text="Sélectionnez un séquestre." /></${b}>`} />
    ${o?t`<${ir} onClose=${()=>c(!1)} onDone=${l=>{d.reload(),i(l.id)}} />`:null}
  </${D}>`}function sr({id:e,onChange:n}){let a=T("seizures.get",{id:e},[e]),[s,i]=j();if(a.loading&&!a.data)return t`<${b}><${De} /></${b}>`;if(a.error)return t`<${tt} error=${a.error} onRetry=${a.reload} />`;let{seizure:o,warrant:c,funds:d,actions:$}=a.data,l=async()=>{let r=await U("Lever le séquestre ?",`${k(o.total)} seront restitués à ${o.target_label}.`,{danger:!0,okLabel:"Lever le séquestre",input:{label:"Motif de la levée",required:!0}});r&&await s(()=>C("seizures.release",{id:o.id,reason:r}),"Levée demandée : restitution en cours.")&&(a.reload(),n())};return t`<div class="col">
    <${b} title=${o.target_label} actions=${t`<${G} status=${o.status} map=${it} /><${p} size="sm" kind="ghost" icon="refresh" onClick=${a.reload} />`}>
      <div class="grid c2">
        <${L} label="Total saisi" value=${k(o.total)} tone="warn" />
        <${L} label=${o.status==="released"?"Restitué":"Mandat"} value=${o.status==="released"?k(o.returned):c?t`<span style="font-size:14px">${c.number} · ${c.state==="active"?Ke(c.expires_at-Date.now()):"inactif"}</span>`:"—"} />
      </div>
      <div style="height:10px"></div>
      <${ae} items=${[["Cible",`${o.target_label} (${Ge[o.target_type]})`],["Posé par",`${o.agent_name} — ${N(o.created_at)}`],c?["Mandat",t`<span class="row" style="gap:6px"><code class="mono">${c.number}</code><${Et} w=${c} /><${qe} tx=${c.can_transactions} fr=${c.can_freeze} /></span>`]:null,o.last_sweep_at?["Dernier balayage",N(o.last_sweep_at)]:null,o.release_reason?["Levée",`${o.released_by||"—"} — ${o.release_reason}${o.released_at?" · "+N(o.released_at):""}`]:null]} />
      ${o.active&&o.status!=="releasing"?t`<div class="row end" style="margin-top:10px"><${p} kind="danger" icon="unlock" busy=${i} onClick=${l}>Lever le séquestre</${p}></div>`:null}
    </${b}>
    <${b} title="Fonds saisis" flush><${P} rows=${d} empty="Aucun fonds saisi pour l'instant." columns=${[{key:"created_at",label:"Date",render:r=>N(r.created_at)},{key:"source",label:"Origine",render:r=>t`${ar[r.source]||r.source}${r.label?t` <span class="faint">· ${r.label}</span>`:""}`},{key:"amount",label:"Montant",num:!0,render:r=>k(r.amount)}]} /></${b}>
    <${b} title="Opérations en jeu" flush><${P} rows=${$} empty="Aucune opération." columns=${[{key:"created_at",label:"Date",render:r=>N(r.created_at)},{key:"kind",label:"Opération",render:r=>r.kind==="seizure.collect"?"Prélèvement":"Restitution"},{key:"status",label:"État",render:r=>t`<${G} status=${r.status} map=${nr} />${r.error?t` <span class="faint" style="font-size:11.5px">${r.error}</span>`:""}`}]} /></${b}>
  </div>`}function ir({onClose:e,onDone:n}){let a=T("seizures.candidates",{},[]),[s,i]=h(null),[o,c]=j();return t`<${I} title="Nouveau séquestre" onClose=${e} footer=${t`<${p} onClick=${e}>Annuler</${p}><${p} kind="primary" icon="lock" busy=${c} disabled=${!s} onClick=${async()=>{if(!await U("Poser le séquestre ?",`Tous les avoirs de ${s.target_label} seront gelés et placés sous séquestre.`,{danger:!0,okLabel:"Geler les avoirs"}))return;let $=await o(()=>C("seizures.start",{warrantId:s.id}),"Séquestre posé : prélèvement en cours.");$&&(n($),e())}}>Poser le séquestre</${p}>`}>
    <div class="alert info">Seules les cibles visées par un mandat de gel actif, sans séquestre en cours, sont proposées.</div>
    <${_} state=${a}>${$=>$.length?t`<div class="list card flush">${$.map(l=>t`<${Be} key=${l.id} on=${s&&s.id===l.id} onClick=${()=>i(l)}
      title=${l.target_label} sub=${`${l.number} · ${Ge[l.target_type]} · ${Ke(l.expires_at-Date.now())}`} />`)}</div>`:t`<${F} text="Aucun mandat de gel disponible." />`}</${_}>
  </${I}>`}function ai(){let[e,n]=h("send"),a=T("comms.directory",{},[]);return t`<${D} title="Annonces aux entreprises" sub="SMS lb-phone envoyés depuis le numéro du pôle finance.">
    <${te} value=${e} onChange=${n} tabs=${[{id:"send",label:"Nouvelle annonce"},{id:"directory",label:"Annuaire des numéros"},{id:"history",label:"Historique"}]} />
    <${_} state=${a}>${s=>e==="send"?t`<${or} d=${s} onSent=${()=>n("history")} />`:e==="directory"?t`<${rr} d=${s} onChange=${a.reload} />`:t`<${cr} />`}</${_}>
  </${D}>`}function or({d:e,onSent:n}){let[a,s]=h(""),[i,o]=h("all"),[c,d]=h([]),[$,l]=h([]),[r,m]=j(),u=yt(()=>{let y=e.companies.filter(z=>i==="all"?!0:i==="sector"?c.includes(z.sector):$.includes(z.job)),w=new Set,A=0;for(let z of y){let q=[z.phone,z.boss_phone].filter(Boolean);q.length&&A++,q.forEach(S=>w.add(S))}return{companies:A,numbers:w.size,missing:y.length-A}},[e,i,c,$]),v=(y,w,A)=>w(y.includes(A)?y.filter(z=>z!==A):[...y,A]),f=async()=>{if(!await U("Envoyer l'annonce ?",`${u.companies} entreprise(s), ${u.numbers} numéro(s).`,{okLabel:"Envoyer"}))return;await r(()=>C("comms.send",{message:a,scope:i,sectors:c,jobs:$}),"Annonce mise en file d'envoi.")&&(s(""),n())};return t`<div class="grid c2">
    <${b} title="Message">
      <${g} label="Texte" hint=${`${a.length} / 800 caractères — une mention « message automatique » est ajoutée.`}>
        <${K} style="min-height:160px" value=${a} maxLength=${800} onInput=${y=>s(y.currentTarget.value)} placeholder="Ex. : Rappel — les déclarations de la semaine sont attendues avant dimanche 23 h." />
      </${g}>
      <div class="alert">Expéditeur : <b>${e.sender.label}</b> (${e.sender.from})</div>
    </${b}>
    <${b} title="Destinataires">
      <div class="col">
        <${R} value=${i} onChange=${y=>o(y.currentTarget.value)} options=${[{value:"all",label:"Toutes les entreprises"},{value:"sector",label:"Par secteur d'activité"},{value:"select",label:"Sélection manuelle"}]} />
        ${i==="sector"?t`<div class="row wrap" style="gap:10px">${e.sectors.map(y=>t`<${ne} label=${y.label} checked=${c.includes(y.id)} onChange=${()=>v(c,d,y.id)} />`)}</div>`:null}
        ${i==="select"?t`<div class="list card flush" style="max-height:220px;overflow:auto">${e.companies.map(y=>t`<div class="item"><${ne} label=${t`${y.label} <span class="faint">${y.phone||y.boss_phone?"":"· sans numéro"}</span>`} checked=${$.includes(y.job)} onChange=${()=>v($,l,y.job)} /></div>`)}</div>`:null}
        <div class="grid c2"><${L} label="Entreprises jointes" value=${u.companies} /><${L} label="Numéros" value=${u.numbers} /></div>
        ${u.missing?t`<div class="alert warn">${u.missing} entreprise(s) sans numéro enregistré ne recevront pas l'annonce.</div>`:null}
        <div class="row end"><${p} kind="primary" icon="megaphone" busy=${m} disabled=${a.trim().length<5||!u.numbers} onClick=${f}>Envoyer</${p}></div>
      </div>
    </${b}>
  </div>`}function rr({d:e,onChange:n}){let[a,s]=h(""),[i,o]=h(null),c=e.companies.filter(d=>!a||`${d.label} ${d.phone} ${d.boss_phone}`.toLowerCase().includes(a.toLowerCase()));return t`<${b} flush>
    <div style="padding:10px"><${se} value=${a} onInput=${s} placeholder="Entreprise, numéro…" /></div>
    <${P} rowKey="job" rows=${c} onRow=${o} columns=${[{key:"label",label:"Entreprise",render:d=>t`<div>${d.label}</div><div class="faint" style="font-size:11.5px">${d.sectorLabel}</div>`},{key:"phone",label:"Entreprise",render:d=>d.phone||t`<span class="faint">—</span>`},{key:"boss_phone",label:"Patron",render:d=>d.boss_phone||t`<span class="faint">—</span>`},{key:"s",label:"",render:d=>!d.phone&&!d.boss_phone?t`<${x} tone="warn">À renseigner</${x}>`:t`<${x} tone="ok">OK</${x}>`}]} />
    ${i?t`<${lr} c=${i} onClose=${()=>o(null)} onDone=${n} />`:null}
  </${b}>`}function lr({c:e,onClose:n,onDone:a}){let[s,i]=h(e.phone||""),[o,c]=h(e.boss_phone||""),[d,$]=j(),l=async()=>{await d(()=>C("comms.setPhones",{job:e.job,phone:s,boss_phone:o}),"Numéros enregistrés.")&&(a(),n())};return t`<${I} title=${`Numéros — ${e.label}`} onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}><${p} kind="primary" busy=${$} onClick=${l}>Enregistrer</${p}>`}>
    <${g} label="Téléphone de l'entreprise"><${M} value=${s} onInput=${r=>i(r.currentTarget.value)} /></${g}>
    <${g} label="Téléphone du patron" hint="Reçoit l'annonce en plus du numéro de l'entreprise."><${M} value=${o} onInput=${r=>c(r.currentTarget.value)} /></${g}>
    ${e.suggestions.length?t`<${g} label="Numéros détectés (direction en poste)" hint="Vérifiez avant d'enregistrer : un numéro n'est jamais utilisé sans validation.">
      <div class="list card flush">${e.suggestions.map(r=>t`<div class="item row between" style="cursor:default"><span>${r.name} <span class="faint">· ${r.grade} · ${r.phone}</span></span>
        <span class="row" style="gap:4px"><${p} size="sm" onClick=${()=>i(r.phone)}>Entreprise</${p}><${p} size="sm" onClick=${()=>c(r.phone)}>Patron</${p}></span></div>`)}</div>
    </${g}>`:null}
  </${I}>`}function cr(){let e=T("comms.history",{},[]);return t`<${b} flush><${_} state=${e}>${n=>t`<${P} rows=${n} empty="Aucune annonce envoyée." columns=${[{key:"created_at",label:"Date",width:"125px",render:a=>N(a.created_at)},{key:"message",label:"Message",render:a=>t`<div style="white-space:pre-wrap;font-size:12.5px;max-width:420px">${a.message.split(`

`)[0]}</div><div class="faint" style="font-size:11.5px">${a.target} · ${a.sent_name}</div>`},{key:"numbers",label:"Numéros",num:!0,render:a=>a.sent!==null&&a.sent!==void 0?`${a.sent} / ${a.numbers}`:a.numbers},{key:"status",label:"État",render:a=>t`<${G} status=${a.status} map=${Ys} />`}]} />`}</${_}></${b}>`}J({id:"mcca.registry",title:"Registre & fiches",icon:"building",group:"mcca",need:"mcca.view",devices:["pc","web"],order:20,component:Xs,size:[1120,720]});J({id:"mcca.lookup",title:"Business Lookup",icon:"magnifier",group:"mcca",need:"mcca.view",devices:["tablet"],order:20,component:Zs});J({id:"justice.warrants",title:"Mandats DOJ",icon:"gavel",group:"justice",need:"staff",devices:["pc","tablet","web"],order:30,component:ti,size:[1060,680]});J({id:"mcca.seizures",title:"Séquestres",icon:"lock",group:"mcca",need:"mcca.freeze",devices:["pc"],order:60,component:ni,size:[1060,700]});J({id:"mcca.comms",title:"Annonces entreprises",icon:"megaphone",group:"mcca",need:"mcca.comms",devices:["pc","web"],order:70,component:ai,size:[1e3,660]});J({id:"business.registry",title:"Ma fiche au registre",icon:"briefcase",group:"business",need:"boss",devices:["pc","tablet","web"],order:30,component:ei,size:[900,640]});var Xt={draft:["Brouillon",""],submitted:["Déposé","info"],review:["En instruction","gold"],missing:["Pièces manquantes","warn"],accepted:["Accepté","ok"],refused:["Refusé","bad"],closed:["Clos",""]},lt={submitted:["Déposée","info"],review:["En instruction","gold"],missing:["Pièces manquantes","warn"],awaiting_gov:["En attente de validation financière","warn"],approved:["Approuvée","ok"],refused:["Refusée","bad"],active:["Versements en cours","ok"],done:["Versée",""]},jt={open:["En attente du M.C.C.A","info"],pending:["Réponse reçue","gold"],closed:["Clos",""]},Zt={open:["Libre","info"],booked:["Réservé","gold"],cancelled:["Annulé","bad"],done:["Tenu","ok"]},Lt=[["Normale",""],["Haute","warn"],["Urgente","bad"]];function si({status:e}){let n=[["submitted","Déposé"],["review","En instruction"],["decided","Décision"],["closed","Clos"]],a={draft:-1,submitted:0,review:1,missing:1,accepted:2,refused:2,closed:3}[e]??0;return t`<div class="row" style="gap:6px;flex-wrap:wrap">${n.map(([s,i],o)=>t`
    <span class="row" style="gap:6px">
      <span class=${ie("badge",o<a?"ok":o===a?e==="missing"?"warn":e==="refused"?"bad":"gold":"")}>
        ${o===1&&e==="missing"?"Pièces manquantes":o===2&&(e==="accepted"||e==="refused")?e==="accepted"?"Accepté":"Refusé":i}</span>
      ${o<n.length-1?t`<span class="faint">›</span>`:null}
    </span>`)}</div>`}function Je({events:e}){if(!e||!e.length)return t`<div class="faint">Aucun événement.</div>`;let n=a=>["accepted","approved","done","active","paid"].includes(a)?"ok":["refused","withdrawn"].includes(a)?"bad":["decided","awaiting_gov","missing"].includes(a)?"gold":"";return t`<div class="timeline">${e.map(a=>t`<div key=${a.id} class=${ie("ev",n(a.kind))}>
    <div style="font-size:13px">${a.label}${a.public===!1?t` <${x}>interne</${x}>`:null}</div>
    <div class="faint" style="font-size:11.5px">${N(a.created_at)}${a.actor_name?` · ${a.actor_name}`:""}</div></div>`)}</div>`}function Fe({links:e}){return!e||!e.length?t`<span class="faint">Aucun lien.</span>`:t`<div class="col" style="gap:4px">${e.map((n,a)=>t`<div key=${a} class="row" style="gap:6px"><${X} name="link" size=${14} />
    <span class="muted" style="font-size:12.5px">${n.label||"Lien"} :</span> <${ue} href=${n.url} /></div>`)}</div>`}function ct({defs:e=[],value:n=[],onChange:a,max:s=6,hosts:i}){let o=l=>(n.find(r=>r.key===l)||{}).url||"",c=n.filter(l=>!l.key||!e.some(r=>r.key===l.key)),d=(l,r)=>a([...n.filter(m=>m.key!==l.key),...r?[{key:l.key,label:l.label,url:r}]:[]]),$=l=>a([...n.filter(r=>r.key&&e.some(m=>m.key===r.key)),...l]);return t`<div class="col" style="gap:8px">
    ${e.map(l=>t`<${g} key=${l.key} label=${`${l.label}${l.required?" *":""}`}>
      <${M} placeholder="https://docs.google.com/…" value=${o(l.key)} onInput=${r=>d(l,r.currentTarget.value.trim())} /></${g}>`)}
    ${c.map((l,r)=>t`<div key=${"f"+r} class="row">
      <${M} style="max-width:160px" placeholder="Intitulé" value=${l.label||""} onInput=${m=>$(c.map((u,v)=>v===r?{...u,label:m.currentTarget.value}:u))} />
      <${M} placeholder="https://…" value=${l.url||""} onInput=${m=>$(c.map((u,v)=>v===r?{...u,url:m.currentTarget.value.trim()}:u))} />
      <${p} kind="ghost" size="sm" icon="trash" onClick=${()=>$(c.filter((m,u)=>u!==r))} /></div>`)}
    ${c.length<s?t`<div><${p} size="sm" icon="plus" onClick=${()=>$([...c,{label:"",url:""}])}>Ajouter un lien</${p}></div>`:null}
    ${i&&i.length?t`<div class="faint" style="font-size:11.5px">Liens https uniquement. Hébergeurs acceptés : ${i.slice(0,6).join(", ")}${i.length>6?"…":""}</div>`:null}
  </div>`}var dt=e=>(e||[]).filter(n=>n&&n.url&&n.url.trim());function Ma({type:e,values:n,onChange:a,jobs:s=[],sectors:i=[],disabled:o}){let c=(d,$)=>a({...n,[d]:$});return t`<div class="grid c2">${e.fields.map(d=>{let $=n[d.key]??"",l=`${d.label}${d.required?" *":""}`,r={disabled:o,value:$,onInput:u=>c(d.key,u.currentTarget.value)},m;switch(d.type){case"textarea":m=t`<${K} ...${r} />`;break;case"money":m=t`<${M} type="number" min="0" step="1" ...${r} placeholder="$" />`;break;case"number":m=t`<${M} type="number" min="0" step="1" ...${r} />`;break;case"date":m=t`<${M} type="date" ...${r} />`;break;case"choice":case"statut":m=t`<${R} placeholder="— Choisir —" options=${d.options} ...${r} onChange=${r.onInput} />`;break;case"job":m=t`<${R} placeholder="— Choisir un métier —" options=${s.map(u=>({value:u.name,label:u.label}))} ...${r} onChange=${r.onInput} />`;break;case"sector":m=t`<${R} placeholder="— Secteur —" options=${i.map(u=>({value:u.id,label:u.label}))} ...${r} onChange=${r.onInput} />`;break;case"check":return t`<div key=${d.key} style="grid-column:1/-1"><${ne} label=${d.label} checked=${!!n[d.key]} onChange=${u=>c(d.key,u)} /></div>`;default:m=t`<${M} ...${r} />`}return t`<div key=${d.key} style=${d.type==="textarea"?"grid-column:1/-1":""}><${g} label=${l} hint=${d.hint}>${m}</${g}></div>`})}</div>`}function Nn({type:e,fields:n,jobs:a=[],sectors:s=[]}){if(!e)return t`<pre class="mono">${JSON.stringify(n,null,2)}</pre>`;let i=(o,c)=>c==null||c===""?t`<span class="faint">—</span>`:o.type==="money"?k(c):o.type==="date"?H(c):o.type==="check"?c?"Oui":"Non":o.type==="job"?(a.find(d=>d.name===c)||{}).label||c:o.type==="sector"?(s.find(d=>d.id===c)||{}).label||c:o.type==="textarea"?t`<div style="white-space:pre-wrap">${c}</div>`:String(c);return t`<dl class="kv">${e.fields.map(o=>t`<dt>${o.label}</dt><dd>${i(o,n[o.key])}</dd>`)}</dl>`}function Oe({messages:e,meSide:n="citizen",empty:a="Aucun message pour le moment."}){return!e||!e.length?t`<${F} icon="chat" text=${a} />`:t`<div class="col" style="gap:8px">${e.map(s=>{let i=s.side===n;return t`<div key=${s.id} style=${`display:flex;justify-content:${i?"flex-end":"flex-start"}`}>
      <div style=${`max-width:82%;padding:8px 11px;border-radius:10px;border:1px solid var(--line-strong);background:${i?"var(--gold-dim)":"var(--panel-2)"}`}>
        <div class="faint" style="font-size:11px;margin-bottom:3px">${s.author_name}${s.side==="agent"?" · Administration":""} · ${pe(s.created_at)}</div>
        <div style="white-space:pre-wrap;font-size:13px">${s.body}</div>
        ${s.links&&s.links.length?t`<div style="margin-top:6px"><${Fe} links=${s.links} /></div>`:null}
      </div></div>`})}</div>`}function Ve({onSend:e,busy:n,templates:a,vars:s={},placeholder:i="Votre message…",allowLinks:o=!0,extra:c}){let[d,$]=h(""),[l,r]=h([]),[m,u]=h(!1),v=y=>{let w=(a||[]).find(A=>A.id===y);w&&$(w.text.replace(/\{nom\}/g,s.nom||"").replace(/\{numero\}/g,s.numero||""))},f=async y=>{let w=await e(d.trim(),dt(l),y);w!==void 0&&w!==!1&&($(""),r([]),u(!1))};return t`<div class="col" style="gap:8px">
    ${a&&a.length?t`<${R} placeholder="Réponses types…" options=${a.map(y=>({value:y.id,label:y.label}))} value="" onChange=${y=>v(y.currentTarget.value)} />`:null}
    <${K} value=${d} placeholder=${i} onInput=${y=>$(y.currentTarget.value)} style="min-height:70px" />
    ${m?t`<${ct} value=${l} onChange=${r} max=${4} />`:null}
    <div class="row between">
      ${o?t`<${p} size="sm" kind="ghost" icon="link" onClick=${()=>u(!m)}>${m?"Masquer les liens":"Joindre un lien"}</${p}>`:t`<span></span>`}
      <div class="row">${c?c(d,f):null}<${p} kind="primary" size="sm" icon="send" busy=${n} disabled=${!d.trim()} onClick=${()=>f()}>Envoyer</${p}></div>
    </div></div>`}function en({notes:e,onAdd:n,busy:a}){let[s,i]=h("");return t`<div class="col" style="gap:8px">
    <div class="alert warn" style="font-size:12px">Notes internes : jamais visibles du demandeur.</div>
    <div class="row"><${M} value=${s} placeholder="Ajouter une note interne…" onInput=${o=>i(o.currentTarget.value)} />
      <${p} size="sm" icon="plus" busy=${a} disabled=${!s.trim()} onClick=${async()=>{await n(s.trim())&&i("")}}>Ajouter</${p}></div>
    ${e&&e.length?e.map(o=>t`<div key=${o.id} class="card" style="padding:8px 11px">
      <div class="faint" style="font-size:11px">${o.author_name} · ${N(o.created_at)}</div>
      <div style="white-space:pre-wrap;font-size:13px">${o.body}</div></div>`):t`<div class="faint">Aucune note.</div>`}
  </div>`}function Pn({html:e}){return t`<div class="paper" dangerouslySetInnerHTML=${{__html:e||""}}></div>`}function qn(e){if(!e||!e.base64)return;let n=atob(e.base64),a=new Uint8Array(n.length);for(let o=0;o<n.length;o++)a[o]=n.charCodeAt(o);let s=URL.createObjectURL(new Blob([a],{type:"application/pdf"})),i=document.createElement("a");i.href=s,i.download=e.filename||"document.pdf",i.click(),setTimeout(()=>URL.revokeObjectURL(s),5e3)}function We({items:e,selected:n,onSelect:a,render:s,empty:i="Aucun élément."}){return!e||!e.length?t`<${F} text=${i} />`:t`<div class="list">${e.map(o=>t`<div key=${o.id} class=${ie("item",n===o.id&&"on")} onClick=${()=>a(o.id)}>${s(o)}</div>`)}</div>`}function Re(e){let[n,a]=h(e||null);return V(()=>{e&&a(e)},[e]),[n,a]}var za=e=>e.overdue?"bad":e.due_at&&e.due_at-Date.now()<864e5?"warn":"";function dr(){let e=T("cases.types"),n=T("jobs.list");return{types:e,jobs:n.data||[]}}function ur({types:e,onPick:n}){return t`<div class="grid c2">${e.map(a=>t`<button key=${a.id} class="card" style="text-align:left;cursor:pointer" onClick=${()=>n(a)}>
    <div class="row" style="gap:8px"><${X} name=${a.icon||"folder"} /><b>${a.label}</b></div>
    <div class="muted" style="font-size:12.5px;margin-top:6px">${a.description}</div>
    <div class="faint" style="font-size:11.5px;margin-top:6px">${a.serviceLabel} · délai indicatif ${a.delay} j</div></button>`)}</div>`}function $r({refs:e,draft:n,type:a,onDone:s,onCancel:i}){let[o,c]=h(n?n.title:""),[d,$]=h(n?n.fields||{}:{}),[l,r]=h(n?n.links||[]:[]),[m,u]=h(n?n.id:null),[v,f]=h(n?n.updated_at:null),[y,w]=j(),A=xe(!1),z=xe(null),q=()=>({id:m,type:a.id,title:o,fields:d,links:dt(l)});V(()=>{if(!A.current){A.current=!0;return}return clearTimeout(z.current),z.current=setTimeout(async()=>{try{let Y=await C("cases.saveDraft",q());u(Y.id),f(Y.updated_at)}catch{}},1500),()=>clearTimeout(z.current)},[o,JSON.stringify(d),JSON.stringify(l)]);let S=async()=>{if(clearTimeout(z.current),!await U("Envoyer le dossier ?",`Il sera transmis au service ${a.serviceLabel}. Vous ne pourrez plus le modifier, sauf demande de pièces.`,{okLabel:"Envoyer"}))return;let Y=await y(()=>C("cases.submit",q()),"Dossier envoyé.");Y&&s(Y.id)},B=async()=>{clearTimeout(z.current);let Y=await y(()=>C("cases.saveDraft",q()),"Brouillon enregistré.");Y&&(u(Y.id),f(Y.updated_at))},Q=e.types.data;return t`<div class="col">
    <div class="row between"><div><div class="classif">Nouveau dossier</div><h2 style="margin:2px 0 0;font:600 18px var(--font-serif)">${a.label}</h2>
      <div class="muted" style="font-size:12.5px">${a.description}</div></div>
      <div class="faint" style="font-size:11.5px">${v?`Brouillon enregistré ${pe(v)}`:"Brouillon non enregistré"}</div></div>
    <${b} title="Informations">
      <div class="col">
        <${g} label="Intitulé (facultatif)" hint="Généré automatiquement si vide."><${M} value=${o} onInput=${Y=>c(Y.currentTarget.value)} /></${g}>
        <${Ma} type=${a} values=${d} onChange=${$} jobs=${e.jobs} sectors=${Q.sectors} />
      </div>
    </${b}>
    <${b} title="Pièces (liens)">
      <${ct} defs=${a.links} value=${l} onChange=${r} max=${Q.maxLinks} hosts=${Q.allowedHosts} />
    </${b}>
    ${a.checklist.length?t`<${b} title="Pièces vérifiées par le service"><ul style="margin:0;padding-left:18px">${a.checklist.map(Y=>t`<li class="muted">${Y}</li>`)}</ul></${b}>`:null}
    <div class="row end">
      <${p} onClick=${i}>Fermer</${p}>
      <${p} icon="download" busy=${w} onClick=${B}>Enregistrer le brouillon</${p}>
      <${p} kind="primary" icon="send" busy=${w} onClick=${S}>Envoyer le dossier</${p}>
    </div>
  </div>`}function pr({refs:e,data:n,onDone:a}){let s=n.case,[i,o]=h(s.fields||{}),[c,d]=h(s.links||[]),[$,l]=h(""),[r,m]=j(),u=async()=>{await r(()=>C("cases.complete",{id:s.id,fields:i,links:dt(c),message:$}),"Compléments envoyés.")&&a()};return t`<${b} title="Compléter mon dossier">
    <div class="col">
      <div class="alert warn"><b>Pièces demandées :</b>${s.missing_items&&s.missing_items.length?t`<ul style="margin:6px 0 0;padding-left:18px">${s.missing_items.map(v=>t`<li>${v}</li>`)}</ul>`:" voir le message de l'agent."}</div>
      ${n.type?t`<${Ma} type=${n.type} values=${i} onChange=${o} jobs=${e.jobs} sectors=${e.types.data.sectors} />`:null}
      <${ct} defs=${n.type?n.type.links:[]} value=${c} onChange=${d} max=${e.types.data.maxLinks} hosts=${e.types.data.allowedHosts} />
      <${g} label="Message à l'agent (facultatif)"><${M} value=${$} onInput=${v=>l(v.currentTarget.value)} /></${g}>
      <div class="row end"><${p} kind="primary" icon="send" busy=${m} onClick=${u}>Renvoyer le dossier complété</${p}></div>
    </div></${b}>`}function mr({id:e,refs:n,onChanged:a,open:s}){let i=T("cases.get",{id:e},[e]),[o,c]=h("follow"),[d,$]=j();return t`<${_} state=${i}>${l=>{let r=l.case,m=async()=>{await U("Retirer ce dossier ?","Le dossier sera clos sans décision.",{danger:!0,okLabel:"Retirer"})&&await d(()=>C("cases.withdraw",{id:e}),"Dossier retiré.")&&(i.reload(),a())};return t`<div class="col">
      <div class="row between wrap"><div>
        <div class="classif">${r.number}</div>
        <h2 style="margin:2px 0 4px;font:600 18px var(--font-serif)">${r.title}</h2>
        <div class="muted" style="font-size:12.5px">${r.type_label} · déposé le ${H(r.submitted_at)}${r.assignee_name?` · suivi par ${r.assignee_name}`:""}</div></div>
        <div class="row">${["submitted","review","missing"].includes(r.status)?t`<${p} size="sm" kind="danger" busy=${$} onClick=${m}>Retirer</${p}>`:null}
          ${r.decision?t`<${p} size="sm" kind="primary" icon="doc" onClick=${()=>s("citizen.decisions",{id:r.id})}>Voir la décision</${p}>`:null}</div></div>
      <${si} status=${r.status} />
      ${r.status==="missing"?t`<${pr} refs=${n} data=${l} onDone=${()=>{i.reload(),a()}} />`:null}
      ${r.decision?t`<div class=${r.decision==="accepted"?"alert ok":"alert bad"}><b>${r.decision==="accepted"?"Demande acceptée":"Demande refusée"}</b> le ${H(r.decided_at)} — ${r.decision_reason}</div>`:null}
      <${te} value=${o} onChange=${c} tabs=${[{id:"follow",label:"Suivi"},{id:"msg",label:"Messages",count:l.messages.length},{id:"file",label:"Mon dossier"}]} />
      ${o==="follow"?t`<${b}><${Je} events=${l.events} /></${b}>`:null}
      ${o==="msg"?t`<${b}><div class="col">
        <${Oe} messages=${l.messages} meSide="citizen" />
        ${r.status!=="closed"?t`<${Ve} busy=${$} onSend=${(u,v)=>d(()=>C("cases.message",{id:e,body:u,links:v}),"Message envoyé.").then(f=>(f&&i.reload(),f))} />`:t`<div class="faint">Dossier clos : messagerie fermée.</div>`}
      </div></${b}>`:null}
      ${o==="file"?t`<div class="col"><${b} title="Informations"><${Nn} type=${l.type} fields=${r.fields} jobs=${n.jobs} sectors=${n.types.data.sectors} /></${b}>
        <${b} title="Pièces fournies"><${Fe} links=${r.links} /></${b}></div>`:null}
    </div>`}}</${_}>`}function ii({params:e={},open:n}){let a=dr(),s=T("cases.mine"),[i,o]=Re(e.id),[c,d]=h(null),[$,l]=h("active");if(a.types.loading&&!a.types.data)return t`<${D} title="Mes dossiers"><${_} state=${a.types}>${()=>null}</${_}></${D}>`;if(a.types.error)return t`<${D} title="Mes dossiers"><${_} state=${a.types}>${()=>null}</${_}></${D}>`;let r=a.types.data.types,m=(s.data||[]).filter(y=>$==="active"?!["closed"].includes(y.status):!0),u=(s.data||[]).find(y=>y.id===i),v=()=>{o(null),d({type:null,draft:null})},f=c||(u&&u.status==="draft"?{type:r.find(y=>y.id===u.type),draft:u}:null);return t`<${D} title="Mes dossiers" sub="Déposez et suivez vos démarches auprès du gouvernement." actions=${t`<${p} kind="primary" icon="plus" onClick=${v}>Nouveau dossier</${p}>`}>
    <div class="split">
      <${b} flush>
        <div style="padding:10px 12px 0"><${te} value=${$} onChange=${l} tabs=${[{id:"active",label:"En cours"},{id:"all",label:"Tous"}]} /></div>
        <${_} state=${s}>${()=>t`<${We} items=${m} selected=${i} onSelect=${y=>{d(null),o(y)}} empty="Aucun dossier. Déposez votre première démarche."
          render=${y=>t`<div class="row between"><b style="font-size:13px" class="ellipsis">${y.title}</b>${y.citizen_unread?t`<${x} tone="gold">Nouveau</${x}>`:null}</div>
            <div class="row between" style="margin-top:4px"><span class="faint mono" style="font-size:11.5px">${y.number||"Brouillon"}</span><${G} status=${y.status} map=${Xt} /></div>`} />`}</${_}>
      </${b}>
      <div style="min-width:0">
        ${f&&!f.type&&!f.draft?t`<${b} title="Quelle démarche ?"><${ur} types=${r} onPick=${y=>d({type:y,draft:null})} /></${b}>`:null}
        ${f&&f.type?t`<${$r} key=${f.draft&&f.draft.id||f.type.id} refs=${a} type=${f.type} draft=${f.draft}
          onCancel=${()=>{d(null),o(null),s.reload()}} onDone=${y=>{d(null),o(y),s.reload()}} />`:null}
        ${f&&f.draft&&!f.type?t`<div class="alert warn">Ce type de dossier n'est plus proposé.
          <${p} size="sm" kind="danger" onClick=${()=>C("cases.withdraw",{id:f.draft.id}).then(()=>{o(null),s.reload()}).catch(y=>ye(y.message,"bad"))}>Supprimer le brouillon</${p}></div>`:null}
        ${!f&&i?t`<${mr} id=${i} refs=${a} open=${n} onChanged=${s.reload} />`:null}
        ${!f&&!i?t`<${b}><${F} icon="folder" text="Sélectionnez un dossier ou déposez une nouvelle démarche." /></${b}>`:null}
      </div>
    </div>
  </${D}>`}function oi({params:e={}}){let n=T("cases.decisions"),a=oe(),[s,i]=Re(e.id),[o,c]=j();return t`<${D} title="Mes décisions" sub="Courriers de décision relatifs à vos dossiers.">
    <${_} state=${n}>${d=>{let $=d.find(l=>l.id===s)||null;return t`<div class="split">
        <${b} flush><${We} items=${d} selected=${s} onSelect=${i} empty="Aucune décision pour le moment."
          render=${l=>t`<div class="row between"><b style="font-size:13px" class="ellipsis">${l.title}</b><${x} tone=${l.decision==="accepted"?"ok":"bad"}>${l.decision==="accepted"?"Acceptée":"Refusée"}</${x}></div>
            <div class="faint" style="font-size:11.5px;margin-top:3px">${l.number} · ${H(l.decided_at)}</div>`} /></${b}>
        <div style="min-width:0">${$?t`<div class="col">
          <div class="row end">
            ${a.device==="web"?t`<${p} size="sm" icon="download" busy=${c} onClick=${()=>o(()=>C("cases.letterPdf",{id:$.id})).then(qn)}>Télécharger en PDF</${p}>`:null}
            <${p} size="sm" icon="print" onClick=${()=>window.print()}>Imprimer</${p}></div>
          <${Pn} html=${$.decision_letter} /></div>`:t`<${b}><${F} icon="doc" text="Sélectionnez une décision." /></${b}>`}</div>
      </div>`}}</${_}>
  </${D}>`}function ri(){let[e,n]=h("pubs"),[a,s]=h(""),i=T(e==="pubs"?"info.publications":null,{kind:a},[a,e]),o=T(e==="dir"?"info.directory":null,{},[e]),[c,d]=h(null);return t`<${D} title="Infos publiques" sub="Décrets, règles en vigueur, annonces et annuaire des services.">
    <${te} value=${e} onChange=${n} tabs=${[{id:"pubs",label:"Publications"},{id:"dir",label:"Annuaire des services"}]} />
    ${e==="pubs"?t`<${_} state=${i}>${$=>t`<div class="col">
      <div class="row wrap">${[{id:"",label:"Tout"},...$.kinds].map(l=>t`<${p} size="sm" kind=${a===l.id?"primary":""} onClick=${()=>s(l.id)}>${l.label}</${p}>`)}</div>
      ${$.rows.length?$.rows.map(l=>t`<${b} key=${l.id}>
        <div class="row between wrap" style="cursor:pointer" onClick=${()=>d(c===l.id?null:l.id)}>
          <div><div class="row" style="gap:6px"><${x} tone="gold">${l.kindLabel}</${x}><span class="faint mono" style="font-size:11.5px">${l.number}${l.version>1?` · version ${l.version}`:""}</span></div>
            <h3 style="margin:6px 0 2px;font:600 16px var(--font-serif)">${l.title}</h3>${l.summary?t`<div class="muted" style="font-size:13px">${l.summary}</div>`:null}</div>
          <span class="faint" style="font-size:12px">${H(l.published_at)}</span></div>
        ${c===l.id?t`<div class="paper" style="margin-top:12px" dangerouslySetInnerHTML=${{__html:l.body}}></div>`:null}
      </${b}>`):t`<${F} icon="megaphone" text="Aucune publication." />`}</div>`}</${_}>`:null}
    ${e==="dir"?t`<${_} state=${o}>${$=>t`<div class="grid c2">${$.map(l=>t`<${b} key=${l.id} title=${l.label}>
      <${ae} items=${[l.phone&&["Téléphone",l.phone],l.location&&["Adresse",l.location],l.hours&&["Horaires",l.hours]]} />
      ${l.caseTypes.length?t`<div style="margin-top:10px"><div class="faint" style="font-size:11.5px;margin-bottom:4px">DÉMARCHES TRAITÉES</div>
        <div class="row wrap" style="gap:5px">${l.caseTypes.map(r=>t`<${x}>${r.label}</${x}>`)}</div></div>`:null}
    </${b}>`)}</div>`}</${_}>`:null}
  </${D}>`}var vr=[{id:"active",label:"À traiter"},{id:"missing",label:"Pièces manquantes"},{id:"accepted",label:"Acceptés"},{id:"refused",label:"Refusés"},{id:"closed",label:"Clos"},{id:"all",label:"Tous"}];function br({data:e,jobs:n,onClose:a,onDone:s,prefix:i}){let o=e.case,c=e.type&&e.type.registry,[d,$]=h("accepted"),[l,r]=h(""),[m,u]=h(o.business_job||""),[v,f]=j(),y=d==="accepted"&&(c==="create"||c==="takeover"),w=async()=>{await v(()=>C(`${i}.decide`,{id:o.id,decision:d,reason:l,job:m||void 0}),"Décision enregistrée, courrier envoyé.")&&s()};return t`<${I} title=${`Décision — ${o.number}`} onClose=${a} footer=${t`<${p} onClick=${a}>Annuler</${p}>
    <${p} kind=${d==="accepted"?"primary":"danger"} busy=${f} disabled=${!l.trim()||y&&!m} onClick=${w}>${d==="accepted"?"Accepter":"Refuser"} et générer le courrier</${p}>`}>
    <div class="row"><${p} kind=${d==="accepted"?"primary":""} onClick=${()=>$("accepted")}>Accepter</${p}>
      <${p} kind=${d==="refused"?"danger":""} onClick=${()=>$("refused")}>Refuser</${p}></div>
    <${g} label="Motivation *" hint="Reprise dans le courrier de décision adressé au demandeur."><${K} value=${l} onInput=${A=>r(A.currentTarget.value)} /></${g}>
    ${c==="create"||c==="takeover"?t`<${g} label=${`Métier en jeu de l'entreprise${y?" *":""}`} hint="Le registre des entreprises est mis à jour automatiquement à l'acceptation.">
      <${R} placeholder="— Métier —" value=${m} options=${n.map(A=>({value:A.name,label:`${A.label} (${A.name})`}))} onChange=${A=>u(A.currentTarget.value)} /></${g}>`:null}
  </${I}>`}function gr({c:e,onClose:n,onDone:a,prefix:s}){let[i,o]=h(""),[c,d]=h(""),[$,l]=j(),r=i.split(`
`).map(m=>m.trim()).filter(Boolean);return t`<${I} title="Demander des pièces" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" busy=${l} disabled=${!r.length&&!c.trim()} onClick=${async()=>{await $(()=>C(`${s}.requestMissing`,{id:e.id,items:r,body:c}),"Demande envoyée au citoyen.")&&a()}}>Envoyer la demande</${p}>`}>
    <${g} label="Pièces à fournir (une par ligne)"><${K} value=${i} onInput=${m=>o(m.currentTarget.value)} placeholder="Justificatif de domicile\nStatuts signés" /></${g}>
    <${g} label="Message"><${K} value=${c} onInput=${m=>d(m.currentTarget.value)} /></${g}>
    <div class="faint" style="font-size:12px">Le délai d'instruction est suspendu jusqu'au complément.</div>
  </${I}>`}function fr({id:e,mode:n,onBack:a,jobs:s,sectors:i}){let o=n==="desk"?"desk":"instruction",c=n!=="desk",d=T(`${o}.get`,{id:e},[e]),$=T(c?"instruction.colleagues":null),l=oe(),[r,m]=h("file"),[u,v]=h(null),[f,y]=j(),w=(A,z)=>f(A,z).then(q=>(q&&d.reload(),q));return t`<${_} state=${d}>${A=>{let z=A.case,q=["submitted","review","missing"].includes(z.status),S=A.type&&A.type.checklist||[],B=z.checklist||[];return t`<div class="col">
      <div class="row between wrap">
        <div class="row"><${p} kind="ghost" size="sm" icon="back" onClick=${a}>Retour</${p}>
          <div><div class="classif">${z.number} · ${A.serviceLabel}</div><h2 style="margin:2px 0 0;font:600 18px var(--font-serif)">${z.title}</h2>
          <div class="muted" style="font-size:12.5px">${z.type_label} · ${z.applicant_name} · déposé le ${N(z.submitted_at)}</div></div></div>
        <div class="row wrap"><${G} status=${z.status} map=${Xt} />
          ${c?t`<${x} tone=${Lt[z.priority][1]}>Priorité ${Lt[z.priority][0].toLowerCase()}</${x}>`:null}
          ${z.due_at&&q?t`<${x} tone=${za(z)}>${z.overdue?"En retard":"Échéance"} : ${H(z.due_at)}</${x}>`:null}</div>
      </div>
      <${b}><div class="row wrap between">
        <div class="row wrap">
          <span class="muted" style="font-size:12.5px">Instructeur : <b>${z.assignee_name||"non assigné"}</b></span>
          ${q&&z.assignee_identifier!==l.role.identifier?t`<${p} size="sm" icon="hand" busy=${y} onClick=${()=>w(()=>C(`${o}.take`,{id:e}),"Dossier pris en charge.")}>Prendre en charge</${p}>`:null}
          ${c&&q&&$.data?t`<${R} style="max-width:200px" placeholder="Assigner à…" value="" options=${$.data.map(Q=>({value:Q.identifier,label:`${Q.name} — ${Q.grade}`}))}
            onChange=${Q=>Q.currentTarget.value&&w(()=>C("instruction.assign",{id:e,identifier:Q.currentTarget.value}),"Dossier assigné.")} />`:null}
          ${c?t`<${R} style="max-width:150px" value=${String(z.priority)} options=${Lt.map((Q,Y)=>({value:String(Y),label:`Priorité ${Q[0].toLowerCase()}`}))}
            onChange=${Q=>w(()=>C("instruction.priority",{id:e,priority:Number(Q.currentTarget.value)}))} />`:null}
        </div>
        <div class="row wrap">
          ${["submitted","review"].includes(z.status)?t`<${p} size="sm" icon="alert" onClick=${()=>v("missing")}>Demander des pièces</${p}>`:null}
          ${q?t`<${p} size="sm" kind="primary" icon="gavel" onClick=${()=>v("decide")}>Décider</${p}>`:null}
          ${["accepted","refused"].includes(z.status)?t`<${p} size="sm" busy=${y} onClick=${async()=>{await U("Clore ce dossier ?")&&w(()=>C(`${o}.close`,{id:e}),"Dossier clos.")}}>Clore</${p}>`:null}
        </div></div></${b}>
      <${te} value=${r} onChange=${m} tabs=${[{id:"file",label:"Dossier"},{id:"msg",label:"Messages",count:A.messages.length},{id:"tl",label:"Chronologie"},{id:"notes",label:"Notes internes",count:A.notes.length},z.decision_letter&&{id:"letter",label:"Courrier"}].filter(Boolean)} />
      ${r==="file"?t`<div class="grid c2">
        <${b} title="Informations"><${Nn} type=${A.type} fields=${z.fields||{}} jobs=${s} sectors=${i} /></${b}>
        <div class="col"><${b} title="Pièces (liens)"><${Fe} links=${z.links} /></${b}>
          ${z.missing_items&&z.missing_items.length?t`<${b} title="Dernières pièces demandées"><ul style="margin:0;padding-left:18px">${z.missing_items.map(Q=>t`<li>${Q}</li>`)}</ul></${b}>`:null}
          ${S.length?t`<${b} title="Vérification des pièces"><div class="col" style="gap:6px">${S.map((Q,Y)=>t`<${ne} label=${Q} checked=${!!B[Y]}
            onChange=${ve=>c?w(()=>C("instruction.checklist",{id:e,checked:S.map((ce,Z)=>Z===Y?ve:!!B[Z])})):null} />`)}</div>
            ${c?null:t`<div class="faint" style="font-size:11.5px;margin-top:6px">Lecture seule sur cet appareil.</div>`}</${b}>`:null}</div>
      </div>`:null}
      ${r==="msg"?t`<${b}><div class="col"><${Oe} messages=${A.messages} meSide="agent" />
        ${z.status!=="closed"?t`<${Ve} busy=${y} templates=${A.templates} vars=${{nom:z.applicant_name,numero:z.number}}
          onSend=${(Q,Y)=>w(()=>C(`${o}.message`,{id:e,body:Q,links:Y}),"Message envoyé au demandeur.")} />`:null}</div></${b}>`:null}
      ${r==="tl"?t`<${b}><${Je} events=${A.events} /></${b}>`:null}
      ${r==="notes"?t`<${b}><${en} notes=${A.notes} busy=${y} onAdd=${Q=>w(()=>C(`${o}.note`,{id:e,body:Q}),"Note ajoutée.")} /></${b}>`:null}
      ${r==="letter"?t`<div class="col"><div class="row end">${l.device==="web"?t`<${p} size="sm" icon="download" onClick=${()=>f(()=>C("cases.letterPdf",{id:e})).then(qn)}>PDF</${p}>`:null}
        <${p} size="sm" icon="print" onClick=${()=>window.print()}>Imprimer</${p}></div><${Pn} html=${z.decision_letter} /></div>`:null}
      ${u==="decide"?t`<${br} data=${A} jobs=${s} prefix=${o} onClose=${()=>v(null)} onDone=${()=>{v(null),d.reload()}} />`:null}
      ${u==="missing"?t`<${gr} c=${z} prefix=${o} onClose=${()=>v(null)} onDone=${()=>{v(null),d.reload()}} />`:null}
    </div>`}}</${_}>`}function Da({params:e={},mode:n="instruction"}){let a=n==="desk"?"desk":"instruction",[s,i]=h("active"),[o,c]=h(""),[d,$]=h(""),[l,r]=h(""),[m,u]=h(""),[v,f]=h(!1),[y,w]=Re(e.id),A={status:s,assignee:o,type:d,service:l,q:m,overdue:v},z=T(`${a}.list`,A,[y]),q=T("cases.types"),S=T("jobs.list"),B=q.data&&q.data.types||[],Q=n==="desk"?"Dossiers de mon service":"Instruction des dossiers";if(y)return t`<${D} title=${Q}><${fr} id=${y} mode=${n} jobs=${S.data||[]} sectors=${q.data&&q.data.sectors||[]} onBack=${()=>{w(null),z.reload()}} /></${D}>`;let Y=z.data&&z.data.counts||{},ve=z.data&&z.data.services||[];return t`<${D} title=${Q} sub=${n==="desk"?"Dossiers citoyens adressés à votre service.":"File des dossiers citoyens du M.C.C.A."}
    actions=${t`<${se} value=${m} onInput=${u} placeholder="N°, intitulé, demandeur…" />`}>
    <div class="grid c4">
      <${L} label="Nouveaux" value=${Y.submitted||0} />
      <${L} label="En instruction" value=${Y.review||0} />
      <${L} label="Pièces manquantes" value=${Y.missing||0} tone=${Y.missing?"warn":""} />
      <${L} label="En retard" value=${Y.overdue||0} tone=${Y.overdue?"bad":""} hint=${`${Y.mine||0} assigné(s) à moi`} />
    </div>
    <${te} value=${s} onChange=${i} tabs=${vr} />
    <div class="row wrap">
      <${R} style="max-width:170px" value=${o} onChange=${ce=>c(ce.currentTarget.value)} options=${[{value:"",label:"Tous les instructeurs"},{value:"me",label:"Assignés à moi"},{value:"none",label:"Non assignés"}]} />
      <${R} style="max-width:220px" value=${d} onChange=${ce=>$(ce.currentTarget.value)} options=${[{value:"",label:"Tous les types"},...B.map(ce=>({value:ce.id,label:ce.label}))]} />
      ${ve.length>1?t`<${R} style="max-width:200px" value=${l} onChange=${ce=>r(ce.currentTarget.value)} options=${[{value:"",label:"Tous les services"},...ve.map(ce=>({value:ce.id,label:ce.label}))]} />`:null}
      <${ne} label="En retard uniquement" checked=${v} onChange=${f} />
    </div>
    <${b} flush><${_} state=${z}>${ce=>t`<${P} rows=${ce.rows} onRow=${Z=>w(Z.id)} empty="Aucun dossier." maxHeight=${520} columns=${[{key:"number",label:"N°",width:"120px",render:Z=>t`<span class="mono" style="font-size:12px">${Z.number}</span>${Z.agent_unread?t` <${x} tone="gold">•</${x}>`:null}`},{key:"title",label:"Dossier",render:Z=>t`<div class="ellipsis" style="max-width:260px"><b>${Z.title}</b></div><div class="faint" style="font-size:11.5px">${Z.applicant_name}</div>`},{key:"status",label:"Statut",render:Z=>t`<${G} status=${Z.status} map=${Xt} />`},n!=="desk"&&{key:"priority",label:"Priorité",render:Z=>Z.priority?t`<${x} tone=${Lt[Z.priority][1]}>${Lt[Z.priority][0]}</${x}>`:t`<span class="faint">—</span>`},{key:"assignee_name",label:"Instructeur",render:Z=>Z.assignee_name||t`<span class="faint">—</span>`},{key:"due_at",label:"Échéance",render:Z=>["submitted","review"].includes(Z.status)?t`<span class=${za(Z)}>${H(Z.due_at)}${Z.overdue?" · retard":""}</span>`:t`<span class="faint">—</span>`}].filter(Boolean)} />`}</${_}></${b}>
  </${D}>`}var li=e=>t`<${Da} ...${e} mode="desk" />`;function yr({onClose:e,onDone:n}){let a=T("subsidies.settings"),[s,i]=h({amount:"",weeks:"1",reason:"",usage:""}),[o,c]=h([]),[d,$]=j(),l=v=>f=>i({...s,[v]:f.currentTarget.value}),r=a.data||{},m=(Number(s.amount)||0)*(Number(s.weeks)||1),u=async()=>{let v=await d(()=>C("subsidies.create",{...s,amount:Number(s.amount),weeks:Number(s.weeks),links:dt(o)}),"Demande transmise au M.C.C.A.");v&&n(v.id)};return t`<${I} wide title="Nouvelle demande de subvention" onClose=${e} footer=${t`<${p} onClick=${e}>Annuler</${p}>
    <${p} kind="primary" icon="send" busy=${$} disabled=${!s.amount||!s.reason.trim()||!s.usage.trim()} onClick=${u}>Déposer la demande</${p}>`}>
    <div class="alert info" style="font-size:12.5px">Circuit : le M.C.C.A instruit votre demande (pièces, montant, avis), puis le Gouverneur valide la transaction. Les versements sont ensuite automatiques chaque semaine.</div>
    <div class="grid c2">
      <${g} label="Montant par versement *" hint=${r.maxAmount?`Entre ${k(r.minAmount)} et ${k(r.maxAmount)}`:""}><${M} type="number" min="0" value=${s.amount} onInput=${l("amount")} /></${g}>
      <${g} label="Nombre de versements hebdomadaires *" hint="1 = versement unique."><${M} type="number" min="1" max=${r.maxWeeks||12} value=${s.weeks} onInput=${l("weeks")} /></${g}>
    </div>
    <div class="faint">Total demandé : <b class="gold">${k(m)}</b></div>
    <${g} label="Motif *"><${K} value=${s.reason} onInput=${l("reason")} /></${g}>
    <${g} label="Usage prévu des fonds *"><${K} value=${s.usage} onInput=${l("usage")} /></${g}>
    <${g} label=${`Justificatifs${r.requireLinks?` (au moins ${r.requireLinks})`:""}`}><${ct} value=${o} onChange=${c} max=${6} hosts=${r.allowedHosts} /></${g}>
  </${I}>`}function hr({id:e,onChanged:n}){let a=T("subsidies.get",{id:e},[e]),[s,i]=h("follow"),[o,c]=h([]),[d,$]=h(""),[l,r]=j(),m=(u,v)=>l(u,v).then(f=>(f&&(a.reload(),n()),f));return t`<${_} state=${a}>${u=>{let v=u.request,f=v.amount_proposed??v.amount_requested;return t`<div class="col">
      <div class="row between wrap"><div><div class="classif">${v.number}</div>
        <h2 style="margin:2px 0 0;font:600 18px var(--font-serif)">Subvention — ${v.job_label}</h2>
        <div class="muted" style="font-size:12.5px">Déposée le ${H(v.created_at)} par ${v.requester_name}${v.created_by_mcca?" (M.C.C.A)":""}</div></div>
        <div class="row"><${G} status=${v.status} map=${lt} /><${Ie} kind="subsidy_notice" refId=${v.id} />
          ${["submitted","review","missing"].includes(v.status)?t`<${p} size="sm" kind="danger" busy=${r} onClick=${async()=>{await U("Retirer la demande ?","",{danger:!0})&&m(()=>C("subsidies.withdraw",{id:e}),"Demande retirée.")}}>Retirer</${p}>`:null}</div></div>
      <div class="grid c3">
        <${L} label="Montant demandé" value=${k(v.amount_requested)} hint=${`× ${v.weeks_requested} versement(s)`} />
        <${L} label=${v.amount_proposed!=null?"Montant retenu":"Total demandé"} value=${k(f*v.weeks)} hint=${`${k(f)} × ${v.weeks}`} tone=${v.amount_proposed!=null?"gold":""} />
        <${L} label="Déjà versé" value=${k(v.paid_total)} hint=${`${v.paid_weeks}/${v.weeks} versement(s)`} tone=${v.paid_total?"ok":""} />
      </div>
      ${v.status==="missing"?t`<${b} title="Pièces complémentaires demandées"><div class="col">
        <div class="alert warn" style="white-space:pre-wrap">${v.missing_note}</div>
        <${ct} value=${o} onChange=${c} max=${6} />
        <${g} label="Message (facultatif)"><${M} value=${d} onInput=${y=>$(y.currentTarget.value)} /></${g}>
        <div class="row end"><${p} kind="primary" busy=${r} onClick=${()=>m(()=>C("subsidies.complete",{id:e,links:dt(o),message:d}),"Compléments envoyés.")}>Envoyer les compléments</${p}></div>
      </div></${b}>`:null}
      ${v.status==="refused"&&v.gov_reason?t`<div class="alert bad"><b>Refus :</b> ${v.gov_reason}</div>`:null}
      <${te} value=${s} onChange=${i} tabs=${[{id:"follow",label:"Suivi"},{id:"msg",label:"Messages",count:u.messages.length},{id:"file",label:"Demande"}]} />
      ${s==="follow"?t`<${b}><${Je} events=${u.events} /></${b}>`:null}
      ${s==="msg"?t`<${b}><div class="col"><${Oe} messages=${u.messages} meSide="citizen" />
        ${["done","refused"].includes(v.status)?null:t`<${Ve} busy=${r} onSend=${(y,w)=>m(()=>C("subsidies.message",{id:e,body:y,links:w}),"Message envoyé.")} />`}</div></${b}>`:null}
      ${s==="file"?t`<${b}><${ae} items=${[["Motif",t`<div style="white-space:pre-wrap">${v.reason}</div>`],["Usage prévu",t`<div style="white-space:pre-wrap">${v.usage_plan}</div>`],["Justificatifs",t`<${Fe} links=${v.links} />`]]} /></${b}>`:null}
    </div>`}}</${_}>`}function ci({params:e={}}){let n=T("subsidies.mine"),[a,s]=Re(e.id),[i,o]=h(!1);return t`<${D} title="Subventions" sub="Demandez une aide de l'État et suivez son versement." actions=${t`<${p} kind="primary" icon="plus" onClick=${()=>o(!0)}>Nouvelle demande</${p}>`}>
    <div class="split">
      <${b} flush><${_} state=${n}>${c=>t`<${We} items=${c} selected=${a} onSelect=${s} empty="Aucune demande de subvention."
        render=${d=>t`<div class="row between"><b style="font-size:13px">${k((d.amount_proposed??d.amount_requested)*d.weeks)}</b>${d.boss_unread?t`<${x} tone="gold">Nouveau</${x}>`:null}</div>
          <div class="row between" style="margin-top:4px"><span class="faint mono" style="font-size:11.5px">${d.number}</span><${G} status=${d.status} map=${lt} /></div>`} />`}</${_}></${b}>
      <div style="min-width:0">${a?t`<${hr} id=${a} onChanged=${n.reload} />`:t`<${b}><${F} icon="coins" text="Sélectionnez une demande ou déposez-en une nouvelle." /></${b}>`}</div>
    </div>
    ${i?t`<${yr} onClose=${()=>o(!1)} onDone=${c=>{o(!1),s(c),n.reload()}} />`:null}
  </${D}>`}function xr({onClose:e,onDone:n}){let a=T("tickets.subjects"),[s,i]=h({subject:"",title:"",body:""}),[o,c]=h([]),[d,$]=j(),l=r=>m=>i({...s,[r]:m.currentTarget.value});return t`<${I} title="Écrire au M.C.C.A" onClose=${e} footer=${t`<${p} onClick=${e}>Annuler</${p}>
    <${p} kind="primary" icon="send" busy=${$} disabled=${!s.subject||!s.title.trim()||!s.body.trim()} onClick=${async()=>{let r=await d(()=>C("tickets.open",{...s,links:dt(o)}),"Message envoyé.");r&&n(r.id)}}>Envoyer</${p}>`}>
    <${g} label="Sujet *"><${R} placeholder="— Sujet —" value=${s.subject} options=${(a.data||[]).map(r=>({value:r.id,label:r.label}))} onChange=${l("subject")} /></${g}>
    <${g} label="Objet *"><${M} value=${s.title} onInput=${l("title")} /></${g}>
    <${g} label="Message *"><${K} value=${s.body} onInput=${l("body")} /></${g}>
    <${g} label="Pièces (liens)"><${ct} value=${o} onChange=${c} max=${4} /></${g}>
  </${I}>`}function kr({id:e,onChanged:n}){let a=T("tickets.get",{id:e},[e]),[s,i]=j(),o=(c,d)=>s(c,d).then($=>($&&(a.reload(),n()),$));return t`<${_} state=${a}>${c=>t`<div class="col">
    <div class="row between wrap"><div><div class="classif">${c.ticket.number} · ${c.ticket.subjectLabel}</div><h2 style="margin:2px 0 0;font:600 17px var(--font-serif)">${c.ticket.title}</h2></div>
      <div class="row"><${G} status=${c.ticket.status} map=${jt} />
        ${c.ticket.status!=="closed"?t`<${p} size="sm" busy=${i} onClick=${()=>o(()=>C("tickets.close",{id:e}),"Conversation close.")}>Clore</${p}>`:null}</div></div>
    <${b}><div class="col"><${Oe} messages=${c.messages} meSide="citizen" />
      ${c.ticket.status!=="closed"?t`<${Ve} busy=${i} onSend=${(d,$)=>o(()=>C("tickets.reply",{id:e,body:d,links:$}),"Message envoyé.")} />`:t`<div class="faint">Conversation close.</div>`}</div></${b}>
  </div>`}</${_}>`}function wr(){let e=T("appointments.available"),n=T("appointments.mine"),a=T("tickets.mine"),[s,i]=h(null),[o,c]=h(""),[d,$]=h(""),[l,r]=j(),m=()=>{e.reload(),n.reload()};return t`<div class="col">
    <${b} title="Mes rendez-vous"><${_} state=${n}>${u=>t`<${P} rows=${u} empty="Aucun rendez-vous." columns=${[{key:"starts_at",label:"Date",render:v=>N(v.starts_at)},{key:"agent_name",label:"Agent"},{key:"location",label:"Lieu"},{key:"subject",label:"Objet"},{key:"status",label:"Statut",render:v=>t`<${G} status=${v.status} map=${Zt} />${v.cancel_reason?t`<div class="faint" style="font-size:11px">${v.cancel_reason}</div>`:null}`},{key:"x",label:"",render:v=>v.status==="booked"&&v.starts_at>Date.now()?t`<${p} size="sm" kind="danger" busy=${r} onClick=${async()=>{await U("Annuler ce rendez-vous ?","",{danger:!0})&&await l(()=>C("appointments.cancel",{id:v.id}),"Rendez-vous annulé.")&&m()}}>Annuler</${p}>`:null}]} />`}</${_}></${b}>
    <${b} title="Créneaux disponibles"><${_} state=${e}>${u=>t`<${P} rows=${u} empty="Aucun créneau publié pour le moment." maxHeight=${300} columns=${[{key:"starts_at",label:"Date",render:v=>N(v.starts_at)},{key:"d",label:"Durée",render:v=>`${Math.round((v.ends_at-v.starts_at)/6e4)} min`},{key:"agent_name",label:"Agent"},{key:"location",label:"Lieu"},{key:"x",label:"",render:v=>t`<${p} size="sm" kind="primary" onClick=${()=>{i(v),c(""),$("")}}>Réserver</${p}>`}]} />`}</${_}></${b}>
    ${s?t`<${I} title=${`Réserver — ${N(s.starts_at)}`} onClose=${()=>i(null)} footer=${t`<${p} onClick=${()=>i(null)}>Annuler</${p}>
      <${p} kind="primary" busy=${r} disabled=${!o.trim()} onClick=${async()=>{await l(()=>C("appointments.book",{slotId:s.id,subject:o,ticketId:d||void 0}),"Rendez-vous réservé.")&&(i(null),m())}}>Confirmer</${p}>`}>
      <${g} label="Objet du rendez-vous *"><${M} value=${o} onInput=${u=>c(u.currentTarget.value)} /></${g}>
      <${g} label="Rattacher à une conversation (facultatif)"><${R} placeholder="— Aucune —" value=${d} onChange=${u=>$(u.currentTarget.value)}
        options=${(a.data||[]).filter(u=>u.status!=="closed").map(u=>({value:u.id,label:`${u.number} — ${u.title}`}))} /></${g}>
    </${I}>`:null}
  </div>`}function di({params:e={}}){let[n,a]=h(e.tab==="rdv"?"rdv":"msg"),s=T("tickets.mine"),[i,o]=Re(e.ticket),[c,d]=h(!1);return t`<${D} title="Contacter le M.C.C.A" sub="Questions, contestations, signalements et rendez-vous (facultatif)."
    actions=${n==="msg"?t`<${p} kind="primary" icon="plus" onClick=${()=>d(!0)}>Nouveau message</${p}>`:null}>
    <${te} value=${n} onChange=${a} tabs=${[{id:"msg",label:"Messages"},{id:"rdv",label:"Rendez-vous"}]} />
    ${n==="msg"?t`<div class="split">
      <${b} flush><${_} state=${s}>${$=>t`<${We} items=${$} selected=${i} onSelect=${o} empty="Aucune conversation."
        render=${l=>t`<div class="row between"><b class="ellipsis" style="font-size:13px">${l.title}</b>${l.boss_unread?t`<${x} tone="gold">Réponse</${x}>`:null}</div>
          <div class="row between" style="margin-top:4px"><span class="faint" style="font-size:11.5px">${l.subjectLabel}</span><${G} status=${l.status} map=${jt} /></div>`} />`}</${_}></${b}>
      <div style="min-width:0">${i?t`<${kr} id=${i} onChanged=${s.reload} />`:t`<${b}><${F} icon="chat" text="Sélectionnez une conversation." /><div class="faint" style="text-align:center;font-size:12px">Hotline en jeu : 999-9999</div></${b}>`}</div>
    </div>`:t`<${wr} />`}
    ${c?t`<${xr} onClose=${()=>d(!1)} onDone=${$=>{d(!1),o($),s.reload()}} />`:null}
  </${D}>`}function _r({r:e,onClose:n,onDone:a}){let[s,i]=h(String(e.amount_proposed??e.amount_requested)),[o,c]=h(String(e.weeks)),[d,$]=h(e.opinion||""),[l,r]=j();return t`<${I} title=${`Avis favorable — ${e.number}`} onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" busy=${r} disabled=${!d.trim()} onClick=${async()=>{await l(()=>C("subsidies.propose",{id:e.id,amount:Number(s),weeks:Number(o),opinion:d}),"Transmise au Gouverneur.")&&a()}}>Transmettre au Gouverneur</${p}>`}>
    <div class="grid c2">
      <${g} label="Montant par versement" hint=${`Demandé : ${k(e.amount_requested)}`}><${M} type="number" min="0" value=${s} onInput=${m=>i(m.currentTarget.value)} /></${g}>
      <${g} label="Versements hebdomadaires" hint=${`Demandés : ${e.weeks_requested}`}><${M} type="number" min="1" value=${o} onInput=${m=>c(m.currentTarget.value)} /></${g}>
    </div>
    <div class="faint">Total : <b class="gold">${k((Number(s)||0)*(Number(o)||0))}</b></div>
    <${g} label="Avis motivé du M.C.C.A *" hint="Visible du Gouverneur, pas de l'entreprise."><${K} value=${d} onInput=${m=>$(m.currentTarget.value)} /></${g}>
  </${I}>`}function Cr({onClose:e,onDone:n}){let a=T("jobs.list"),[s,i]=h({job:"",amount:"",weeks:"1",reason:"",usage:""}),[o,c]=j(),d=$=>l=>i({...s,[$]:l.currentTarget.value});return t`<${I} title="Demande au nom d'une entreprise" onClose=${e} footer=${t`<${p} onClick=${e}>Annuler</${p}>
    <${p} kind="primary" busy=${c} disabled=${!s.job||!s.amount||!s.reason.trim()||!s.usage.trim()} onClick=${async()=>{let $=await o(()=>C("subsidies.createFor",{...s,amount:Number(s.amount),weeks:Number(s.weeks)}),"Demande créée.");$&&n($.id)}}>Créer</${p}>`}>
    <${g} label="Entreprise *"><${R} placeholder="— Entreprise —" value=${s.job} options=${(a.data||[]).map($=>({value:$.name,label:$.label}))} onChange=${d("job")} /></${g}>
    <div class="grid c2"><${g} label="Montant par versement *"><${M} type="number" value=${s.amount} onInput=${d("amount")} /></${g}>
      <${g} label="Versements *"><${M} type="number" min="1" value=${s.weeks} onInput=${d("weeks")} /></${g}></div>
    <${g} label="Motif *"><${K} value=${s.reason} onInput=${d("reason")} /></${g}>
    <${g} label="Usage prévu *"><${K} value=${s.usage} onInput=${d("usage")} /></${g}>
  </${I}>`}function Ar({id:e,onBack:n}){let a=T("subsidies.detail",{id:e},[e]),s=T("subsidies.colleagues"),[i,o]=h("file"),[c,d]=h(null),[$,l]=j(),r=(m,u)=>$(m,u).then(v=>(v&&a.reload(),v));return t`<${_} state=${a}>${m=>{let u=m.request,v=["submitted","review","missing"].includes(u.status);return t`<div class="col">
      <div class="row between wrap">
        <div class="row"><${p} kind="ghost" size="sm" icon="back" onClick=${n}>Retour</${p}>
          <div><div class="classif">${u.number}</div><h2 style="margin:2px 0 0;font:600 18px var(--font-serif)">${u.job_label}</h2>
            <div class="muted" style="font-size:12.5px">Déposée le ${N(u.created_at)} par ${u.requester_name}${u.created_by_mcca?" (M.C.C.A)":""}</div></div></div>
        <div class="row"><${G} status=${u.status} map=${lt} /><${Ie} kind="subsidy_notice" refId=${u.id} /></div>
      </div>
      <div class="grid c3">
        <${L} label="Demandé" value=${k(u.amount_requested*u.weeks_requested)} hint=${`${k(u.amount_requested)} × ${u.weeks_requested}`} />
        <${L} label="Proposé" value=${u.amount_proposed!=null?k(u.amount_proposed*u.weeks):"—"} hint=${u.amount_proposed!=null?`${k(u.amount_proposed)} × ${u.weeks}`:""} tone="gold" />
        <${L} label="Versé" value=${k(u.paid_total)} hint=${`${u.paid_weeks}/${u.weeks}`} />
      </div>
      <${b}><div class="row wrap between">
        <div class="row wrap"><span class="muted" style="font-size:12.5px">Instructeur : <b>${u.assignee_name||"non assigné"}</b></span>
          ${v&&s.data?t`<${R} style="max-width:210px" placeholder="Assigner à…" value="" options=${s.data.map(f=>({value:f.identifier,label:f.name}))}
            onChange=${f=>f.currentTarget.value&&r(()=>C("subsidies.assign",{id:e,identifier:f.currentTarget.value}),"Demande assignée.")} />`:null}
          ${v?t`<${p} size="sm" icon="hand" onClick=${()=>r(()=>C("subsidies.assign",{id:e}),"Prise en charge.")}>Prendre</${p}>`:null}</div>
        <div class="row wrap">
          ${["submitted","review"].includes(u.status)?t`<${p} size="sm" icon="alert" busy=${l} onClick=${async()=>{let f=await U("Demander des pièces","",{okLabel:"Envoyer",input:{label:"Pièces demandées",required:!0}});f&&r(()=>C("subsidies.requestMissing",{id:e,body:f}),"Demande envoyée.")}}>Pièces</${p}>`:null}
          ${["submitted","review"].includes(u.status)?t`<${p} size="sm" kind="primary" icon="check" onClick=${()=>d("propose")}>Avis favorable</${p}>`:null}
          ${v?t`<${p} size="sm" kind="danger" busy=${l} onClick=${async()=>{let f=await U("Refuser la demande","La demande sera refusée sans passer par le Gouverneur.",{danger:!0,okLabel:"Refuser",input:{label:"Motif",required:!0}});f&&r(()=>C("subsidies.reject",{id:e,reason:f}),"Demande refusée.")}}>Refuser</${p}>`:null}
          ${u.status==="awaiting_gov"?t`<${p} size="sm" busy=${l} onClick=${()=>r(()=>C("subsidies.recall",{id:e}),"Demande rappelée en instruction.")}>Rappeler en instruction</${p}>`:null}
        </div></div></${b}>
      ${u.opinion?t`<div class="alert info"><b>Avis du M.C.C.A</b>${u.proposed_by_name?` (${u.proposed_by_name})`:""} : ${u.opinion}</div>`:null}
      ${u.gov_name?t`<div class=${u.status==="refused"?"alert bad":"alert ok"}>Gouverneur : ${u.gov_name} — ${N(u.decided_at)}${u.gov_reason?` — ${u.gov_reason}`:""}</div>`:null}
      <${te} value=${i} onChange=${o} tabs=${[{id:"file",label:"Demande"},{id:"msg",label:"Messages",count:m.messages.length},{id:"tl",label:"Chronologie"},{id:"notes",label:"Notes internes",count:m.notes.length},{id:"hist",label:"Historique entreprise"}]} />
      ${i==="file"?t`<${b}><${ae} items=${[["Motif",t`<div style="white-space:pre-wrap">${u.reason}</div>`],["Usage prévu",t`<div style="white-space:pre-wrap">${u.usage_plan}</div>`],["Justificatifs",t`<${Fe} links=${u.links} />`]]} /></${b}>`:null}
      ${i==="msg"?t`<${b}><div class="col"><${Oe} messages=${m.messages} meSide="agent" />
        <${Ve} busy=${l} onSend=${(f,y)=>r(()=>C("subsidies.reply",{id:e,body:f,links:y}),"Message envoyé.")} /></div></${b}>`:null}
      ${i==="tl"?t`<${b}><${Je} events=${m.events} /></${b}>`:null}
      ${i==="notes"?t`<${b}><${en} notes=${m.notes} busy=${l} onAdd=${f=>r(()=>C("subsidies.note",{id:e,body:f}),"Note ajoutée.")} /></${b}>`:null}
      ${i==="hist"?t`<${b}><${P} rows=${m.history} empty="Aucune autre demande." columns=${[{key:"number",label:"N°"},{key:"created_at",label:"Date",render:f=>H(f.created_at)},{key:"amount",label:"Montant",num:!0,render:f=>`${k(f.amount)} × ${f.weeks}`},{key:"status",label:"Statut",render:f=>t`<${G} status=${f.status} map=${lt} />`}]} /></${b}>`:null}
      ${c==="propose"?t`<${_r} r=${u} onClose=${()=>d(null)} onDone=${()=>{d(null),a.reload()}} />`:null}
    </div>`}}</${_}>`}function ui({params:e={}}){let[n,a]=h("open"),[s,i]=h(""),[o,c]=h(""),[d,$]=Re(e.id),[l,r]=h(!1),m=T("subsidies.queue",{status:n,assignee:s,q:o},[d]);if(d)return t`<${D} title="Subventions"><${Ar} id=${d} onBack=${()=>{$(null),m.reload()}} /></${D}>`;let u=m.data&&m.data.counts||{};return t`<${D} title="Subventions" sub="Instruction des demandes ; le Gouverneur valide ensuite la transaction."
    actions=${t`<${se} value=${o} onInput=${c} /><${p} icon="plus" onClick=${()=>r(!0)}>Au nom d'une entreprise</${p}>`}>
    <div class="grid c4">
      <${L} label="À instruire" value=${(u.submitted||0)+(u.review||0)} />
      <${L} label="Pièces manquantes" value=${u.missing||0} tone=${u.missing?"warn":""} />
      <${L} label="Chez le Gouverneur" value=${u.awaiting_gov||0} tone="gold" />
      <${L} label="Versements en cours" value=${(u.active||0)+(u.approved||0)} tone="ok" />
    </div>
    <${te} value=${n} onChange=${a} tabs=${[{id:"open",label:"En instruction"},{id:"awaiting_gov",label:"En attente du Gouverneur"},{id:"active",label:"Actives"},{id:"done",label:"Versées"},{id:"refused",label:"Refusées"},{id:"all",label:"Toutes"}]} />
    <div class="row"><${R} style="max-width:200px" value=${s} onChange=${v=>i(v.currentTarget.value)} options=${[{value:"",label:"Tous les instructeurs"},{value:"me",label:"Assignées à moi"},{value:"none",label:"Non assignées"}]} /></div>
    <${b} flush><${_} state=${m}>${v=>t`<${P} rows=${v.rows} onRow=${f=>$(f.id)} maxHeight=${480} empty="Aucune demande." columns=${[{key:"number",label:"N°",render:f=>t`<span class="mono" style="font-size:12px">${f.number}</span>${f.agent_unread?t` <${x} tone="gold">•</${x}>`:null}`},{key:"job_label",label:"Entreprise"},{key:"amount",label:"Montant",num:!0,render:f=>`${k(f.amount_proposed??f.amount_requested)} × ${f.weeks}`},{key:"status",label:"Statut",render:f=>t`<${G} status=${f.status} map=${lt} />`},{key:"assignee_name",label:"Instructeur",render:f=>f.assignee_name||t`<span class="faint">—</span>`},{key:"created_at",label:"Dépôt",render:f=>H(f.created_at)}]} />`}</${_}></${b}>
    ${l?t`<${Cr} onClose=${()=>r(!1)} onDone=${v=>{r(!1),$(v)}} />`:null}
  </${D}>`}function Tr({id:e,onChanged:n}){let a=T("inbox.get",{id:e},[e]),s=T("inbox.colleagues"),[i,o]=h("msg"),[c,d]=j(),$=(l,r)=>c(l,r).then(m=>(m&&(a.reload(),n()),m));return t`<${_} state=${a}>${l=>{let r=l.ticket;return t`<div class="col">
      <div class="row between wrap"><div><div class="classif">${r.number} · ${r.subjectLabel}</div><h2 style="margin:2px 0 0;font:600 17px var(--font-serif)">${r.title}</h2>
        <div class="muted" style="font-size:12.5px">${r.job_label} · ${r.opened_by_name}</div></div>
        <div class="row wrap"><${G} status=${r.status} map=${jt} />
          ${s.data?t`<${R} style="max-width:180px" placeholder=${r.assignee_name?`Suivi : ${r.assignee_name}`:"Attribuer…"} value="" options=${s.data.map(m=>({value:m.identifier,label:m.name}))}
            onChange=${m=>m.currentTarget.value&&$(()=>C("inbox.assign",{id:e,identifier:m.currentTarget.value}),"Conversation attribuée.")} />`:null}
          <${p} size="sm" busy=${d} onClick=${()=>$(()=>C("inbox.setStatus",{id:e,status:r.status==="closed"?"open":"closed"}),r.status==="closed"?"Conversation rouverte.":"Conversation close.")}>${r.status==="closed"?"Rouvrir":"Clore"}</${p}></div></div>
      <${te} value=${i} onChange=${o} tabs=${[{id:"msg",label:"Messages",count:l.messages.length},{id:"notes",label:"Notes internes",count:l.notes.length},{id:"tl",label:"Chronologie"}]} />
      ${i==="msg"?t`<${b}><div class="col"><${Oe} messages=${l.messages} meSide="agent" />
        ${l.appointments.length?t`<div class="alert info">Rendez-vous : ${l.appointments.map(m=>`${N(m.starts_at)} (${(Zt[m.status]||[m.status])[0]})`).join(" · ")}</div>`:null}
        <${Ve} busy=${d} templates=${l.templates} vars=${{nom:r.opened_by_name,numero:r.number}}
          onSend=${(m,u,v)=>$(()=>C("inbox.reply",{id:e,body:m,links:u,close:!!(v&&v.close)}),"Réponse envoyée.")}
          extra=${(m,u)=>t`<${p} size="sm" disabled=${!m.trim()} onClick=${()=>u({close:!0})}>Répondre et clore</${p}>`} /></div></${b}>`:null}
      ${i==="notes"?t`<${b}><${en} notes=${l.notes} busy=${d} onAdd=${m=>$(()=>C("inbox.note",{id:e,body:m}),"Note ajoutée.")} /></${b}>`:null}
      ${i==="tl"?t`<${b}><${Je} events=${l.events} /></${b}>`:null}
    </div>`}}</${_}>`}function Sr(){let[e,n]=h("mine"),a=T("appointments.agenda",{scope:e},[e]),[s,i]=h({date:"",time:"14:00",duration:"30",count:"4",location:""}),[o,c]=j(),d=r=>m=>i({...s,[r]:m.currentTarget.value}),$=async()=>{let r=new Date(`${s.date}T${s.time}:00`).getTime();Number.isFinite(r)&&await o(()=>C("appointments.createSlots",{start:r,duration:Number(s.duration),count:Number(s.count),location:s.location}),"Créneaux publiés.")&&a.reload()},l=async r=>{let m=await U("Annuler ce créneau ?",r.status==="booked"?`L'entreprise ${r.job_label} sera prévenue.`:"",{danger:!0,okLabel:"Annuler le créneau",input:{label:"Motif (facultatif)"}});m!==null&&m!==!1&&await o(()=>C("appointments.cancelSlot",{id:r.id,reason:m}),"Créneau annulé.")&&a.reload()};return t`<div class="col">
    <${b} title="Publier des créneaux"><div class="row wrap" style="align-items:flex-end">
      <${g} label="Date"><${M} type="date" value=${s.date} onInput=${d("date")} /></${g}>
      <${g} label="Début"><${M} type="time" value=${s.time} onInput=${d("time")} /></${g}>
      <${g} label="Durée (min)"><${M} type="number" style="width:90px" value=${s.duration} onInput=${d("duration")} /></${g}>
      <${g} label="Nombre"><${M} type="number" style="width:80px" value=${s.count} onInput=${d("count")} /></${g}>
      <${g} label="Lieu"><${M} value=${s.location} placeholder="Bureau du M.C.C.A" onInput=${d("location")} /></${g}>
      <${p} kind="primary" icon="plus" busy=${c} disabled=${!s.date||!s.time} onClick=${$}>Publier</${p}>
    </div></${b}>
    <${b} title="Agenda" actions=${t`<${R} value=${e} onChange=${r=>n(r.currentTarget.value)} options=${[{value:"mine",label:"Mes créneaux"},{value:"all",label:"Tout le service"}]} />`}>
      <${_} state=${a}>${r=>t`<${P} rows=${r} maxHeight=${360} empty="Aucun créneau." columns=${[{key:"starts_at",label:"Date",render:m=>N(m.starts_at)},{key:"d",label:"Durée",render:m=>`${Math.round((m.ends_at-m.starts_at)/6e4)} min`},e==="all"&&{key:"agent_name",label:"Agent"},{key:"job_label",label:"Entreprise",render:m=>m.job_label?t`<b>${m.job_label}</b><div class="faint" style="font-size:11.5px">${m.subject||""}</div>`:t`<span class="faint">—</span>`},{key:"status",label:"Statut",render:m=>t`<${G} status=${m.status} map=${Zt} />`},{key:"x",label:"",render:m=>t`<div class="row">${m.status==="booked"?t`<${p} size="sm" onClick=${()=>o(()=>C("appointments.markDone",{id:m.id}),"Rendez-vous tenu.").then(u=>u&&a.reload())}>Tenu</${p}>`:null}
          ${["open","booked"].includes(m.status)?t`<${p} size="sm" kind="danger" onClick=${()=>l(m)}>Annuler</${p}>`:null}</div>`}].filter(Boolean)} />`}</${_}></${b}>
  </div>`}function $i({params:e={}}){let[n,a]=h(e.tab==="rdv"?"rdv":"msg"),[s,i]=h("active"),[o,c]=h(""),[d,$]=h(""),[l,r]=Re(e.ticket),m=T(n==="msg"?"inbox.list":null,{status:s,assignee:o,q:d},[n]),u=m.data&&m.data.counts||{};return t`<${D} title="Messages entreprises & RDV" sub="Boîte de réception du M.C.C.A et créneaux de rendez-vous.">
    <${te} value=${n} onChange=${a} tabs=${[{id:"msg",label:"Messages",count:u.unread},{id:"rdv",label:"Rendez-vous"}]} />
    ${n==="msg"?t`<div class="split">
      <${b} flush>
        <div class="col" style="padding:10px 12px;gap:8px">
          <${se} value=${d} onInput=${$} />
          <div class="row"><${R} value=${s} onChange=${v=>i(v.currentTarget.value)} options=${[{value:"active",label:"En cours"},{value:"open",label:"À répondre"},{value:"pending",label:"En attente entreprise"},{value:"closed",label:"Closes"},{value:"all",label:"Toutes"}]} />
            <${R} value=${o} onChange=${v=>c(v.currentTarget.value)} options=${[{value:"",label:"Tous"},{value:"me",label:"Les miennes"},{value:"none",label:"Non attribuées"}]} /></div>
        </div>
        <${_} state=${m}>${v=>t`<${We} items=${v.rows} selected=${l} onSelect=${r} empty="Aucune conversation."
          render=${f=>t`<div class="row between"><b class="ellipsis" style="font-size:13px">${f.job_label}</b>${f.agent_unread?t`<${x} tone="gold">Nouveau</${x}>`:null}</div>
            <div class="ellipsis muted" style="font-size:12.5px">${f.title}</div>
            <div class="row between" style="margin-top:3px"><span class="faint" style="font-size:11px">${f.subjectLabel} · ${N(f.last_message_at)}</span><${G} status=${f.status} map=${jt} /></div>`} />`}</${_}>
      </${b}>
      <div style="min-width:0">${l?t`<${Tr} id=${l} onChanged=${m.reload} />`:t`<${b}><${F} icon="mail" text="Sélectionnez une conversation." /></${b}>`}</div>
    </div>`:t`<${Sr} />`}
  </${D}>`}function pi({params:e={}}){let n=T("gov.validations.list"),[a,s]=h("pending"),[i,o]=Re(e.id),[c,d]=j(),$=async(l,r)=>{let m="";if(r){if(!await U("Approuver la transaction ?",`${l.job_label} : ${k(l.amount_proposed)} × ${l.weeks} versement(s) = ${k(l.total)}.`,{okLabel:"Approuver"}))return}else if(m=await U("Refuser la transaction ?","",{danger:!0,okLabel:"Refuser",input:{label:"Motif du refus",required:!0}}),!m)return;await c(()=>C("gov.validations.decide",{id:l.id,approve:r,reason:m}),r?"Transaction approuvée.":"Transaction refusée.")&&(o(null),n.reload())};return t`<${D} title="Validations financières" sub="Subventions instruites par le M.C.C.A : approuvez ou refusez la transaction.">
    <${_} state=${n}>${l=>{let r=a==="pending"?l.pending:l.history,m=r.find(u=>u.id===i);return t`<div class="col">
        <div class="grid c3">
          <${L} label="En attente" value=${l.stats.pending} tone=${l.stats.pending?"warn":""} hint=${k(l.stats.pendingTotal)} />
          <${L} label="Subventions actives" value=${l.stats.active} tone="ok" />
          <${L} label="Total versé" value=${k(l.stats.paidTotal)} />
        </div>
        <${te} value=${a} onChange=${u=>{s(u),o(null)}} tabs=${[{id:"pending",label:"À valider",count:l.pending.length},{id:"history",label:"Historique"}]} />
        <div class="split">
          <${b} flush><${We} items=${r} selected=${i} onSelect=${o} empty=${a==="pending"?"Aucune transaction à valider.":"Aucune décision."}
            render=${u=>t`<div class="row between"><b style="font-size:13px">${u.job_label}</b><span class="gold">${k(u.total)}</span></div>
              <div class="row between" style="margin-top:3px"><span class="faint mono" style="font-size:11.5px">${u.number}</span><${G} status=${u.status} map=${lt} /></div>`} /></${b}>
          <div style="min-width:0">${m?t`<${b} title=${`${m.number} — ${m.job_label}`} actions=${t`<${Ie} kind="subsidy_notice" refId=${m.id} />`}>
            <div class="col">
              <${ae} items=${[["Montant retenu",t`<b class="gold">${k(m.amount_proposed)}</b> × ${m.weeks} versement(s) hebdomadaire(s)`],["Total",k(m.total)],["Demandé initialement",`${k(m.amount_requested)} × ${m.weeks_requested}`],["Motif",t`<div style="white-space:pre-wrap">${m.reason}</div>`],["Usage",t`<div style="white-space:pre-wrap">${m.usage_plan}</div>`],["Justificatifs",t`<${Fe} links=${m.links} />`],["Avis du M.C.C.A",t`<div style="white-space:pre-wrap">${m.opinion||"—"}</div><div class="faint" style="font-size:11.5px">${m.proposed_by_name||""} · ${N(m.proposed_at)}</div>`],m.gov_name&&["Décision",`${m.gov_name} — ${N(m.decided_at)}${m.gov_reason?` — ${m.gov_reason}`:""}`],m.paid_weeks?["Versements",`${m.paid_weeks}/${m.weeks} — ${k(m.paid_total)}`]:null]} />
              ${m.status==="awaiting_gov"?t`<div class="row end"><${p} kind="danger" busy=${d} onClick=${()=>$(m,!1)}>Refuser</${p}>
                <${p} kind="primary" icon="check" busy=${d} onClick=${()=>$(m,!0)}>Approuver la transaction</${p}></div>`:null}
            </div></${b}>`:t`<${b}><${F} icon="seal" text="Sélectionnez une demande." /></${b}>`}</div>
        </div></div>`}}</${_}>
  </${D}>`}function Mr({pub:e,kinds:n,onClose:a,onDone:s}){let[i,o]=h({kind:e?e.kind:(n[0]||{}).id,title:e?e.title:"",summary:e?e.summary:"",body:e?e.body:""}),[c,d]=h(!1),[$,l]=j(),r=u=>v=>o({...i,[u]:v.currentTarget.value}),m=async u=>{await $(()=>C("gov.publications.save",{...i,groupId:e?e.group_id:void 0,publish:u,sms:c}),u?"Publication en ligne.":"Brouillon enregistré.")&&s()};return t`<${I} wide title=${e?`Nouvelle version — ${e.number}`:"Nouvelle publication"} onClose=${a} footer=${t`
    <${ne} label="Envoyer une alerte lb-phone" checked=${c} onChange=${d} /><span style="flex:1"></span>
    <${p} onClick=${a}>Annuler</${p}><${p} busy=${l} onClick=${()=>m(!1)}>Brouillon</${p}>
    <${p} kind="primary" icon="megaphone" busy=${l} disabled=${!i.title.trim()||!i.body.trim()} onClick=${()=>m(!0)}>Publier</${p}>`}>
    <div class="grid c2"><${g} label="Type"><${R} value=${i.kind} options=${n.map(u=>({value:u.id,label:u.label}))} onChange=${r("kind")} /></${g}>
      <${g} label="Titre *"><${M} value=${i.title} onInput=${r("title")} /></${g}></div>
    <${g} label="Résumé"><${M} value=${i.summary} onInput=${r("summary")} /></${g}>
    <${g} label="Texte *" hint="HTML simple accepté (p, h2, h3, ul, li, b, i, table). Tout le reste est retiré."><${K} style="min-height:220px;font-family:var(--font-mono)" value=${i.body} onInput=${r("body")} /></${g}>
    ${i.body?t`<div class="paper"><div class="faint" style="font-size:11px">Aperçu (texte)</div><h2>${i.title}</h2><div style="white-space:pre-wrap">${i.body.replace(/<[^>]*>/g,"")}</div></div>`:null}
  </${I}>`}function mi(){let e=T("gov.publications.list"),[n,a]=h(null),[s,i]=h(null),o=T(s?"gov.publications.history":null,{groupId:s},[s]),[c]=j(),d={draft:["Brouillon",""],published:["En ligne","ok"],replaced:["Remplacée",""],archived:["Archivée","bad"]};return t`<${D} title="Publications" sub="Décrets, règles en vigueur et annonces publiques (visibles dans l'espace citoyen)."
    actions=${t`<${p} kind="primary" icon="plus" onClick=${()=>a({pub:null})}>Nouvelle publication</${p}>`}>
    <${b} flush><${_} state=${e}>${$=>t`<${P} rows=${$.rows} empty="Aucune publication." columns=${[{key:"number",label:"N°",render:l=>t`<span class="mono" style="font-size:12px">${l.number}</span><div class="faint" style="font-size:11px">v${l.version}</div>`},{key:"kind",label:"Type",render:l=>t`<${x} tone="gold">${l.kindLabel}</${x}>`},{key:"title",label:"Titre",render:l=>t`<b>${l.title}</b><div class="faint" style="font-size:11.5px">${l.author_name}</div>`},{key:"status",label:"Statut",render:l=>t`<${G} status=${l.status} map=${d} />`},{key:"published_at",label:"Publiée",render:l=>H(l.published_at)},{key:"x",label:"",render:l=>t`<div class="row">
        <${p} size="sm" onClick=${()=>a({pub:l})}>Modifier</${p}>
        <${p} size="sm" kind="ghost" icon="clock" onClick=${()=>i(l.group_id)} />
        ${l.status!=="archived"?t`<${p} size="sm" kind="danger" onClick=${async()=>{await U("Archiver cette publication ?","Elle ne sera plus visible du public.",{danger:!0})&&await c(()=>C("gov.publications.archive",{groupId:l.group_id}),"Publication archivée.")&&e.reload()}}>Archiver</${p}>`:null}</div>`}]} />`}</${_}></${b}>
    ${n&&e.data?t`<${Mr} pub=${n.pub} kinds=${e.data.kinds} onClose=${()=>a(null)} onDone=${()=>{a(null),e.reload()}} />`:null}
    ${s?t`<${I} wide title="Historique des versions" onClose=${()=>i(null)}><${_} state=${o}>${$=>t`<div class="col">${$.map(l=>t`<${b} key=${l.id}
      title=${`Version ${l.version} — ${l.title}`} actions=${t`<${G} status=${l.status} map=${d} />`}>
      <div class="faint" style="font-size:11.5px;margin-bottom:6px">${l.author_name} · ${N(l.published_at||l.created_at)}</div>
      <div class="paper" dangerouslySetInnerHTML=${{__html:l.body}}></div></${b}>`)}</div>`}</${_}></${I}>`:null}
  </${D}>`}var ut=["pc","tablet","web"],vi=["pc","web"];J({id:"citizen.cases",title:"Mes dossiers",icon:"folder",group:"citizen",need:"any",devices:ut,order:10,component:ii,size:[1080,700]});J({id:"citizen.decisions",title:"Mes décisions",icon:"seal",group:"citizen",need:"any",devices:ut,order:20,component:oi,size:[1e3,700]});J({id:"citizen.info",title:"Infos publiques",icon:"megaphone",group:"citizen",need:"any",devices:ut,order:30,component:ri,size:[960,680]});J({id:"business.subsidies",title:"Subventions",icon:"coins",group:"business",need:"boss",devices:ut,order:40,component:ci,size:[1040,700]});J({id:"business.contact",title:"Contacter le M.C.C.A",icon:"chat",group:"business",need:"boss",devices:ut,order:50,component:di,size:[1040,700]});J({id:"service.desk",title:"Dossiers du service",icon:"inbox",group:"service",need:"service.cases",devices:["tablet","web"],order:10,component:li,size:[1080,700]});J({id:"mcca.instruction",title:"Instruction des dossiers",icon:"folder",group:"mcca",need:"mcca.cases",devices:vi,order:30,component:Da,size:[1120,720]});J({id:"mcca.subsidies",title:"Subventions",icon:"coins",group:"mcca",need:"mcca.subsidies",devices:vi,order:31,component:ui,size:[1100,720]});J({id:"mcca.inbox",title:"Messages entreprises & RDV",icon:"mail",group:"mcca",need:"mcca",devices:ut,order:32,component:$i,size:[1100,720]});J({id:"gov.validations",title:"Validations financières",icon:"seal",group:"gov",need:"governor",devices:ut,order:10,component:pi,size:[1080,700]});J({id:"gov.publications",title:"Publications",icon:"megaphone",group:"gov",need:["governor","mcca.comms"],devices:ut,order:20,component:mi,size:[1080,700]});var Ia={critical:["Critique","bad"],high:["Élevé","warn"],medium:["Moyen","gold"],low:["Faible","info"]},Bn={new:["Nouvelle","info"],reviewed:["Examinée","gold"],dismissed:["Écartée",""],transmitted:["Transmise","bad"]},Ra={jump:"Saut brutal",internal:"Incohérence interne",sector:"Marge hors secteur",charges:"Charges gonflées",payroll:"CA sans masse salariale",donation:"Dons répétés / sous seuil",round:"Chiffres ronds",status:"Statut juridique"},zr={A:"ok",B:"info",C:"warn",D:"bad"},Dr=[{value:"4",label:"4 semaines"},{value:"12",label:"12 semaines"},{value:"26",label:"26 semaines"}],Fn=({level:e})=>{let n=Ia[e]||[e,""];return t`<${x} tone=${n[1]}>${n[0]}</${x}>`},On=({status:e})=>{let n=Bn[e]||[e,""];return t`<${x} tone=${n[1]}>${n[0]}</${x}>`};function bi({score:e}){if(e==null)return t`<span class="faint">—</span>`;let n=e>=75?"bad":e>=50?"warn":e>=25?"gold":"ok";return t`<${x} tone=${n}><span class="num">${e}</span></${x}>`}var Vn=({grade:e,label:n})=>t`<${x} tone=${zr[e]||""}>${e}${n?` · ${n}`:""}</${x}>`,Ae=e=>e?`${e.slice(8,10)}/${e.slice(5,7)}`:"—";var gi=e=>e==null?"—":`${e>0?"+":""}${Ee(e*100,1)} %`;async function Un({filename:e,csv:n}){try{let a=new Blob([n],{type:"text/csv;charset=utf-8"}),s=document.createElement("a");s.href=URL.createObjectURL(a),s.download=e,document.body.appendChild(s),s.click(),s.remove(),setTimeout(()=>URL.revokeObjectURL(s.href),2e3),typeof window.invokeNative=="function"&&navigator.clipboard&&(await navigator.clipboard.writeText(n),ye("CSV copié dans le presse-papiers.","ok"))}catch{try{await navigator.clipboard.writeText(n),ye("CSV copié dans le presse-papiers.","ok")}catch{ye("Export impossible sur cet appareil.","bad")}}}var tn=({value:e,onChange:n})=>t`<${R} value=${String(e)} options=${Dr} onChange=${a=>n(Number(a.currentTarget.value))} style="width:auto" />`;var $t={target:["Cible","var(--gold)"],boss:["Dirigeant","var(--c2)"],employee:["Employé","var(--c1)"],person:["Particulier","var(--c3)"],company:["Société","var(--c4)"],association:["Association","var(--c5)"],external:["Tiers","var(--slate-400)"]};function Ir(e,n,a,s){let i=new Map,o=e.length;e.forEach((d,$)=>{let l=$/Math.max(1,o)*Math.PI*2,r=d.type==="target"?0:Math.min(a,s)*.35;i.set(d.id,{x:a/2+r*Math.cos(l),y:s/2+r*Math.sin(l),vx:0,vy:0,fixed:d.type==="target"})});let c=Math.sqrt(a*s/Math.max(1,o))*.6;for(let d=0;d<220;d++){let $=18*(1-d/220)+.5;for(let l of e){let r=i.get(l.id);r.vx=0,r.vy=0;for(let m of e){if(l===m)continue;let u=i.get(m.id),v=r.x-u.x,f=r.y-u.y,y=Math.max(1,Math.hypot(v,f)),w=c*c/y;r.vx+=v/y*w,r.vy+=f/y*w}}for(let l of n){let r=i.get(l.from),m=i.get(l.to);if(!r||!m)continue;let u=r.x-m.x,v=r.y-m.y,f=Math.max(1,Math.hypot(u,v)),y=f*f/c;r.vx-=u/f*y,r.vy-=v/f*y,m.vx+=u/f*y,m.vy+=v/f*y}for(let l of e){let r=i.get(l.id);if(r.fixed)continue;r.vx+=(a/2-r.x)*.02,r.vy+=(s/2-r.y)*.02;let m=Math.hypot(r.vx,r.vy)||1;r.x+=r.vx/m*Math.min(m,$),r.y+=r.vy/m*Math.min(m,$),r.x=Math.max(40,Math.min(a-40,r.x)),r.y=Math.max(24,Math.min(s-24,r.y))}}return i}function fi({graph:e,height:n=460}){let s=n,[i,o]=h(null),c=e?e.nodes:[],d=e?e.edges:[],$=yt(()=>Ir(c,d,900,s),[e]);if(!c.length)return t`<div class="empty">Aucune relation à afficher.</div>`;let l=Math.max(1,...d.map(v=>v.amount||0)),r=v=>v.kind==="role"?1:1.5+5*Math.sqrt((v.amount||0)/l),m=v=>i&&(i===v||d.some(f=>f.from===i&&f.to===v||f.to===i&&f.from===v)),u=[...new Set(c.map(v=>v.type))];return t`<div>
    <svg viewBox=${`0 0 900 ${s}`} width="100%" style="display:block;background:var(--bg-2);border-radius:var(--radius)">
      <defs><marker id="orion-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="var(--slate-400)" /></marker></defs>
      ${d.map(v=>{let f=$.get(v.from),y=$.get(v.to);if(!f||!y)return null;let w=i&&!(v.from===i||v.to===i),A=y.x-f.x,z=y.y-f.y,q=Math.max(1,Math.hypot(A,z)),S=y.x-A/q*16,B=y.y-z/q*16;return t`<g opacity=${w?.15:.9}>
          <line x1=${f.x} y1=${f.y} x2=${S} y2=${B} stroke=${v.kind==="donation"?"var(--c5)":v.kind==="role"?"var(--line-strong)":"var(--slate-400)"}
            stroke-width=${r(v)} stroke-dasharray=${v.kind==="role"?"4 4":""} marker-end=${v.kind==="role"?"":"url(#orion-arrow)"}>
            <title>${v.kind==="role"?v.label:`${k(v.amount)}${v.count?` · ${v.count} mouvement(s)`:""}${v.label?` · ${v.label}`:""}`}</title></line>
          ${v.kind!=="role"&&(!i||!w)&&v.amount?t`<text x=${(f.x+y.x)/2} y=${(f.y+y.y)/2-4} text-anchor="middle" font-size="10.5" fill="var(--muted)">${k(v.amount)}</text>`:null}
        </g>`})}
      ${c.map(v=>{let f=$.get(v.id),[,y]=$t[v.type]||$t.external,w=v.type==="target"?14:9,A=i&&!m(v.id);return t`<g opacity=${A?.25:1} onMouseEnter=${()=>o(v.id)} onMouseLeave=${()=>o(null)} style="cursor:default">
          <circle cx=${f.x} cy=${f.y} r=${w+6} fill="transparent" />
          <circle cx=${f.x} cy=${f.y} r=${w} fill=${y} stroke="var(--bg-2)" stroke-width="2" />
          <text x=${f.x} y=${f.y+w+13} text-anchor="middle" font-size="11" fill="var(--text)">${String(v.label).slice(0,26)}</text>
          <title>${($t[v.type]||$t.external)[0]} — ${v.label}${v.volume?` · volume ${k(v.volume)}`:""}</title>
        </g>`})}
    </svg>
    <div class="row wrap" style="gap:14px;font-size:12px;margin-top:6px">
      ${u.map(v=>t`<span class="row" style="gap:6px"><i style=${`width:10px;height:10px;border-radius:50%;display:inline-block;background:${($t[v]||$t.external)[1]}`}></i>${($t[v]||$t.external)[0]}</span>`)}
      <span class="faint">Flèche = sens des fonds · épaisseur = montant · pointillés = lien de structure</span>
    </div>
  </div>`}function Rr({onCompany:e}){let[n,a]=h(""),[s,i]=h(4),o=T("analyzer.overview",n?{week:n}:{},[n]),[c,d]=j(),$=async()=>{await c(()=>C("analyzer.run",{weeks:s}),"Analyse terminée.")&&o.reload()};return t`<${_} state=${o}>${l=>{let r=l.counts.filter(u=>u.status==="new").reduce((u,v)=>u+v.n,0),m=l.counts.filter(u=>u.status==="new"&&u.level==="critical").reduce((u,v)=>u+v.n,0);return t`<div class="col" style="gap:12px">
      <div class="row wrap between">
        <div class="row wrap">
          <${g} label="Semaine déclarée"><${R} value=${l.week} options=${(l.weeks.length?l.weeks:[l.week]).map(u=>({value:u,label:`Semaine du ${H(u)}`}))} onChange=${u=>a(u.currentTarget.value)} /></${g}>
        </div>
        <div class="row wrap">
          <${tn} value=${s} onChange=${i} />
          <${p} icon="refresh" busy=${d} onClick=${$}>Relancer l'analyse</${p}>
        </div>
      </div>
      <div class="grid c4">
        <${L} label="Déclarations à vérifier" value=${l.toReview} tone=${l.toReview?"warn":""} hint=${`score ≥ ${l.review}`} />
        <${L} label="Score moyen" value=${l.average??"—"} hint=${`${l.queue.length} entreprises analysées`} />
        <${L} label="Anomalies nouvelles (4 sem.)" value=${r} />
        <${L} label="dont critiques" value=${m} tone=${m?"bad":""} hint=${l.lastRun?`Dernière analyse ${N(l.lastRun.at)}`:""} />
      </div>
      <${b} title=${`Classement de la semaine du ${H(l.week)}`} flush>
        <${P} rows=${l.queue} rowKey="job" maxHeight=${430} onRow=${u=>e(u.job)} empty="Aucune déclaration analysée pour cette semaine." columns=${[{key:"score",label:"Score",render:u=>t`<${bi} score=${u.score} />`,width:"64px"},{key:"label",label:"Entreprise",render:u=>t`<div><b>${u.label}</b>${u.toReview?t` <${x} tone="warn">À vérifier</${x}>`:null}</div><div class="faint" style="font-size:11.5px">${[u.sector,u.statut].filter(Boolean).join(" · ")||u.job}</div>`},{key:"previous",label:"Évol.",num:!0,render:u=>u.previous===null?"—":t`<span class=${u.score>u.previous?"bad":u.score<u.previous?"ok":"faint"}>${u.score-u.previous>0?"+":""}${u.score-u.previous}</span>`},{key:"revenue",label:"CA",num:!0,render:u=>u.missing?t`<${x} tone="bad">Manquante</${x}>`:k(u.revenue)},{key:"before",label:"Bénéfice",num:!0,render:u=>k(u.before)},{key:"anomalies",label:"Anom.",num:!0},{key:"factors",label:"Facteurs principaux",render:u=>t`<div style="font-size:12px">${u.factors.slice(0,2).map(v=>t`<div><span class="num faint">+${v.points}</span> ${v.label}</div>`)}</div>`}]} />
      </${b}>
    </div>`}}</${_}>`}function Er({a:e,onClose:n,onDone:a}){let[s,i]=h(e.status==="new"?"reviewed":e.status),[o,c]=h(e.comment||""),[d,$]=j(),l=async()=>{await d(()=>C("analyzer.anomalies.review",{id:e.id,status:s,comment:o}),"Anomalie mise à jour.")&&a()};return t`<${I} title=${e.title} onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}><${p} kind="primary" busy=${$} onClick=${l}>Enregistrer</${p}>`}>
    <${ae} items=${[["Entreprise",e.job_label||e.job],["Semaine",`du ${H(e.week)}`],["Règle",Ra[e.rule]||e.rule],["Niveau",t`<${Fn} level=${e.level} />`],["Détail",e.details],["Statut actuel",t`<${On} status=${e.status} />`],e.agent_name?["Examinée par",`${e.agent_name} · ${N(e.reviewed_at)}`]:null]} />
    <div style="height:10px"></div>
    <${g} label="Nouveau statut"><${R} value=${s} options=${Object.entries(Bn).map(([r,[m]])=>({value:r,label:m}))} onChange=${r=>i(r.currentTarget.value)} /></${g}>
    <${g} label="Commentaire de l'agent" hint="Obligatoire pour écarter ou transmettre."><${K} rows="3" value=${o} onInput=${r=>c(r.currentTarget.value)} /></${g}>
  </${I}>`}function jr({job:e,onCompany:n}){let[a,s]=h({status:"new",level:"",rule:"",q:""}),i={...a,job:e||void 0};for(let l of Object.keys(i))i[l]||delete i[l];let o=T("analyzer.anomalies.list",i,[]),[c,d]=h(null),$=l=>r=>s({...a,[l]:r.currentTarget.value});return t`<div class="col" style="gap:10px">
    <div class="row wrap">
      <${R} value=${a.status} placeholder="Tous statuts" options=${Object.entries(Bn).map(([l,[r]])=>({value:l,label:r}))} onChange=${$("status")} style="width:auto" />
      <${R} value=${a.level} placeholder="Tous niveaux" options=${Object.entries(Ia).map(([l,[r]])=>({value:l,label:r}))} onChange=${$("level")} style="width:auto" />
      <${R} value=${a.rule} placeholder="Toutes règles" options=${Object.entries(Ra).map(([l,r])=>({value:l,label:r}))} onChange=${$("rule")} style="width:auto" />
      <${se} value=${a.q} onInput=${l=>s({...a,q:l})} placeholder="Entreprise, intitulé…" />
    </div>
    <${b} flush><${_} state=${o}>${l=>t`<${P} rows=${l} maxHeight=${470} onRow=${d} empty="Aucune anomalie pour ces filtres." columns=${[{key:"week",label:"Semaine",render:r=>Ae(r.week),width:"64px"},{key:"job_label",label:"Entreprise",render:r=>t`<a href="#" onClick=${m=>{m.preventDefault(),m.stopPropagation(),n(r.job)}}>${r.job_label||r.job}</a>`},{key:"level",label:"Niveau",render:r=>t`<${Fn} level=${r.level} />`},{key:"title",label:"Anomalie",render:r=>t`<div>${r.title}</div><div class="faint" style="font-size:11.5px">${r.details}</div>`},{key:"status",label:"Statut",render:r=>t`<${On} status=${r.status} />`}]} />`}</${_}></${b}>
    ${c?t`<${Er} a=${c} onClose=${()=>d(null)} onDone=${()=>{d(null),o.reload()}} />`:null}
  </div>`}function Lr({job:e,setJob:n}){let[a,s]=h(12),i=T("analyzer.companies",{},[]),o=T(e?"analyzer.company":null,{job:e,weeks:a},[e,a]),c=(i.data||[]).map(d=>({value:d.job,label:`${d.label}${d.score!==null?` (score ${d.score})`:""}`}));return t`<div class="col" style="gap:12px">
    <div class="row wrap">
      <${R} value=${e||""} placeholder="Choisir une entreprise…" options=${c} onChange=${d=>n(d.currentTarget.value)} style="min-width:260px;width:auto" />
      <${tn} value=${a} onChange=${s} />
    </div>
    ${e?t`<${_} state=${o}>${d=>{let $=d.weeks.map(m=>Ae(m.week)),l=m=>d.weeks.map(u=>u[m]===null||u[m]===void 0?NaN:u[m]),r=m=>`${Ee(m*100,1)} %`;return t`<div class="col" style="gap:12px">
        <div class="grid c3">
          <${b} title="Score de risque">
            ${d.latest?t`<div class="row" style="gap:16px"><${Wt} value=${d.latest.score} invert label=${`semaine du ${Ae(d.latest.week)}`} />
              <div class="col" style="gap:4px;font-size:12.5px">${d.latest.factors.length?d.latest.factors.map(m=>t`<div><span class="num gold">+${m.points}</span> ${m.label}</div>`):t`<span class="faint">Aucun facteur de risque.</span>`}</div></div>`:t`<${F} text="Pas encore analysée." />`}
          </${b}>
          <${b} title="Entreprise"><${ae} items=${[["Nom",d.label],["Secteur",d.sector||"—"],["Statut",d.statut||"—"],["Anomalies (période)",d.anomalies.length]]} /></${b}>
          <${b} title="Évolution du score"><${fe} labels=${d.scores.map(m=>Ae(m.week))} series=${[{label:"Score",values:d.scores.map(m=>m.score)}]} height=${140} format=${m=>Ee(m)} /></${b}>
        </div>
        <${b} title="Montants déclarés">
          <${fe} labels=${$} format=${k} series=${[{label:"Chiffre d'affaires",values:l("revenue")},{label:"Charges",values:l("charges")},{label:"Bénéfice avant don",values:l("before")}]} />
        </${b}>
        <div class="grid c2">
          <${b} title="Marge vs médiane du secteur">
            <${fe} labels=${$} format=${r} zero=${!1} series=${[{label:"Marge",values:l("margin")},{label:"Médiane du secteur",values:l("sectorMargin"),dashed:!0}]} height=${190} />
          </${b}>
          <${b} title="Ratios">
            <${fe} labels=${$} format=${r} series=${[{label:"Charges / CA",values:l("chargesRatio")},{label:"Non déductibles / charges",values:l("nondeductibleRatio")}]} height=${190} />
          </${b}>
        </div>
        <${b} title="Anomalies de la période" flush>
          <${P} rows=${d.anomalies} maxHeight=${260} empty="Aucune anomalie." columns=${[{key:"week",label:"Semaine",render:m=>Ae(m.week),width:"64px"},{key:"level",label:"Niveau",render:m=>t`<${Fn} level=${m.level} />`},{key:"title",label:"Anomalie",render:m=>t`<div>${m.title}</div><div class="faint" style="font-size:11.5px">${m.details}</div>`},{key:"status",label:"Statut",render:m=>t`<${On} status=${m.status} />`}]} />
        </${b}>
      </div>`}}</${_}>`:t`<${F} text="Sélectionnez une entreprise pour afficher ses courbes et son score." icon="chart" />`}
  </div>`}function Ea({investigationId:e,onClose:n}){let a=T("analyzer.grants.investigations",{},[]),[s,i]=h({investigationId:e||"",targetType:"business",targetId:"",hours:"72",reason:""}),[o,c]=h(""),d=T("analyzer.grants.targets",{type:s.targetType,q:o},[s.targetType,o]),[$,l]=j(),r=u=>v=>i({...s,[u]:v.currentTarget.value}),m=async()=>{await $(()=>C("analyzer.grants.request",{...s,hours:Number(s.hours)}),"Demande transmise aux juges.")&&n()};return t`<${I} title="Demander une autorisation d'accès bancaire" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}><${p} kind="primary" busy=${l} disabled=${!s.investigationId||!s.targetId||!s.reason.trim()} onClick=${m}>Envoyer au juge</${p}>`}>
    <${g} label="Dossier d'enquête"><${R} value=${s.investigationId} placeholder="Choisir…" options=${(a.data||[]).map(u=>({value:u.id,label:`${u.number} — ${u.title}`}))} onChange=${r("investigationId")} /></${g}>
    <div class="grid c2">
      <${g} label="Type de cible"><${R} value=${s.targetType} options=${[{value:"business",label:"Entreprise"},{value:"person",label:"Personne"}]} onChange=${u=>i({...s,targetType:u.currentTarget.value,targetId:""})} /></${g}>
      <${g} label="Durée demandée (heures)"><${M} type="number" min="1" value=${s.hours} onInput=${r("hours")} /></${g}>
    </div>
    <${g} label="Cible">
      <${se} value=${o} onInput=${c} placeholder=${s.targetType==="person"?"Nom (2 lettres min.)…":"Entreprise…"} />
      <${R} value=${s.targetId} placeholder="Choisir…" options=${(d.data||[]).map(u=>({value:u.id,label:u.label}))} onChange=${r("targetId")} />
    </${g}>
    <${g} label="Motif (soupçons, éléments du dossier)"><${K} rows="3" value=${s.reason} onInput=${r("reason")} /></${g}>
  </${I}>`}function yi({sel:e,setSel:n}){let a=T("analyzer.grants.investigations",{},[]),s=T(e.investigationId?"analyzer.bank.targets":null,{investigationId:e.investigationId},[e.investigationId]),[i,o]=h(!1),c=s.data&&s.data.grants||[];return t`<div class="row wrap" style="align-items:flex-end">
    <${g} label="Dossier d'enquête"><${R} value=${e.investigationId||""} placeholder="Choisir…" style="min-width:240px" options=${(a.data||[]).map(d=>({value:d.id,label:`${d.number} — ${d.title}`}))}
      onChange=${d=>n({investigationId:d.currentTarget.value,targetType:"",targetId:"",days:e.days})} /></${g}>
    <${g} label="Cible autorisée"><${R} value=${e.targetType&&e.targetId?`${e.targetType}|${e.targetId}`:""} style="min-width:220px"
      placeholder=${e.investigationId?c.length?"Choisir…":"Aucune autorisation active":"—"}
      options=${c.map(d=>({value:`${d.target_type}|${d.target_id}`,label:`${d.target_label} · ${d.number} (jusqu'au ${N(d.expires_at)})`}))}
      onChange=${d=>{let[$,...l]=d.currentTarget.value.split("|");n({...e,targetType:$,targetId:l.join("|")})}} /></${g}>
    <${g} label="Période"><${R} value=${String(e.days)} style="width:auto" options=${[7,14,30,60,90].map(d=>({value:String(d),label:`${d} jours`}))} onChange=${d=>n({...e,days:Number(d.currentTarget.value)})} /></${g}>
    <${p} icon="gavel" onClick=${()=>o(!0)}>Demander une autorisation</${p}>
    ${i?t`<${Ea} investigationId=${e.investigationId} onClose=${()=>o(!1)} />`:null}
  </div>`}var Gn=e=>e.investigationId&&e.targetType&&e.targetId,nn=e=>({investigationId:e.investigationId,targetType:e.targetType,targetId:e.targetId,days:e.days});function Hn({title:e,items:n,render:a,empty:s}){return t`<${b} title=${t`${e} ${n.length?t`<${x} tone="bad">${n.length}</${x}>`:t`<${x} tone="ok">0</${x}>`}`}>
    ${n.length?t`<div class="col" style="gap:6px;font-size:12.5px;max-height:180px;overflow:auto">${n.map(a)}</div>`:t`<span class="faint">${s}</span>`}
  </${b}>`}function Nr({sel:e,setSel:n}){let a=oe(),[s,i]=h({q:"",minAmount:""}),[o,c]=h({q:"",minAmount:""}),d=T(Gn(e)?"analyzer.bank.view":null,{...nn(e),...o},[e.investigationId,e.targetId,e.days,o.q,o.minAmount]),[$,l]=j(),r=async()=>await $(()=>C("analyzer.snapshots.attach",{...nn(e)}),"Instantané figé joint au dossier d'enquête."),m=async()=>{let v=await $(()=>C("analyzer.bank.report",nn(e)));v&&a.openApp("mcca.reports",{template:"audit",prefill:{title:v.title,html:v.html,refType:v.refType,refId:v.refId}})},u=async v=>{let f=await $(()=>C("analyzer.bank.csv",{...nn(e),kind:v}));f&&Un(f)};return t`<div class="col" style="gap:12px">
    <${yi} sel=${e} setSel=${n} />
    <div class="alert info">Accès verrouillé : poste Orion OS ou site M.C.C.A, autorisation active d'un juge pour la cible ET le dossier d'enquête. Chaque ouverture, recherche et export est journalisé.</div>
    ${Gn(e)?t`<${_} state=${d}>${v=>{let f=v.detections;return t`<div class="col" style="gap:12px">
          <div class="row wrap between">
            <div class="faint" style="font-size:12.5px">Autorisation ${v.grant.number} — ${v.grant.judge_name}, valable jusqu'au ${N(v.grant.expires_at)}</div>
            <div class="row wrap">
              <${p} icon="pin" busy=${l} onClick=${r}>Joindre au dossier d'enquête</${p}>
              <${p} icon="doc" busy=${l} kind="primary" onClick=${m}>Générer un rapport d'audit</${p}>
              <${p} icon="download" busy=${l} onClick=${()=>u("tx")}>CSV mouvements</${p}>
              <${p} icon="download" busy=${l} onClick=${()=>u("weekly")}>CSV réel / déclaré</${p}>
            </div>
          </div>
          <div class="grid c4">
            <${L} label="Entrées" value=${k(v.totals.in)} hint=${`${v.totals.count} mouvements`} />
            <${L} label="Sorties" value=${k(v.totals.out)} />
            <${L} label="Signaux détectés" value=${v.flags} tone=${v.flags?"bad":"ok"} />
            <${L} label="Écart réel − déclaré" value=${v.gap?k(v.gap.real-v.gap.declared):"—"} tone=${v.gap&&v.gap.real>v.gap.declared?"warn":""} hint=${v.gap&&v.gap.declared?`${Ee((v.gap.real-v.gap.declared)/v.gap.declared*100,1)} %`:v.target.type==="person"?"sans objet (personne)":""} />
          </div>
          ${v.target.type==="business"?t`<${b} title="Déclaré vs réel (entrées bancaires) par semaine">
            <${fe} labels=${v.weekly.map(y=>Ae(y.week))} format=${k} series=${[{label:"Entrées réelles",values:v.weekly.map(y=>y.real)},{label:"CA déclaré",values:v.weekly.map(y=>y.declared===null?NaN:y.declared),dashed:!0}]} height=${200} />
            <${P} rows=${v.weekly} rowKey="week" columns=${[{key:"week",label:"Semaine",render:y=>`du ${H(y.week)}`},{key:"real",label:"Réel",num:!0,render:y=>k(y.real)},{key:"declared",label:"Déclaré",num:!0,render:y=>k(y.declared)},{key:"delta",label:"Δ $",num:!0,render:y=>y.delta===null?"—":t`<span class=${y.delta>0?"bad":""}>${k(y.delta)}</span>`},{key:"deltaPct",label:"Δ %",num:!0,render:y=>y.deltaPct===null?"—":`${Ee(y.deltaPct,1)} %`}]} />
          </${b}>`:t`<${b} title="Flux hebdomadaires"><${fe} labels=${v.weekly.map(y=>Ae(y.week))} format=${k} series=${[{label:"Entrées",values:v.weekly.map(y=>y.real)},{label:"Sorties",values:v.weekly.map(y=>y.outflow)}]} height=${200} /></${b}>`}
          <div class="grid c2">
            <${Hn} title="Fractionnement" items=${f.structuring} empty="Aucun fractionnement détecté."
              render=${y=>t`<div>${y.count} ${y.direction==="in"?"entrées":"sorties"} sous le seuil (${k(y.threshold)}) entre le ${N(y.from)} et le ${N(y.to)} — total <b class="num">${k(y.total)}</b></div>`} />
            <${Hn} title="Allers-retours" items=${f.roundTrips} empty="Aucun aller-retour détecté."
              render=${y=>t`<div>${k(y.amount)} ${y.direction==="out-in"?"envoyés à":"reçus de"} <b>${y.counterparty}</b> le ${N(y.first.at)}, ${k(y.returned)} en retour sous ${Ee(y.hours,1)} h</div>`} />
            <${Hn} title="Espèces vs CA déclaré" items=${f.cash} empty="Aucun pic d'espèces."
              render=${y=>t`<div>Semaine du ${H(y.week)} : dépôts ${k(y.deposits)}, retraits ${k(y.withdrawals)} — CA déclaré ${k(y.declared)}</div>`} />
            <${Hn} title="Opérations nocturnes répétées" items=${f.night} empty="Aucune série nocturne."
              render=${y=>t`<div>Semaine du ${H(y.week)} : ${y.count} opérations nocturnes, ${k(y.total)}</div>`} />
          </div>
          <${b} title="Mouvements" flush actions=${t`
            <${M} placeholder="Libellé, contrepartie…" value=${s.q} onInput=${y=>i({...s,q:y.currentTarget.value})} style="width:180px" />
            <${M} type="number" placeholder="Montant min." value=${s.minAmount} onInput=${y=>i({...s,minAmount:y.currentTarget.value})} style="width:120px" />
            <${p} size="sm" icon="search" onClick=${()=>c(s)}>Rechercher</${p}>`}>
            <${P} rows=${v.tx} rowKey="at" maxHeight=${380} empty="Aucun mouvement." columns=${[{key:"at",label:"Date",render:y=>N(y.at),width:"130px"},{key:"amount",label:"Montant",num:!0,render:y=>t`<span class=${y.amount<0?"bad":"ok"}>${k(y.amount)}</span>`},{key:"kind",label:"Type"},{key:"label",label:"Libellé"},{key:"counterparty",label:"Contrepartie"}]} />
            ${v.truncated?t`<div class="faint" style="padding:8px 14px">Affichage limité aux 2 000 derniers mouvements (export CSV complet).</div>`:null}
          </${b}>
        </div>`}}</${_}>`:t`<${F} text="Choisissez un dossier d'enquête et une cible autorisée par un juge. Sans autorisation, les transactions restent masquées." icon="lock" />`}
  </div>`}function Pr({sel:e,setSel:n}){let a=T(Gn(e)?"analyzer.bank.graph":null,nn(e),[e.investigationId,e.targetId,e.days]);return t`<div class="col" style="gap:12px">
    <${yi} sel=${e} setSel=${n} />
    ${Gn(e)?t`<${_} state=${a}>${s=>t`<${b} title=${`Liens financiers — ${s.target.label}`}>
          <${fi} graph=${s} />
          <div style="height:10px"></div>
          <${P} rows=${s.edges.filter(i=>i.kind!=="role").sort((i,o)=>o.amount-i.amount)} rowKey="from" maxHeight=${220} columns=${[{key:"from",label:"De",render:i=>(s.nodes.find(o=>o.id===i.from)||{}).label||i.from},{key:"to",label:"Vers",render:i=>(s.nodes.find(o=>o.id===i.to)||{}).label||i.to},{key:"amount",label:"Montant",num:!0,render:i=>k(i.amount)},{key:"count",label:"Mouvements",num:!0,render:i=>i.kind==="donation"?"dons déclarés":i.count}]} />
        </${b}>`}</${_}>`:t`<${F} text="Le graphe des liens nécessite une autorisation active d'un juge pour la cible." icon="lock" />`}
  </div>`}function hi({params:e={}}){let n=oe(),a=le(n.role,"mcca.bank"),[s,i]=h(e.tab&&(e.tab!=="bank"&&e.tab!=="graph"||a)?e.tab:"queue"),[o,c]=h(e.job||""),[d,$]=h({investigationId:e.investigationId||"",targetType:e.targetType||"",targetId:e.targetId||"",days:30}),l=m=>{c(m),i("company")},r=[{id:"queue",label:"Déclarations à vérifier"},{id:"anomalies",label:"Anomalies"},{id:"company",label:"Entreprise"},a&&{id:"bank",label:"Mouvements sous mandat"},a&&{id:"graph",label:"Graphe des liens"}].filter(Boolean);return t`<${D} title="Financial Analyzer" sub="Analyse des déclarations de toutes les entreprises et des mouvements bancaires sous autorisation judiciaire — usage interne M.C.C.A.">
    <${te} tabs=${r} value=${s} onChange=${i} />
    <div style="height:12px"></div>
    ${s==="queue"?t`<${Rr} onCompany=${l} />`:null}
    ${s==="anomalies"?t`<${jr} onCompany=${l} />`:null}
    ${s==="company"?t`<${Lr} job=${o} setJob=${c} />`:null}
    ${s==="bank"?t`<${Nr} sel=${d} setSel=${$} />`:null}
    ${s==="graph"?t`<${Pr} sel=${d} setSel=${$} />`:null}
  </${D}>`}var xi=e=>`${Ee(e*100,1)} %`,Kn=e=>e??NaN;function qr({n:e,onCompany:n}){let a=T("analyzer.stats.global",{weeks:e},[e]);return t`<${_} state=${a}>${s=>t`<div class="col" style="gap:12px">
    <div class="grid c4">
      <${L} label="Recettes fiscales encaissées" value=${k(s.totals.collected)} hint=${`${e} semaines`} />
      <${L} label="CA total déclaré" value=${k(s.totals.revenue)} hint=${`${s.totals.companies} entreprises`} />
      <${L} label="Bénéfice total" value=${k(s.totals.before)} hint=${`marge ${ke(s.totals.margin)}`} />
      <${L} label="Déclarations à l'heure" value=${ke(s.totals.onTimeRate)} hint=${`${s.totals.declarations} déclarations`} />
      <${L} label="Impayés (échus)" value=${k(s.unpaid.total)} tone=${s.unpaid.total?"bad":""} />
      <${L} label="Subventions versées" value=${k(s.subsidies.paid)} hint=${`${s.subsidies.active} actives · ${k(s.subsidies.weekly)} / sem.`} />
      <${L} label="Trésorerie de l'État" value=${k(s.treasury.balance)} hint=${s.treasury.job} />
      <${L} label="Conformité moyenne" value=${s.complianceAverage??"—"} hint=${s.grades.map(i=>`${i.grade} : ${i.count}`).join(" · ")} />
    </div>
    <div class="grid c2">
      <${b} title="Recettes fiscales par semaine (encaissées)"><${fe} labels=${s.weeks.map(i=>Ae(i.week))} format=${k} series=${[{label:"Impôts encaissés",values:s.weeks.map(i=>i.collected)}]} height=${200} /></${b}>
      <${b} title="CA et bénéfice déclarés"><${fe} labels=${s.weeks.map(i=>Ae(i.week))} format=${k} series=${[{label:"CA",values:s.weeks.map(i=>i.revenue)},{label:"Bénéfice",values:s.weeks.map(i=>i.before)}]} height=${200} /></${b}>
      <${b} title="Taux de déclaration à l'heure"><${fe} labels=${s.weeks.map(i=>Ae(i.week))} format=${xi} series=${[{label:"À l'heure",values:s.weeks.map(i=>Kn(i.onTimeRate))}]} height=${180} /></${b}>
      <${b} title="Solde de la trésorerie"><${fe} labels=${s.treasury.history.map(i=>Ae(i.week))} format=${k} zero=${!1} series=${[{label:"Solde",values:s.treasury.history.map(i=>Kn(i.balance))}]} height=${180} /></${b}>
      <${b} title="Répartition du CA par secteur"><${Jt} items=${s.bySector.slice(0,6).map(i=>({label:i.key,value:i.revenue}))} format=${k} /></${b}>
      <${b} title="Répartition du CA par statut"><${Jt} items=${s.byStatut.slice(0,6).map(i=>({label:i.key,value:i.revenue}))} format=${k} /></${b}>
      <${b} title="Subventions versées vs impôts encaissés"><${et} format=${k} items=${[{label:"Impôts encaissés (période)",value:s.subsidies.taxesCollected},{label:"Subventions versées (cumul)",value:s.subsidies.paid}]} /></${b}>
      <${b} title="Principaux impayés"><${et} format=${k} items=${s.unpaid.debtors.map(i=>({label:i.label,value:i.amount,color:"var(--bad)"}))} /></${b}>
    </div>
    <div class="grid c2">
      ${[["Classement CA",s.rankings.revenue,i=>k(i.revenue)],["Classement marge",s.rankings.margin,i=>ke(i.margin)],["Classement impôt",s.rankings.tax,i=>k(i.tax)]].map(([i,o,c])=>t`
        <${b} title=${i} flush><${P} rows=${o} rowKey="job" onRow=${d=>n(d.job)} columns=${[{key:"label",label:"Entreprise"},{key:"v",label:"Valeur",num:!0,render:c}]} /></${b}>`)}
      <${b} title="Conformité — entreprises prioritaires" flush><${P} rows=${s.rankings.compliance} rowKey="job" onRow=${i=>n(i.job)} columns=${[{key:"label",label:"Entreprise"},{key:"score",label:"Indice",num:!0},{key:"grade",label:"Note",render:i=>t`<${Vn} grade=${i.grade} />`}]} /></${b}>
    </div>
    <${b} title="Détail par secteur" flush><${P} rows=${s.bySector} rowKey="key" columns=${[{key:"key",label:"Secteur"},{key:"companies",label:"Entreprises",num:!0},{key:"revenue",label:"CA",num:!0,render:i=>k(i.revenue)},{key:"before",label:"Bénéfice",num:!0,render:i=>k(i.before)},{key:"margin",label:"Marge",num:!0,render:i=>ke(i.margin)},{key:"tax",label:"Impôt",num:!0,render:i=>k(i.tax)}]} /></${b}>
  </div>`}</${_}>`}function Br({job:e,setJob:n,n:a}){let s=T("analyzer.companies",{},[]),i=T(e?"analyzer.stats.company":null,{job:e,weeks:a},[e,a]);return t`<div class="col" style="gap:12px">
    <${R} value=${e||""} placeholder="Choisir une entreprise…" style="min-width:260px;width:auto" options=${(s.data||[]).map(o=>({value:o.job,label:o.label}))} onChange=${o=>n(o.currentTarget.value)} />
    ${e?t`<${_} state=${i}>${o=>t`<${ki} s=${o} full />`}</${_}>`:t`<${F} text="Sélectionnez une entreprise." icon="chart" />`}
  </div>`}function ki({s:e,full:n=!1}){let a=e.weeks.map(c=>Ae(c.week)),s=c=>e.weeks.map(d=>Kn(d[c])),i=e.totals,o=e.evolution||{};return t`<div class="col" style="gap:12px">
    <div class="grid c4">
      <${L} label="Chiffre d'affaires" value=${k(i.revenue)} delta=${o.revenue!==void 0&&o.revenue!==null?{text:`${gi(o.revenue)} sur 1 sem.`,tone:o.revenue>=0?"ok":"bad"}:null} />
      <${L} label="Bénéfice avant don" value=${k(i.before)} hint=${`marge ${ke(i.margin)}`} />
      <${L} label="Impôt" value=${k(i.tax)} hint=${`taux effectif ${ke(i.effectiveRate)}`} />
      <${L} label="Charges / CA" value=${ke(i.chargesRatio)} hint=${`non déductibles ${k(i.nondeductible)}`} />
    </div>
    <${b} title="Évolution hebdomadaire"><${fe} labels=${a} format=${k} series=${[{label:"CA",values:s("revenue")},{label:"Charges",values:s("charges")},{label:"Bénéfice",values:s("before")},{label:"Impôt",values:s("tax")}]} /></${b}>
    <div class="grid c2">
      <${b} title="Ratios"><${fe} labels=${a} format=${xi} zero=${!1} series=${[{label:"Marge",values:s("margin")},{label:"Charges / CA",values:s("chargesRatio")},{label:"Taux effectif",values:s("effectiveRate")}]} height=${190} /></${b}>
      <${b} title="Synthèse"><${ae} items=${[["Dons",k(i.donation)],["Bénéfice imposable",k(i.taxable)],["Majorations",k(i.surcharge)],["CA moyen / sem.",`${k(e.averages.revenue)} (σ ${k(e.averages.revenueSd)})`],["Bénéfice moyen / sem.",`${k(e.averages.before)} (σ ${k(e.averages.beforeSd)})`],["Employés",e.employees??"—"],["CA / employé / sem.",k(e.revenuePerEmployee)],["Solde du compte société",k(e.balance)],["Déclarations à l'heure",ke(e.punctuality.declaredOnTime)],["Paiements à l'heure",ke(e.punctuality.paidOnTime)],["Semaines majorées",e.punctuality.surcharges],["Déclarations",`${e.punctuality.declared} / ${e.punctuality.expected}`]]} /></${b}>
    </div>
    ${n&&e.sectorCompare?t`<${b} title=${`Comparaison au secteur « ${e.sectorCompare.sector} » (${e.sectorCompare.companies} entreprises)`}>
      <${ae} items=${[["Rang CA dans le secteur",`${e.sectorCompare.rankRevenue} / ${e.sectorCompare.companies}`],["Rang marge dans le secteur",e.sectorCompare.rankMargin?`${e.sectorCompare.rankMargin} / ${e.sectorCompare.companies}`:"—"],["Rang CA global",`${e.rankRevenueGlobal} / ${e.companiesGlobal}`],["Marge : médiane (Q1 – Q3)",`${ke(e.sectorCompare.marginMedian)} (${ke(e.sectorCompare.marginQ1)} – ${ke(e.sectorCompare.marginQ3)})`],["CA : médiane (Q1 – Q3)",`${k(e.sectorCompare.revenueMedian)} (${k(e.sectorCompare.revenueQ1)} – ${k(e.sectorCompare.revenueQ3)})`]]} />
    </${b}>`:null}
    ${e.compliance?t`<${Fr} c=${e.compliance} />`:null}
    <${b} title="Détail par semaine" flush><${P} rows=${e.weeks} rowKey="week" maxHeight=${320} columns=${[{key:"week",label:"Semaine",render:c=>`du ${H(c.week)}`},{key:"revenue",label:"CA",num:!0,render:c=>c.declared?c.missing?t`<${x} tone="bad">Non déclarée</${x}>`:k(c.revenue):"—"},{key:"charges",label:"Charges",num:!0,render:c=>k(c.charges)},{key:"before",label:"Bénéfice",num:!0,render:c=>k(c.before)},{key:"margin",label:"Marge",num:!0,render:c=>ke(c.margin)},{key:"tax",label:"Impôt",num:!0,render:c=>k(c.tax)},{key:"p",label:"Ponctualité",render:c=>c.declared?t`<span class="row" style="gap:4px"><${x} tone=${c.declaredOnTime?"ok":"warn"}>${c.declaredOnTime?"Déclarée à temps":"En retard"}</${x}>${c.status==="paid"?t`<${x} tone=${c.paidOnTime?"ok":"warn"}>${c.paidOnTime?"Payée":"Payée en retard"}</${x}>`:t`<${x}>Non payée</${x}>`}</span>`:"—"}]} /></${b}>
  </div>`}function Fr({c:e}){return t`<${b} title="Indice de conformité">
    <div class="row wrap" style="gap:18px;align-items:flex-start">
      <div class="col" style="align-items:center;gap:4px"><${Wt} value=${e.score} /><${Vn} grade=${e.grade} label=${e.label} /></div>
      <div class="col grow" style="gap:4px;font-size:12.5px;min-width:220px">
        ${e.why&&e.why.length?e.why.map(n=>t`<div><span class="num bad">${n.pts}</span> ${n.text}</div>`):t`<span class="ok">Aucun manquement relevé.</span>`}
      </div>
    </div>
  </${b}>`}function Or({onCompany:e}){let n=T("analyzer.compliance.list",{},[]);return t`<${b} flush><${_} state=${n}>${a=>t`<${P} rows=${a} rowKey="job" maxHeight=${520} onRow=${s=>e(s.job)} columns=${[{key:"label",label:"Entreprise"},{key:"score",label:"Indice",num:!0},{key:"grade",label:"Note",render:s=>t`<${Vn} grade=${s.grade} label=${s.gradeLabel} />`},{key:"issues",label:"Manquements",num:!0},{key:"openNotices",label:"Mises en demeure",num:!0},{key:"unpaidFines",label:"Amendes impayées",num:!0,render:s=>k(s.unpaidFines)},{key:"book",label:"Comptabilité",render:s=>s.book?t`<${x} tone="ok">Transmise</${x}>`:t`<${x} tone="warn">Absente</${x}>`}]} />`}</${_}></${b}>`}function wi({params:e={}}){let[n,a]=h(e.job?"company":"global"),[s,i]=h(e.job||""),[o,c]=h(12),[d,$]=j(),l=m=>{i(m),a("company")};return t`<${D} title="Statistiques" sub="Chiffres déclarés, fiscalité, ponctualité et conformité des entreprises."
    actions=${t`<${tn} value=${o} onChange=${c} /><${p} icon="download" busy=${$} onClick=${async()=>{let m=await d(()=>C("analyzer.stats.csv",n==="company"&&s?{scope:"company",job:s,weeks:o}:{scope:"global",weeks:o}));m&&Un(m)}}>Export CSV</${p}>`}>
    <${te} tabs=${[{id:"global",label:"Vue globale"},{id:"company",label:"Par entreprise"},{id:"compliance",label:"Conformité"}]} value=${n} onChange=${a} />
    <div style="height:12px"></div>
    ${n==="global"?t`<${qr} n=${o} onCompany=${l} />`:null}
    ${n==="company"?t`<${Br} job=${s} setJob=${i} n=${o} />`:null}
    ${n==="compliance"?t`<${Or} onCompany=${l} />`:null}
  </${D}>`}function _i(){let e=T("analyzer.business.dashboard",{},[]);return t`<${_} state=${e}>${n=>t`<${D} title=${`Tableau de bord — ${n.label}`} sub="Vos chiffres déclarés sur les 12 dernières semaines et votre indice de conformité.">
    <${ki} s=${n} />
  </${D}>`}</${_}>`}function Ci({open:e}){let n=T("analyzer.gov.dashboard",{},[]);return t`<${_} state=${n}>${a=>t`<${D} title="Tableau de bord du Gouvernement" sub="Finances publiques et santé des entreprises (12 semaines).">
    <div class="col" style="gap:12px">
      <div class="grid c4">
        <${L} label="Trésorerie de l'État" value=${k(a.treasury.balance)} />
        <${L} label="Recettes fiscales" value=${k(a.totals.collected)} hint="encaissées sur la période" />
        <${L} label="Impayés" value=${k(a.unpaid.total)} tone=${a.unpaid.total?"bad":""} />
        <${L} label="Subventions versées" value=${k(a.subsidies.paid)} hint=${`${k(a.subsidies.weekly)} / semaine en cours`} />
        <${L} label="CA des entreprises" value=${k(a.totals.revenue)} hint=${`${a.totals.companies} entreprises`} />
        <${L} label="Déclarations à l'heure" value=${ke(a.totals.onTimeRate)} />
        <${L} label="Conformité moyenne" value=${a.complianceAverage??"—"} hint=${a.grades.map(s=>`${s.grade} : ${s.count}`).join(" · ")} />
        <${L} label="Marge moyenne" value=${ke(a.totals.margin)} />
      </div>
      <${b} title="Recettes fiscales encaissées par semaine"><${fe} labels=${a.weeks.map(s=>Ae(s.week))} format=${k} series=${[{label:"Impôts encaissés",values:a.weeks.map(s=>s.collected)}]} height=${190} /></${b}>
      ${a.summary?t`<div class="faint">Version résumée : détail complet sur le poste Orion OS ou le site.</div>`:t`<div class="grid c2">
        <${b} title="Solde de la trésorerie"><${fe} labels=${a.treasury.history.map(s=>Ae(s.week))} format=${k} zero=${!1} series=${[{label:"Solde",values:a.treasury.history.map(s=>Kn(s.balance))}]} height=${180} /></${b}>
        <${b} title="CA par secteur"><${Jt} items=${a.bySector.slice(0,6).map(s=>({label:s.key,value:s.revenue}))} format=${k} /></${b}>
        <${b} title="Principaux contributeurs (impôt)"><${et} format=${k} items=${a.rankings.tax.slice(0,8).map(s=>({label:s.label,value:s.tax}))} /></${b}>
        <${b} title="Principaux impayés"><${et} format=${k} items=${a.unpaid.debtors.slice(0,8).map(s=>({label:s.label,value:s.amount,color:"var(--bad)"}))} /></${b}>
      </div>`}
    </div>
  </${D}>`}</${_}>`}var Vr={active:["Active","ok"],expired:["Expirée",""],revoked:["Révoquée","bad"]},Ur={pending:["En attente","warn"],granted:["Accordée","ok"],refused:["Refusée","bad"],cancelled:["Annulée",""]};function Hr({request:e,defaults:n,onClose:a,onDone:s}){let i=T(e?null:"analyzer.grants.investigations",{},[]),[o,c]=h({investigationId:"",targetType:"business",targetId:"",hours:String(e?e.hours:n.defaultHours),reason:e?e.reason:"",note:""}),[d,$]=h(""),l=T(e?null:"analyzer.grants.targets",{type:o.targetType,q:d},[o.targetType,d]),[r,m]=j(),u=f=>y=>c({...o,[f]:y.currentTarget.value}),v=async()=>{let f=e?{requestId:e.id,hours:Number(o.hours),reason:o.reason,note:o.note}:{...o,hours:Number(o.hours)};await r(()=>C("analyzer.grants.issue",f),"Autorisation délivrée.")&&s()};return t`<${I} title=${e?`Accorder la demande de ${e.requester_name}`:"Délivrer une autorisation d'accès bancaire"} onClose=${a}
    footer=${t`<${p} onClick=${a}>Annuler</${p}><${p} kind="primary" busy=${m} disabled=${!o.reason.trim()||!e&&(!o.investigationId||!o.targetId)} onClick=${v}>Délivrer</${p}>`}>
    ${e?t`<${ae} items=${[["Dossier",e.investigation_number],["Cible",e.target_label],["Demandeur",e.requester_name]]} />`:t`
      <${g} label="Dossier d'enquête (ouvert)"><${R} value=${o.investigationId} placeholder="Choisir…" options=${(i.data||[]).map(f=>({value:f.id,label:`${f.number} — ${f.title}${f.target_label?` (${f.target_label})`:""}`}))} onChange=${u("investigationId")} /></${g}>
      <${g} label="Type de cible"><${R} value=${o.targetType} options=${[{value:"business",label:"Entreprise"},{value:"person",label:"Personne"}]} onChange=${f=>c({...o,targetType:f.currentTarget.value,targetId:""})} /></${g}>
      <${g} label="Cible"><${se} value=${d} onInput=${$} placeholder="Rechercher…" /><${R} value=${o.targetId} placeholder="Choisir…" options=${(l.data||[]).map(f=>({value:f.id,label:f.label}))} onChange=${u("targetId")} /></${g}>`}
    <${g} label=${`Durée (heures, ${n.maxHours} max.)`}><${M} type="number" min="1" max=${n.maxHours} value=${o.hours} onInput=${u("hours")} /></${g}>
    <${g} label="Motif / fondement"><${K} rows="3" value=${o.reason} onInput=${u("reason")} /></${g}>
    ${e?t`<${g} label="Note au demandeur (facultatif)"><${M} value=${o.note} onInput=${u("note")} /></${g}>`:null}
  </${I}>`}function Ai(){let e=oe(),n=!!e.role.judge,a=T("analyzer.grants.list",{},[]),[s,i]=h("requests"),[o,c]=h(null),[d,$]=h(!1),[l]=j(),r=async v=>{let f=await U("Refuser la demande",`${v.target_label} — dossier ${v.investigation_number}`,{danger:!0,okLabel:"Refuser",input:{label:"Motif du refus",required:!0}});f&&await l(()=>C("analyzer.grants.refuse",{id:v.id,note:f}),"Demande refusée.")&&a.reload()},m=async v=>{let f=await U("Révoquer l'autorisation",`${v.number} — ${v.target_label}`,{danger:!0,okLabel:"Révoquer",input:{label:"Motif (facultatif)"}});f!==null&&await l(()=>C("analyzer.grants.revoke",{id:v.id,reason:f}),"Autorisation révoquée.")&&a.reload()},u=async v=>{await U("Annuler la demande ?")&&await l(()=>C("analyzer.grants.cancel",{id:v.id}),"Demande annulée.")&&a.reload()};return t`<${D} title="Autorisations d'accès bancaire" sub=${n?"Délivrez ou révoquez l'accès aux mouvements bancaires d'une cible, pour un dossier d'enquête et une durée limitée.":"Suivi de vos demandes adressées aux juges."}
    actions=${n?t`<${p} kind="primary" icon="gavel" onClick=${()=>c({request:null})}>Délivrer une autorisation</${p}>`:e.device!=="tablet"?t`<${p} kind="primary" icon="gavel" onClick=${()=>$(!0)}>Nouvelle demande</${p}>`:null}>
    ${d?t`<${Ea} onClose=${()=>{$(!1),a.reload()}} />`:null}
    <${_} state=${a}>${v=>t`
      <${te} tabs=${[{id:"requests",label:"Demandes",count:v.requests.filter(f=>f.status==="pending").length},{id:"grants",label:"Autorisations"}]} value=${s} onChange=${i} />
      <div style="height:10px"></div>
      ${s==="requests"?t`<${b} flush><${P} rows=${v.requests} maxHeight=${520} empty="Aucune demande." columns=${[{key:"created_at",label:"Date",render:f=>N(f.created_at),width:"120px"},{key:"target_label",label:"Cible",render:f=>t`<div><b>${f.target_label}</b></div><div class="faint" style="font-size:11.5px">${f.target_type==="business"?"Entreprise":"Personne"} · dossier ${f.investigation_number}</div>`},{key:"requester_name",label:"Demandeur"},{key:"hours",label:"Durée",num:!0,render:f=>`${f.hours} h`},{key:"reason",label:"Motif",render:f=>t`<span style="font-size:12.5px">${f.reason}</span>${f.decision_note?t`<div class="faint" style="font-size:11.5px">Décision : ${f.decision_note}</div>`:null}`},{key:"status",label:"Statut",render:f=>t`<${G} status=${f.status} map=${Ur} />`},{key:"act",label:"",render:f=>f.status!=="pending"?null:n?t`<div class="row"><${p} size="sm" kind="primary" onClick=${()=>c({request:f})}>Accorder</${p}><${p} size="sm" kind="danger" onClick=${()=>r(f)}>Refuser</${p}></div>`:f.requester_identifier===e.role.identifier?t`<${p} size="sm" onClick=${()=>u(f)}>Annuler</${p}>`:null}]} /></${b}>`:t`<${b} flush><${P} rows=${v.grants} maxHeight=${520} empty="Aucune autorisation." columns=${[{key:"number",label:"N°",render:f=>t`<code class="mono">${f.number}</code>`},{key:"target_label",label:"Cible",render:f=>t`<div><b>${f.target_label}</b></div><div class="faint" style="font-size:11.5px">${f.target_type==="business"?"Entreprise":"Personne"} · dossier ${f.investigation_number||"—"}</div>`},{key:"judge_name",label:"Juge"},{key:"expires_at",label:"Jusqu'au",render:f=>N(f.expires_at)},{key:"state",label:"État",render:f=>t`<${G} status=${f.state} map=${Vr} />`},{key:"act",label:"",render:f=>n&&f.state==="active"?t`<${p} size="sm" kind="danger" onClick=${()=>m(f)}>Révoquer</${p}>`:null}]} /></${b}>`}
      ${o?t`<${Hr} request=${o.request} defaults=${v} onClose=${()=>c(null)} onDone=${()=>{c(null),a.reload()}} />`:null}
    `}</${_}>
  </${D}>`}J({id:"mcca.analyzer",title:"Financial Analyzer",icon:"magnifier",group:"mcca",need:"mcca.analyzer",devices:["pc","web"],order:30,component:hi,size:[1180,760]});J({id:"mcca.stats",title:"Statistiques",icon:"chart",group:"mcca",need:"mcca.view",devices:["pc","web"],order:32,component:wi,size:[1180,760]});J({id:"business.dashboard",title:"Tableau de bord",icon:"trend",group:"business",need:"boss",order:5,component:_i,size:[1080,720]});J({id:"gov.dashboard",title:"Tableau de bord",icon:"seal",group:"gov",need:"governor",order:5,component:Ci,size:[1080,720]});J({id:"justice.bankgrants",title:"Accès bancaires",icon:"bank",group:"justice",need:["judge","mcca.bank"],order:20,component:Ai,size:[1e3,660]});var an={draft:["Brouillon",""],review:["En relecture","gold"],approved:["Approuvé","info"],signed:["Signé","ok"]},Nt={open:["Ouvert","info"],active:["En cours","gold"],transmitted:["Transmis DOJ","warn"],redress:["Redressement","warn"],closed:["Classé",""]},Jn={proposed:["Proposée","warn"],validated:["À payer","gold"],paying:["Paiement en cours","info"],paid:["Payée","ok"],cancelled:["Annulée",""]},La={open:["En cours","gold"],done:["Respectée","ok"],failed:["Non respectée","bad"]},Na={active:["Valide","ok"],suspended:["Suspendue","warn"],withdrawn:["Retirée","bad"],expired:["Expirée",""]},sn={Conforme:"ok",Avertissement:"warn","Non conforme":"bad"},on={todo:["À faire","info"],doing:["En cours","gold"],done:["Terminée","ok"],cancelled:["Annulée",""]},Pt={low:["Basse",""],normal:["Normale","info"],high:["Haute","bad"]};function Wn(e,n=!0){if(!e)return"";let a=new Date(Number(e)),s=o=>String(o).padStart(2,"0"),i=`${a.getFullYear()}-${s(a.getMonth()+1)}-${s(a.getDate())}`;return n?`${i}T${s(a.getHours())}:${s(a.getMinutes())}`:i}function Se({value:e,onChange:n,placeholder:a="Choisir une entreprise…",required:s}){let o=(T("jobs.list",{},[]).data||[]).map(c=>({value:c.name,label:c.label||c.name}));return t`<${R} value=${e||""} required=${s} placeholder=${a} options=${o} onChange=${c=>n(c.currentTarget.value)} />`}var ja=null;function Pa(){let[e,n]=h(ja||[]);return V(()=>{ja||C("mcca.agents").then(a=>{ja=a,n(a)}).catch(()=>{})},[]),e}function pt({value:e,onChange:n,placeholder:a="— Aucun —",exclude:s=[]}){let i=Pa();return t`<${R} value=${e||""} placeholder=${a} options=${i.filter(o=>!s.includes(o.identifier)).map(o=>({value:o.identifier,label:`${o.name}${o.grade?" — "+o.grade:""}`}))}
    onChange=${o=>n(o.currentTarget.value)} />`}function rn({value:e,label:n,onChange:a}){let[s,i]=h(""),[o,c]=h([]);return V(()=>{if(s.length<2){c([]);return}let d=setTimeout(()=>C("people.search",{q:s}).then(c).catch(()=>c([])),250);return()=>clearTimeout(d)},[s]),e?t`<div class="row"><${x} tone="info">${n||e}</${x}><${p} size="sm" kind="ghost" icon="x" onClick=${()=>a(null)} /></div>`:t`<div style="position:relative"><input class="input" placeholder="Nom, prénom ou téléphone…" value=${s} onInput=${d=>i(d.currentTarget.value)} />
    ${o.length?t`<div class="card" style="position:absolute;left:0;right:0;top:38px;z-index:50;padding:4px;max-height:220px;overflow:auto">
      ${o.map(d=>t`<div class="list"><div class="item" onClick=${()=>{a({identifier:d.identifier,name:d.name}),i(""),c([])}}>${d.name} <span class="faint">${d.job||""}</span></div></div>`)}</div>`:null}</div>`}function Ti({html:e,title:n="Aperçu imprimable",onClose:a}){let s=xe(null);return t`<${I} wide title=${n} onClose=${a} footer=${t`<${p} onClick=${a}>Fermer</${p}>
    <${p} kind="primary" icon="print" onClick=${()=>{try{s.current.contentWindow.focus(),s.current.contentWindow.print()}catch{ye("Impression indisponible ici.","bad")}}}>Imprimer</${p}>`}>
    <iframe ref=${s} srcdoc=${e} sandbox="allow-modals allow-same-origin" style="width:100%;height:65vh;border:0;border-radius:6px;background:#e7e9ee"></iframe>
  </${I}>`}function Si(e,n,a="application/pdf"){let s=atob(e),i=new Uint8Array(s.length);for(let d=0;d<s.length;d++)i[d]=s.charCodeAt(d);let o=URL.createObjectURL(new Blob([i],{type:a})),c=document.createElement("a");c.href=o,c.download=n,document.body.appendChild(c),c.click(),c.remove(),setTimeout(()=>URL.revokeObjectURL(o),5e3)}var qa=({markup:e})=>e?t`<div dangerouslySetInnerHTML=${{__html:e}}></div>`:t`<${F} text="Aucun aperçu." />`;function Qn({items:e,value:n,onChange:a}){return t`<div class="row wrap" style="gap:6px">${e.map(([s,i])=>t`<${p} size="sm" kind=${n===s?"primary":""} onClick=${()=>a(s)}>${i}</${p}>`)}</div>`}var Mi=({d:e,open:n})=>t`<div class="item row between" style="cursor:pointer" onClick=${()=>e.app&&n&&n(e.app,{id:e.id})}>
  <div><b>${e.title}</b><div class="muted" style="font-size:12px">${e.sub||""}</div></div>
  <div class="row">${e.late?t`<${x} tone="bad">En retard</${x}>`:null}<span class="muted">${N(e.at)}</span></div></div>`;function zi({open:e}){let n=T("mcca.home",{},[]);return t`<${_} state=${n}>${a=>t`<${D} title=${`Bonjour ${a.name}`} sub=${a.grade||"M.C.C.A"}>
    <div class="grid c4">
      <${L} label="Dossiers en attente" value=${a.waitingCases} />
      <${L} label="Tickets entreprises" value=${a.waitingTickets} />
      <${L} label="Subventions à instruire" value=${a.subsidies} />
      <${L} label="Encaissé (30 j)" value=${k(a.stats.collected30)} tone="ok" />
      <${L} label="Mises en demeure en cours" value=${a.stats.notices} />
      <${L} label="Amendes impayées" value=${a.stats.unpaid} tone=${a.stats.unpaid?"warn":""} />
      <${L} label="Amendes à valider" value=${a.stats.proposed} />
      <${L} label="Contrôles (30 j)" value=${a.stats.controls30} />
    </div>
    <div class="grid c2" style="margin-top:12px">
      <${b} title="Aujourd'hui" actions=${t`<${p} size="sm" onClick=${()=>e("mcca.agenda")}>Agenda</${p}>`}>
        ${a.today.length?t`<div class="list">${a.today.map(s=>t`<${Mi} d=${s} open=${e} />`)}</div>`:t`<${F} text="Rien d'urgent aujourd'hui." />`}
      </${b}>
      <${b} title="Mes tâches">
        ${a.tasks&&a.tasks.length?t`<div class="list">${a.tasks.map(s=>t`<div class="item row between"><span>${s.title}</span><${G} status=${s.status} map=${on} /></div>`)}</div>`:t`<${F} text="Aucune tâche." />`}
      </${b}>
      <${b} title="Rédaction">
        <div class="row wrap"><${x} tone="info">${a.drafts} brouillon(s)</${x}><${x} tone="gold">${a.toSign} à signer</${x}><${x}>${a.toReview.length} à relire</${x}>
        <${p} size="sm" onClick=${()=>e("mcca.reports")}>Ouvrir</${p}></div>
      </${b}>
      <${b} title="Notes épinglées">
        ${a.notes&&a.notes.length?t`<div class="list">${a.notes.map(s=>t`<div class="item">${s.body}</div>`)}</div>`:t`<${F} text="Aucune note." />`}
      </${b}>
    </div>
  </${D}>`}</${_}>`}function Gr({ev:e,onClose:n,onSaved:a}){let[s,i]=h({kind:"event",title:"",details:"",job:"",startsAt:Wn(Date.now()+36e5),endsAt:"",...e||{}}),[o,c]=j(),d=l=>r=>i({...s,[l]:r.currentTarget?r.currentTarget.value:r});return t`<${I} title="Événement" onClose=${n} footer=${t`<${p} kind="primary" busy=${c} onClick=${()=>o(()=>C("mcca.agenda.save",{...s,startsAt:new Date(s.startsAt).getTime(),endsAt:s.endsAt?new Date(s.endsAt).getTime():null}),"Événement enregistré.").then(l=>l&&a())}>Enregistrer</${p}>`}>
    <${g} label="Titre"><${M} value=${s.title} onInput=${d("title")} /></${g}>
    <div class="grid c2"><${g} label="Début"><${M} type="datetime-local" value=${s.startsAt} onInput=${d("startsAt")} /></${g}>
    <${g} label="Fin"><${M} type="datetime-local" value=${s.endsAt} onInput=${d("endsAt")} /></${g}></div>
    <${g} label="Entreprise (optionnel)"><${Se} value=${s.job} onChange=${d("job")} placeholder="— Aucune —" /></${g}>
    <${g} label="Détails"><${K} value=${s.details} onInput=${d("details")} /></${g}>
  </${I}>`}function Kr({onClose:e,onSaved:n}){let[a,s]=h({title:"",details:"",priority:"normal",assignee:"",dueAt:""}),[i,o]=j(),c=$=>l=>s({...a,[$]:l&&l.currentTarget?l.currentTarget.value:l});return t`<${I} title="Nouvelle tâche" onClose=${e} footer=${t`<${p} kind="primary" busy=${o} onClick=${()=>i(()=>C("mcca.tasks.save",{...a,dueAt:a.dueAt?new Date(a.dueAt).getTime():null,assignee:a.assignee||void 0}),"Tâche créée.").then($=>$&&n())}>Créer</${p}>`}>
    <${g} label="Titre"><${M} value=${a.title} onInput=${c("title")} /></${g}>
    <div class="grid c2"><${g} label="Échéance"><${M} type="datetime-local" value=${a.dueAt} onInput=${c("dueAt")} /></${g}>
    <${g} label="Priorité"><${R} value=${a.priority} onChange=${c("priority")} options=${Object.entries(Pt).map(([$,[l]])=>({value:$,label:l}))} /></${g}></div>
    <${g} label="Assigner à"><${pt} value=${a.assignee} onChange=${c("assignee")} /></${g}>
    <${g} label="Détails"><${K} value=${a.details} onInput=${c("details")} /></${g}>
  </${I}>`}function Di({open:e}){let n=oe(),a=n&&n.device==="tablet",s=T(a?"mcca.agenda.today":"mcca.agenda.list",{},[]),[i,o]=h(null),[c]=j(),d=(l,r)=>c(()=>C("mcca.tasks.status",{id:l.id,status:r})).then(s.reload),$=async l=>{await U("Supprimer cet événement ?","",{danger:!0})&&c(()=>C("mcca.agenda.delete",{id:l.id}),"Supprimé.").then(s.reload)};return t`<${D} title="Agenda" sub="Échéances automatiques, rendez-vous et tâches"
    actions=${a?null:t`<${p} icon="plus" onClick=${()=>o("event")}>Événement</${p}><${p} icon="plus" onClick=${()=>o("task")}>Tâche</${p}>`}>
    <${_} state=${s}>${l=>t`<div class="grid c2">
      <${b} title="Échéances">${l.deadlines&&l.deadlines.length?t`<div class="list">${l.deadlines.map(r=>t`<${Mi} d=${r} open=${e} />`)}</div>`:t`<${F} text="Aucune échéance." />`}</${b}>
      <${b} title="Événements">${l.events&&l.events.length?t`<div class="list">${l.events.map(r=>t`<div class="item row between">
        <div><b>${r.title}</b><div class="muted" style="font-size:12px">${N(r.starts_at)}${r.job_label?` — ${r.job_label}`:""}</div></div>
        ${a?null:t`<${p} size="sm" kind="ghost" onClick=${()=>$(r)}>Suppr.</${p}>`}</div>`)}</div>`:t`<${F} text="Aucun événement." />`}</${b}>
      <${b} title="Tâches">${l.tasks&&l.tasks.length?t`<div class="list">${l.tasks.map(r=>t`<div class="item row between">
        <div><b>${r.title}</b> <${G} status=${r.priority} map=${Pt} /><div class="muted" style="font-size:12px">${r.due_at?`Échéance ${N(r.due_at)}`:""}${r.assignee_name?` — ${r.assignee_name}`:""}</div></div>
        <${R} value=${r.status} onChange=${m=>d(r,m.currentTarget.value)} options=${Object.entries(on).map(([m,[u]])=>({value:m,label:u}))} /></div>`)}</div>`:t`<${F} text="Aucune tâche." />`}</${b}>
    </div>`}</${_}>
    ${i==="event"?t`<${Gr} onClose=${()=>o(null)} onSaved=${()=>{o(null),s.reload()}} />`:null}
    ${i==="task"?t`<${Kr} onClose=${()=>o(null)} onSaved=${()=>{o(null),s.reload()}} />`:null}
  </${D}>`}function Ba({citizen:e=!1}){let[n,a]=h(""),s=T(e?"citizen.laws":"mcca.legal",{q:n},[n]);return t`<${D} title="Référence légale" sub="Textes, manquements, infractions et barèmes">
    <${se} value=${n} onInput=${a} placeholder="Article, mot-clé…" />
    <div style="height:10px"></div>
    <${_} state=${s}>${i=>t`<div class="col">
      ${i.legal&&i.legal.length?t`<${b} title="Textes">${i.legal.map(o=>t`<div style="margin-bottom:8px"><b class="gold">${o.article}</b> — ${o.text}</div>`)}</${b}>`:null}
      ${i.manquements&&i.manquements.length?t`<${b} title="Manquements"><${P} columns=${[{key:"article",label:"Article"},{key:"label",label:"Manquement"},{key:"sanction",label:"Sanction"}]} rows=${i.manquements} rowKey="article" /></${b}>`:null}
      ${i.offences&&i.offences.length?t`<${b} title="Infractions"><${P} columns=${[{key:"label",label:"Infraction"},{key:"class",label:"Classe"},{key:"min",label:"Min",num:!0,render:o=>k(o.min)},{key:"max",label:"Max",num:!0,render:o=>k(o.max)}]} rows=${i.offences} rowKey="label" /></${b}>`:null}
      ${i.fraud&&i.fraud.length?t`<${b} title="Niveaux de fraude"><${P} columns=${[{key:"label",label:"Niveau"},{key:"rate",label:"Taux",num:!0,render:o=>`${o.rate} %`},{key:"description",label:"Description"}]} rows=${i.fraud} rowKey="label" /></${b}>`:null}
    </div>`}</${_}>
  </${D}>`}var Ii=()=>t`<${Ba} citizen=${!0} />`;function Ri(){let e=T("mcca.budget.list",{},[]),[n,a]=h(null),[s,i]=j(),o=oe(),c=(r,m,u)=>(r.items||[]).filter(v=>v.kind===m).reduce((v,f)=>v+(Number(f[u])||0),0),d=()=>s(()=>C("mcca.budget.save",n),"Budget enregistré.").then(r=>{r&&(a(null),e.reload())}),$=async r=>{await U(`Supprimer « ${r.label} » ?`,"",{danger:!0})&&s(()=>C("mcca.budget.delete",{id:r.id}),"Supprimé.").then(e.reload)},l=(r,m,u)=>a({...n,items:n.items.map((v,f)=>f===r?{...v,[m]:m==="label"||m==="kind"?u:Number(u)||0}:v)});return t`<${_} state=${e}>${r=>t`<${D} title="Budget de l'État" sub=${`Trésorerie actuelle : ${r.treasury===null||r.treasury===void 0?"—":k(r.treasury)}`}
    actions=${t`<${p} icon="plus" onClick=${()=>a({label:"",start:new Date().toISOString().slice(0,10),opening:r.treasury||0,items:(r.template&&r.template.items||[]).map(m=>({planned:0,actual:0,...m})),misc:[],status:"open"})}>Nouvelle période</${p}>`}>
    <${P} columns=${[{key:"label",label:"Période"},{key:"start_date",label:"Du"},{key:"end_date",label:"Au"},{key:"rec",label:"Recettes réalisées",num:!0,render:m=>k(c(m,"Recette","actual"))},{key:"dep",label:"Dépenses réalisées",num:!0,render:m=>k(c(m,"Dépense","actual"))},{key:"status",label:"État",render:m=>t`<${x} tone=${m.status==="open"?"gold":""}>${m.status==="open"?"Ouverte":"Clôturée"}</${x}>`},{key:"x",label:"",render:m=>t`<div class="row"><${p} size="sm" onClick=${u=>{u.stopPropagation(),a({id:m.id,label:m.label,start:m.start_date,end:m.end_date,opening:m.opening,items:m.items||[],misc:m.misc||[],status:m.status})}}>Modifier</${p}>
        ${le(o.role,["mcca.manage","governor"])?t`<${p} size="sm" kind="ghost" onClick=${u=>{u.stopPropagation(),$(m)}}>Suppr.</${p}>`:null}</div>`}]} rows=${r.list} empty="Aucune période budgétaire." />
    ${n?t`<${I} wide title=${n.id?"Modifier la période":"Nouvelle période"} onClose=${()=>a(null)} footer=${t`<${p} kind="primary" busy=${i} onClick=${d}>Enregistrer</${p}>`}>
      <div class="grid c4">
        <${g} label="Nom"><${M} value=${n.label} onInput=${m=>a({...n,label:m.currentTarget.value})} /></${g}>
        <${g} label="Début"><${M} type="date" value=${n.start} onInput=${m=>a({...n,start:m.currentTarget.value})} /></${g}>
        <${g} label="Solde d'ouverture"><${M} type="number" value=${n.opening} onInput=${m=>a({...n,opening:Number(m.currentTarget.value)||0})} /></${g}>
        <${g} label="État"><${R} value=${n.status} onChange=${m=>a({...n,status:m.currentTarget.value})} options=${[{value:"open",label:"Ouverte"},{value:"closed",label:"Clôturée"}]} /></${g}>
      </div>
      <table class="table"><thead><tr><th>Ligne</th><th>Type</th><th class="num">Prévu</th><th class="num">Réalisé</th><th></th></tr></thead><tbody>
        ${n.items.map((m,u)=>t`<tr>
          <td><${M} value=${m.label} onInput=${v=>l(u,"label",v.currentTarget.value)} /></td>
          <td><${R} value=${m.kind} onChange=${v=>l(u,"kind",v.currentTarget.value)} options=${["Recette","Dépense"]} /></td>
          <td><${M} type="number" value=${m.planned} onInput=${v=>l(u,"planned",v.currentTarget.value)} /></td>
          <td><${M} type="number" value=${m.actual} onInput=${v=>l(u,"actual",v.currentTarget.value)} /></td>
          <td><${p} size="sm" kind="ghost" onClick=${()=>a({...n,items:n.items.filter((v,f)=>f!==u)})}>×</${p}></td></tr>`)}
      </tbody></table>
      <${p} size="sm" onClick=${()=>a({...n,items:[...n.items,{label:"",kind:"Dépense",planned:0,actual:0}]})}>Ajouter une ligne</${p}>
    </${I}>`:null}
  </${D}>`}</${_}>`}var Jr={company:"Entreprise",person:"Personne",investigation:"Enquête",case:"Dossier",ticket:"Ticket"};function Fa({refType:e,refId:n,onSaved:a,field:s=!1,compact:i=!1}){let[o,c]=h(""),[d,$]=h(!1),[l,r]=h(!1),[m,u]=j(),v=Pa(),f=/@([a-z0-9._-]*)$/i.exec(o),y=f?v.filter(A=>A.handle&&(A.handle.startsWith(f[1].toLowerCase())||A.name.toLowerCase().includes(f[1].toLowerCase()))).slice(0,6):[],w=()=>m(()=>C("mcca.notes.create",{body:o,refType:e||void 0,refId:n||void 0,visibility:d?"private":"service",pinned:l,field:s}),"Note enregistrée.").then(A=>{A&&(c(""),r(!1),a&&a(A))});return t`<div class="col" style="margin-bottom:12px;position:relative">
    <${K} value=${o} style=${i?"min-height:70px":""} placeholder="Votre note… (@identifiant pour mentionner un collègue)" onInput=${A=>c(A.currentTarget.value)} />
    ${y.length?t`<div class="card" style="padding:4px;position:absolute;top:92px;left:0;z-index:20;min-width:260px">${y.map(A=>t`<div class="list"><div class="item" onClick=${()=>c(o.replace(/@([a-z0-9._-]*)$/i,"@"+A.handle+" "))}>
      <b>@${A.handle}</b> <span class="muted">${A.name}</span></div></div>`)}</div>`:null}
    <div class="row between wrap">
      <div class="row wrap"><${ne} label="Privée (moi seul)" checked=${d} onChange=${$} /><${ne} label="Épingler" checked=${l} onChange=${r} /></div>
      <${p} kind="primary" icon="check" busy=${u} disabled=${!o.trim()} onClick=${w}>Enregistrer</${p}>
    </div>
  </div>`}var Wr=e=>String(e).split(/(@[a-z0-9][a-z0-9._-]+)/gi).map((n,a)=>a%2?t`<b class="gold">${n}</b>`:n);function Yn({notes:e,onChange:n,showRef:a=!1}){let[s]=j(),i=oe();return!e||!e.length?t`<${F} text="Aucune note." icon="note" />`:t`<div class="col">${e.map(o=>t`<div class="card" style=${`padding:10px 12px;${o.pinned?"border-color:var(--gold)":""}`}>
    <div class="row between"><div class="row wrap" style="gap:6px;font-size:12px">
      ${o.pinned?t`<${x} tone="gold">Épinglée</${x}>`:null}${o.visibility==="private"?t`<${x}>Privée</${x}>`:null}${o.field?t`<${x} tone="info">Terrain</${x}>`:null}
      ${a&&o.ref_type?t`<${x} tone="info">${Jr[o.ref_type]||o.ref_type} · ${o.ref_label||""}</${x}>`:null}
      <b>${o.author_name}</b><span class="faint">${pe(o.created_at)}</span></div>
      <div class="row" style="gap:2px">
        ${o.visibility==="service"||o.author_identifier===i.role.identifier?t`<${p} size="sm" kind="ghost" icon="pin" title=${o.pinned?"Désépingler":"Épingler"} onClick=${()=>s(()=>C("mcca.notes.update",{id:o.id,pinned:!o.pinned})).then(n)} />`:null}
        ${o.author_identifier===i.role.identifier?t`<${p} size="sm" kind="ghost" icon="trash" onClick=${async()=>{await U("Supprimer cette note ?","",{danger:!0,okLabel:"Supprimer"})&&s(()=>C("mcca.notes.delete",{id:o.id}),"Note supprimée.").then(n)}} />`:null}
      </div></div>
    <div style="white-space:pre-wrap;margin-top:4px">${Wr(o.body)}</div>
  </div>`)}</div>`}function Ei({params:e={}}){let a=oe().device==="tablet",[s,i]=h(a?"field":"all"),[o,c]=h(""),[d,$]=h({type:"",job:"",person:null}),l=d.type||void 0,r=d.type==="company"?d.job:d.type==="person"?d.person&&d.person.identifier:void 0,m=T("mcca.notes.list",{q:o,scope:s==="all"?void 0:s,refType:r?l:void 0,refId:r},[s,o,l,r]),u=T(e.id?"mcca.notes.get":null,{id:e.id},[e.id]);return V(()=>{e.id&&i("all")},[e.id]),t`<${D} title=${a?"Notes de terrain":"Notes"} sub=${a?"Quick Field Notes — saisie rapide sur le terrain.":"Notes de service, épinglées, mentions et recherche plein texte."}
    actions=${t`<${se} value=${o} onInput=${c} placeholder="Rechercher dans les notes…" />`}>
    ${u.data?t`<${b} title="Note mentionnée"><${Yn} notes=${[u.data]} showRef onChange=${u.reload} /></${b}>`:null}
    <${b} title="Nouvelle note">
      ${a?null:t`<div class="grid c2" style="margin-bottom:8px">
        <${g} label="Rattacher à"><${R} value=${d.type} placeholder="— Note libre —" onChange=${v=>$({type:v.currentTarget.value,job:"",person:null})}
          options=${[{value:"company",label:"Une entreprise"},{value:"person",label:"Une personne"}]} /></${g}>
        ${d.type==="company"?t`<${g} label="Entreprise"><${Se} value=${d.job} onChange=${v=>$({...d,job:v})} /></${g}>`:null}
        ${d.type==="person"?t`<${g} label="Personne"><${rn} value=${d.person&&d.person.identifier} label=${d.person&&d.person.name} onChange=${v=>$({...d,person:v})} /></${g}>`:null}
      </div>`}
      <${Fa} refType=${r?l:void 0} refId=${r} field=${a} compact=${a} onSaved=${m.reload} />
    </${b}>
    <${Qn} value=${s} onChange=${i} items=${a?[["field","Terrain"],["mine","Mes notes"],["pinned","Épinglées"]]:[["all","Toutes"],["mine","Mes notes"],["mentions","Mes mentions"],["pinned","Épinglées"],["field","Terrain"],["private","Privées"]]} />
    <${_} state=${m}>${v=>t`<${Yn} notes=${v} showRef onChange=${m.reload} />`}</${_}>
  </${D}>`}function ji({params:e={},open:n}){let[a,s]=h(e.id||null),[i,o]=h("open"),[c,d]=h(""),[$,l]=h(!1);V(()=>{e.id&&s(e.id)},[e.id,e._t]);let r=T(a?null:"mcca.investigations.list",{q:c,mine:i==="mine",all:i==="all"},[i,c,a]);return a?t`<${Xr} id=${a} open=${n} onBack=${()=>s(null)} />`:t`<${D} title="Enquêtes" sub="Dossiers d'enquête du pôle finance — chaque consultation est journalisée."
    actions=${t`<${se} value=${c} onInput=${d} placeholder="Numéro, titre, cible…" /><${p} kind="primary" icon="plus" onClick=${()=>l(!0)}>Ouvrir une enquête</${p}>`}>
    <${Qn} value=${i} onChange=${o} items=${[["open","En cours"],["mine","Mes dossiers"],["all","Tous (y compris classés)"]]} />
    <${b} flush><${_} state=${r}>${m=>t`<${P} rows=${m} onRow=${u=>s(u.id)} empty="Aucun dossier." maxHeight=${560} columns=${[{key:"number",label:"Numéro",render:u=>t`<span class="mono">${u.number}</span>`,width:"120px"},{key:"title",label:"Dossier",render:u=>t`<div>${u.confidential?t`<span title="Confidentiel" class="gold">🔒 </span>`:null}${u.title}</div><div class="faint" style="font-size:11.5px">${u.target_label||"Sans cible"}</div>`},{key:"status",label:"Statut",render:u=>t`<${G} status=${u.status} map=${Nt} />`},{key:"priority",label:"Priorité",render:u=>t`<${G} status=${u.priority} map=${Pt} />`},{key:"lead_name",label:"Référent"},{key:"updated_at",label:"Activité",render:u=>pe(u.updated_at)}]} />`}</${_}></${b}>
    ${$?t`<${Qr} onClose=${()=>l(!1)} onCreated=${m=>{l(!1),s(m.id)}} />`:null}
  </${D}>`}function Qr({onClose:e,onCreated:n}){let[a,s]=h({title:"",summary:"",targetType:"business",job:"",person:null,confidential:!1,priority:"normal",members:[]}),[i,o]=j(),c=($,l)=>s(r=>({...r,[$]:l}));return t`<${I} title="Ouvrir une enquête" onClose=${e} footer=${t`<${p} onClick=${e}>Annuler</${p}><${p} kind="primary" busy=${o} onClick=${()=>i(()=>C("mcca.investigations.create",{title:a.title,summary:a.summary,confidential:a.confidential,priority:a.priority,members:a.members,targetType:a.targetType,targetId:a.targetType==="business"?a.job:a.targetType==="person"?a.person&&a.person.identifier:void 0}),"Enquête ouverte.").then($=>$&&n($))}>Ouvrir</${p}>`}>
    <${g} label="Intitulé"><${M} value=${a.title} onInput=${$=>c("title",$.currentTarget.value)} placeholder="Ex. : Soupçon de minoration du CA" /></${g}>
    <div class="grid c2">
      <${g} label="Cible"><${R} value=${a.targetType} onChange=${$=>c("targetType",$.currentTarget.value)} options=${[{value:"business",label:"Entreprise"},{value:"person",label:"Personne"},{value:"none",label:"Aucune (pour l'instant)"}]} /></${g}>
      <${g} label="Priorité"><${R} value=${a.priority} onChange=${$=>c("priority",$.currentTarget.value)} options=${[{value:"low",label:"Basse"},{value:"normal",label:"Normale"},{value:"high",label:"Haute"}]} /></${g}>
    </div>
    ${a.targetType==="business"?t`<${g} label="Entreprise"><${Se} value=${a.job} onChange=${$=>c("job",$)} /></${g}>`:null}
    ${a.targetType==="person"?t`<${g} label="Personne"><${rn} value=${a.person&&a.person.identifier} label=${a.person&&a.person.name} onChange=${$=>c("person",$)} /></${g}>`:null}
    <${g} label="Origine / résumé"><${K} value=${a.summary} onInput=${$=>c("summary",$.currentTarget.value)} /></${g}>
    <${g} label="Co-enquêteur (facultatif)"><${pt} value=${a.members[0]||""} onChange=${$=>c("members",$?[$]:[])} /></${g}>
    <${ne} label="Dossier confidentiel (visible seulement des enquêteurs désignés et des responsables)" checked=${a.confidential} onChange=${$=>c("confidential",$)} />
  </${I}>`}var Yr={fact:"Fait",piece:"Pièce",entity:"Entité liée",link:"Lien"};function Xr({id:e,onBack:n,open:a}){let s=T("mcca.investigations.get",{id:e},[e]),[i,o]=h("tl"),[c,d]=h(null),[$,l]=j(),r=s.data;if(!r)return t`<${D} title="Enquête"><${_} state=${s}>${()=>null}</${_}></${D}>`;let m=()=>s.reload(),u=async y=>{let w=["transmitted","redress","closed"].includes(y)?await U(`Passer le dossier au statut « ${Nt[y][0]} » ?`,"",{input:{label:"Conclusion / motif",required:!0}}):!0;w===null||w===!1||await $(()=>C("mcca.investigations.update",{id:r.id,status:y,outcome:typeof w=="string"?w:void 0}),"Statut mis à jour.")&&m()},v=r.items.filter(y=>y.kind==="fact"||y.kind==="link");return t`<${D} title=${t`<span class="mono gold" style="font-size:15px">${r.number}</span> ${r.title}`}
    sub=${t`<span class="row wrap" style="gap:6px"><${G} status=${r.status} map=${Nt} />${r.confidential?t`<${x} tone="gold">🔒 Confidentiel</${x}>`:null}
      <${G} status=${r.priority} map=${Pt} /><span>Référent : ${r.lead_name}</span>${r.target_label?t`<${x} tone="info">${r.target_label}</${x}>`:null}</span>`}
    actions=${t`<${p} kind="ghost" icon="back" onClick=${n}>Liste</${p}>
      ${r.canEdit?t`<${R} value="" placeholder="Changer le statut…" onChange=${y=>y.currentTarget.value&&u(y.currentTarget.value)}
        options=${Object.entries(Nt).filter(([y])=>y!==r.status).map(([y,[w]])=>({value:y,label:w}))} />`:null}
      <${p} icon="pen" onClick=${()=>a("mcca.reports",{template:"enquete",prefill:{refType:"investigation",refId:r.id},job:r.target_type==="business"?r.target_id:void 0})}>Rédiger le rapport</${p}>
      ${r.target_type==="business"?t`<${p} icon="shield" onClick=${()=>a("mcca.controls",{job:r.target_id,investigationId:r.id})}>Lancer un contrôle</${p}>`:null}
      ${r.target_type&&r.hasWarrants?t`<${p} icon="gavel" onClick=${()=>d("warrant")}>Demander un mandat</${p}>`:null}
      ${r.canManage?t`<${p} icon="settings" onClick=${()=>d("edit")}>Modifier</${p}>`:null}`}>
    <div class="grid c4">
      <div class="card stat"><div class="l">Éléments</div><div class="v">${r.items.length}</div></div>
      <div class="card stat"><div class="l">Tâches ouvertes</div><div class="v">${r.tasks.filter(y=>y.status==="todo"||y.status==="doing").length}</div></div>
      <div class="card stat"><div class="l">Mandats</div><div class="v">${r.warrants.length}</div></div>
      <div class="card stat"><div class="l">Documents</div><div class="v">${r.documents.length}</div></div>
    </div>
    <${te} value=${i} onChange=${o} tabs=${[{id:"tl",label:"Chronologie"},{id:"pieces",label:"Pièces & entités",count:r.items.filter(y=>y.kind==="piece"||y.kind==="entity").length},{id:"tasks",label:"Tâches",count:r.tasks.filter(y=>y.status!=="done"&&y.status!=="cancelled").length},{id:"notes",label:"Notes",count:r.notes.length},{id:"links",label:"Mandats & contrôles"},{id:"docs",label:"Documents"},{id:"snap",label:"Analyseur"},{id:"team",label:"Équipe"}]} />
    ${i==="tl"?t`<div class="grid c2">
      <${b} title="Chronologie des faits" actions=${r.canEdit?t`<${p} size="sm" icon="plus" onClick=${()=>d({kind:"fact"})}>Ajouter un fait</${p}>`:null}>
        ${v.length?t`<div class="timeline">${v.map(y=>t`<div class=${"ev "+(y.kind==="link"?"gold":"")}>
          <div class="faint" style="font-size:11.5px">${N(y.at)} · ${y.author_name}</div><div><b>${y.title}</b></div>${y.body?t`<div class="muted" style="white-space:pre-wrap;font-size:13px">${y.body}</div>`:null}
          ${r.canEdit?t`<${p} size="sm" kind="ghost" icon="trash" onClick=${()=>f(y)} />`:null}</div>`)}</div>`:t`<${F} text="Aucun fait." />`}
      </${b}>
      <${b} title="Synthèse"><${ae} items=${[["Ouvert le",H(r.created_at)],["Cible",r.target_label||"—"],["Référent",r.lead_name],["Statut",Nt[r.status][0]],r.outcome&&["Conclusion",r.outcome]]} />
        ${r.summary?t`<p class="muted" style="white-space:pre-wrap">${r.summary}</p>`:null}</${b}>
    </div>`:null}
    ${i==="pieces"?t`<${b} title="Pièces et entités liées" actions=${r.canEdit?t`<${p} size="sm" icon="plus" onClick=${()=>d({kind:"piece"})}>Pièce</${p}><${p} size="sm" icon="plus" onClick=${()=>d({kind:"entity"})}>Entité liée</${p}>`:null}>
      <${P} rows=${r.items.filter(y=>y.kind==="piece"||y.kind==="entity")} empty="Aucune pièce." columns=${[{key:"kind",label:"Type",render:y=>t`<${x} tone=${y.kind==="entity"?"info":""}>${Yr[y.kind]}${y.kind==="entity"?` · ${y.ref_type==="person"?"personne":"entreprise"}`:""}</${x}>`},{key:"title",label:"Intitulé",render:y=>t`<div>${y.title}</div>${y.body?t`<div class="faint" style="font-size:12px">${y.body}</div>`:null}`},{key:"url",label:"Lien",render:y=>y.url?t`<${ue} href=${y.url}>Ouvrir</${ue}>`:"—"},{key:"at",label:"Date",render:y=>H(y.at)},{key:"x",label:"",render:y=>r.canEdit?t`<${p} size="sm" kind="ghost" icon="trash" onClick=${()=>f(y)} />`:null}]} /></${b}>`:null}
    ${i==="tasks"?t`<${b} title="Tâches de l'enquête" actions=${r.canEdit?t`<${p} size="sm" icon="plus" onClick=${()=>d({kind:"task"})}>Nouvelle tâche</${p}>`:null}>
      <${P} rows=${r.tasks} empty="Aucune tâche." columns=${[{key:"title",label:"Tâche",render:y=>t`<div>${y.title}</div>${y.details?t`<div class="faint" style="font-size:12px">${y.details}</div>`:null}`},{key:"assignee_name",label:"Assignée à",render:y=>y.assignee_name||"—"},{key:"due_at",label:"Échéance",render:y=>y.due_at?H(y.due_at):"—"},{key:"status",label:"Statut",render:y=>t`<select class="select" style="min-height:28px;padding:2px 6px" value=${y.status} onChange=${w=>$(()=>C("mcca.tasks.status",{id:y.id,status:w.currentTarget.value})).then(m)}>
          ${Object.entries(on).map(([w,[A]])=>t`<option value=${w}>${A}</option>`)}</select>`}]} /></${b}>`:null}
    ${i==="notes"?t`<${b} title="Notes d'enquête">${r.canEdit,t`<${Fa} refType="investigation" refId=${r.id} onSaved=${m} />`}<${Yn} notes=${r.notes} onChange=${m} /></${b}>`:null}
    ${i==="links"?t`<div class="col">
      <${b} title="Mandats DOJ" actions=${t`<${p} size="sm" icon="gavel" onClick=${()=>a("justice.warrants",{tab:"requests"})}>Ouvrir les mandats</${p}>`}>
        <${P} rows=${r.warrants} empty="Aucun mandat rattaché." onRow=${y=>a("justice.warrants",{id:y.id})} columns=${[{key:"number",label:"Numéro",render:y=>t`<span class="mono">${y.number}</span>`},{key:"target_label",label:"Cible"},{key:"judge_name",label:"Juge"},{key:"expires_at",label:"Expire",render:y=>y.revoked?t`<${x} tone="bad">Révoqué</${x}>`:N(y.expires_at)}]} />
        ${r.warrantRequests&&r.warrantRequests.length?t`<div class="faint" style="margin-top:8px">Demandes : ${r.warrantRequests.map(y=>t`<${x}>${y.number} · ${y.status}</${x}> `)}</div>`:null}
      </${b}>
      <${b} title="Contrôles liés"><${P} rows=${r.controls} empty="Aucun contrôle." onRow=${y=>a("mcca.controls",{id:y.id})} columns=${[{key:"number",label:"PV",render:y=>t`<span class="mono">${y.number}</span>`},{key:"job_label",label:"Entreprise"},{key:"ctrl_type",label:"Type"},{key:"result",label:"Résultat",render:y=>t`<${x} tone=${sn[y.result]}>${y.result}</${x}>`},{key:"at",label:"Date",render:y=>H(y.at)}]} /></${b}>
      ${r.grants&&r.grants.length?t`<${b} title="Autorisations d'accès bancaire"><${P} rows=${r.grants} columns=${[{key:"target_label",label:"Cible"},{key:"judge_name",label:"Juge"},{key:"expires_at",label:"Expire",render:y=>y.revoked?"Révoquée":N(y.expires_at)}]} /></${b}>`:null}
    </div>`:null}
    ${i==="docs"?t`<${b} title="Documents" actions=${t`<${p} size="sm" icon="pen" onClick=${()=>a("mcca.reports",{template:"enquete",prefill:{refType:"investigation",refId:r.id}})}>Rédiger</${p}>`}>
      <${P} rows=${r.documents} empty="Aucun document." onRow=${y=>a("mcca.reports",{id:y.id})} columns=${[{key:"number",label:"Numéro",render:y=>t`<span class="mono">${y.number}</span>`},{key:"title",label:"Titre"},{key:"status",label:"État",render:y=>t`<${G} status=${y.status} map=${an} />`},{key:"author_name",label:"Rédacteur"}]} /></${b}>`:null}
    ${i==="snap"?t`<${sl} inv=${r} open=${a} />`:null}
    ${i==="team"?t`<${al} inv=${r} onChange=${m} />`:null}
    ${c&&(c.kind==="fact"||c.kind==="piece"||c.kind==="entity")?t`<${Zr} inv=${r} kind=${c.kind} onClose=${()=>d(null)} onDone=${()=>{d(null),m()}} />`:null}
    ${c&&c.kind==="task"?t`<${el} inv=${r} onClose=${()=>d(null)} onDone=${()=>{d(null),m()}} />`:null}
    ${c==="warrant"?t`<${tl} inv=${r} onClose=${()=>d(null)} onDone=${()=>{d(null),m()}} />`:null}
    ${c==="edit"?t`<${nl} inv=${r} onClose=${()=>d(null)} onDone=${()=>{d(null),m()}} />`:null}
  </${D}>`;async function f(y){await U("Supprimer cet élément du dossier ?",y.title,{danger:!0,okLabel:"Supprimer"})&&await $(()=>C("mcca.investigations.removeItem",{id:r.id,itemId:y.id}),"Élément supprimé.")&&m()}}function Zr({inv:e,kind:n,onClose:a,onDone:s}){let[i,o]=h({title:"",body:"",url:"",at:Wn(Date.now()),refType:"business",job:"",person:null}),[c,d]=j(),$=(r,m)=>o(u=>({...u,[r]:m})),l=()=>c(()=>C("mcca.investigations.addItem",{id:e.id,kind:n,title:i.title||(n==="entity"?"—":""),body:i.body,url:i.url||void 0,at:i.at,refType:n==="entity"?i.refType==="person"?"person":"business":void 0,refId:n==="entity"?i.refType==="person"?i.person&&i.person.identifier:i.job:void 0}),"Élément ajouté.").then(r=>r&&s());return t`<${I} title=${{fact:"Ajouter un fait",piece:"Ajouter une pièce",entity:"Lier une personne ou une entreprise"}[n]} onClose=${a}
    footer=${t`<${p} onClick=${a}>Annuler</${p}><${p} kind="primary" busy=${d} onClick=${l}>Ajouter</${p}>`}>
    ${n==="entity"?t`<${g} label="Type"><${R} value=${i.refType} onChange=${r=>$("refType",r.currentTarget.value)} options=${[{value:"business",label:"Entreprise"},{value:"person",label:"Personne"}]} /></${g}>
      ${i.refType==="business"?t`<${Se} value=${i.job} onChange=${r=>$("job",r)} />`:t`<${rn} value=${i.person&&i.person.identifier} label=${i.person&&i.person.name} onChange=${r=>$("person",r)} />`}`:null}
    <${g} label=${n==="entity"?"Rôle dans l'affaire":"Intitulé"}><${M} value=${i.title} onInput=${r=>$("title",r.currentTarget.value)} /></${g}>
    <${g} label="Détails"><${K} value=${i.body} onInput=${r=>$("body",r.currentTarget.value)} /></${g}>
    ${n==="piece"?t`<${g} label="Lien (https)" hint="Document partagé, capture, relevé…"><${M} value=${i.url} onInput=${r=>$("url",r.currentTarget.value)} placeholder="https://" /></${g}>`:null}
    <${g} label="Date"><${M} type="datetime-local" value=${i.at} onInput=${r=>$("at",r.currentTarget.value)} /></${g}>
  </${I}>`}function el({inv:e,onClose:n,onDone:a}){let[s,i]=h({title:"",details:"",assignee:"",dueAt:"",priority:"normal"}),[o,c]=j(),d=(l,r)=>i(m=>({...m,[l]:r})),$=e.members.map(l=>l.identifier);return t`<${I} title="Nouvelle tâche d'enquête" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" busy=${c} onClick=${()=>o(()=>C("mcca.tasks.save",{...s,assignee:s.assignee||void 0,dueAt:s.dueAt||void 0,refType:"investigation",refId:e.id}),"Tâche créée.").then(l=>l&&a())}>Créer</${p}>`}>
    <${g} label="Tâche"><${M} value=${s.title} onInput=${l=>d("title",l.currentTarget.value)} placeholder="Ex. : Convoquer le dirigeant" /></${g}>
    <${g} label="Détails"><${K} value=${s.details} onInput=${l=>d("details",l.currentTarget.value)} /></${g}>
    <div class="grid c2">
      <${g} label="Assignée à"><${R} value=${s.assignee} placeholder="— Moi —" onChange=${l=>d("assignee",l.currentTarget.value)} options=${e.members.map(l=>({value:l.identifier,label:l.name}))} /></${g}>
      <${g} label="Échéance"><${M} type="datetime-local" value=${s.dueAt} onInput=${l=>d("dueAt",l.currentTarget.value)} /></${g}>
    </div>
    ${e.confidential?t`<div class="faint" style="font-size:12px">Dossier confidentiel : seuls les membres (${$.length}) peuvent recevoir une tâche.</div>`:null}
  </${I}>`}function tl({inv:e,onClose:n,onDone:a}){let[s,i]=h({reason:"",hours:48,transactions:!0,freeze:!1,reference:e.number,docMode:"none"}),[o,c]=j(),d=($,l)=>i(r=>({...r,[$]:l}));return t`<${I} title="Demander un mandat au DOJ" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" icon="gavel" busy=${c} disabled=${Aa(s)} onClick=${()=>o(()=>C("warrants.request",{targetType:e.target_type,targetId:e.target_id,investigationId:e.id,...s}),"Demande transmise aux magistrats.").then($=>$&&a())}>Transmettre</${p}>`}>
    <div class="alert info">Cible : <b>${e.target_label}</b> — dossier ${e.number}</div>
    <${g} label="Exposé des motifs" hint="20 caractères minimum."><${K} value=${s.reason} onInput=${$=>d("reason",$.currentTarget.value)} /></${g}>
    <${Ca} value=${s} onChange=${$=>i($)} />
    <div class="grid c2">
      <${g} label="Durée (heures)"><${M} type="number" min="1" value=${s.hours} onInput=${$=>d("hours",$.currentTarget.value)} /></${g}>
      <div class="col"><${ne} label="Accès aux transactions" checked=${s.transactions} onChange=${$=>d("transactions",$)} /><${ne} label="Gel des avoirs" checked=${s.freeze} onChange=${$=>d("freeze",$)} /></div>
    </div>
  </${I}>`}function nl({inv:e,onClose:n,onDone:a}){let[s,i]=h({title:e.title,summary:e.summary||"",priority:e.priority,confidential:e.confidential,lead:e.lead_identifier}),[o,c]=j(),d=($,l)=>i(r=>({...r,[$]:l}));return t`<${I} title="Modifier le dossier" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" busy=${c} onClick=${()=>o(()=>C("mcca.investigations.update",{id:e.id,...s}),"Dossier mis à jour.").then($=>$&&a())}>Enregistrer</${p}>`}>
    <${g} label="Intitulé"><${M} value=${s.title} onInput=${$=>d("title",$.currentTarget.value)} /></${g}>
    <${g} label="Résumé"><${K} value=${s.summary} onInput=${$=>d("summary",$.currentTarget.value)} /></${g}>
    <div class="grid c2">
      <${g} label="Priorité"><${R} value=${s.priority} onChange=${$=>d("priority",$.currentTarget.value)} options=${[{value:"low",label:"Basse"},{value:"normal",label:"Normale"},{value:"high",label:"Haute"}]} /></${g}>
      <${g} label="Référent"><${pt} value=${s.lead} onChange=${$=>d("lead",$||e.lead_identifier)} /></${g}>
    </div>
    <${ne} label="Dossier confidentiel" checked=${s.confidential} onChange=${$=>d("confidential",$)} />
  </${I}>`}function al({inv:e,onChange:n}){let[a,s]=h(""),[i,o]=j(),c=(d,$)=>i(()=>C("mcca.investigations.members",{id:e.id,identifier:$,action:d}),d==="remove"?"Membre retiré.":"Membre ajouté.").then(l=>{l&&(s(""),n())});return t`<${b} title="Équipe d'enquête">
    <${P} rows=${e.members} columns=${[{key:"name",label:"Agent",render:d=>t`${d.name} ${d.identifier===e.lead_identifier?t`<${x} tone="gold">Référent</${x}>`:null}`},{key:"created_at",label:"Depuis",render:d=>H(d.created_at)},{key:"x",label:"",render:d=>e.canEdit&&d.identifier!==e.lead_identifier?t`<${p} size="sm" kind="ghost" icon="x" onClick=${()=>c("remove",d.identifier)} />`:null}]} />
    ${e.canEdit?t`<div class="row" style="margin-top:10px"><div class="grow"><${pt} value=${a} onChange=${s} exclude=${e.members.map(d=>d.identifier)} placeholder="Ajouter un co-enquêteur…" /></div>
      <${p} busy=${o} disabled=${!a} icon="plus" onClick=${()=>c("add",a)}>Ajouter</${p}></div>`:null}
  </${b}>`}function sl({inv:e,open:n}){let a=T(e.hasAnalyzer?"analyzer.snapshots.forInvestigation":null,{investigationId:e.id},[e.id]);return e.hasAnalyzer?t`<${b} title="Instantanés figés de l'analyseur" actions=${t`<${p} size="sm" icon="chart" onClick=${()=>n("mcca.analyzer",{investigationId:e.id})}>Ouvrir l'analyseur</${p}>`}>
    ${a.error?t`<div class="alert warn">${a.error}</div>`:t`<${_} state=${a}>${s=>t`<${P} rows=${s} empty="Aucun instantané." columns=${[{key:"title",label:"Instantané"},{key:"target_label",label:"Cible"},{key:"author_name",label:"Par"},{key:"created_at",label:"Date",render:i=>N(i.created_at)},{key:"hash",label:"Empreinte",render:i=>t`<code class="mono">${String(i.hash||"").slice(0,12)}</code>`}]} />`}</${_}>`}
  </${b}>`:t`<${b}><${F} text="Analyseur financier indisponible." /></${b}>`}var qt=`.paper{position:relative}.paper .meta{display:flex;justify-content:space-between;font-size:12px;color:#33465F;margin-bottom:14px}
.paper .sign{margin-top:30px;border-top:1px solid #9AA5B4;padding-top:10px;font-size:12.5px}.paper .sign .who{font-weight:700}.paper .sign .code{font-family:var(--font-mono);font-size:11px;color:#52647D}
.paper .wm{position:absolute;top:40%;left:0;right:0;text-align:center;font-size:72px;color:rgba(239,68,68,.12);transform:rotate(-24deg);pointer-events:none;font-weight:700}
.paper blockquote{border-left:3px solid #C5A059;margin:8px 0;padding:4px 12px;color:#33465F;font-style:italic}
.rte-bar{display:flex;flex-wrap:wrap;gap:2px;padding:6px;border:1px solid var(--line-strong);border-bottom:0;border-radius:var(--radius) var(--radius) 0 0;background:var(--panel-2);position:sticky;top:0;z-index:2}
.rte-bar button{background:none;border:1px solid transparent;color:var(--text);height:28px;min-width:28px;padding:0 6px;border-radius:5px;cursor:pointer;font-weight:700;font-size:12.5px;display:inline-flex;align-items:center;justify-content:center}
.rte-bar button:hover{background:rgba(255,255,255,.08);border-color:var(--line)}.rte-bar .sep{width:1px;background:var(--line-strong);margin:3px 4px}
.rte{min-height:380px;border:1px solid var(--line-strong);border-radius:0 0 var(--radius) var(--radius);outline:none}
.rte.paper{max-width:none;border-radius:0 0 var(--radius) var(--radius);box-shadow:none;padding:26px 32px}.rte:focus{border-color:var(--gold)}`,Li=(e,n=null)=>{try{document.execCommand(e,!1,n)}catch{}};function Oa({initial:e="",onChange:n,docKey:a}){let s=xe(null),[i,o]=h(!1),c=xe(null);V(()=>{s.current&&(s.current.innerHTML=e||"<p><br></p>")},[a]);let d=()=>n&&s.current&&n(s.current.innerHTML),$=()=>{let y=window.getSelection();y&&y.rangeCount&&(c.current=y.getRangeAt(0))},l=()=>{let y=window.getSelection();c.current&&y&&(y.removeAllRanges(),y.addRange(c.current))},r=(y,w)=>A=>{A.preventDefault(),s.current.focus(),Li(y,w),d()},m=y=>{s.current.focus(),l(),Li("insertHTML",y),d()},u=y=>{y.preventDefault();let w=3,A=3,z=q=>`<tr>${Array.from({length:A},()=>q).join("")}</tr>`;m(`<table><tbody>${z("<th>Titre</th>")}${Array.from({length:w-1},()=>z("<td>&nbsp;</td>")).join("")}</tbody></table><p><br></p>`)},v=y=>{y.preventDefault();let w=window.getSelection(),A=w&&w.anchorNode,z=A&&(A.nodeType===1?A:A.parentElement),q=z&&s.current.contains(z)?z.closest("tr"):null;if(!q)return;let S=document.createElement("tr");for(let B=0;B<q.children.length;B++){let Q=document.createElement("td");Q.innerHTML="&nbsp;",S.appendChild(Q)}q.after(S),d()},f=(y,w,A)=>t`<button type="button" title=${y} onMouseDown=${w}>${A}</button>`;return t`<div>
    <style>${qt}</style>
    <div class="rte-bar">
      ${f("Paragraphe",r("formatBlock","<p>"),"¶")}${f("Titre 1",r("formatBlock","<h2>"),"H1")}${f("Titre 2",r("formatBlock","<h3>"),"H2")}${f("Titre 3",r("formatBlock","<h4>"),"H3")}
      <span class="sep"></span>
      ${f("Gras",r("bold"),t`<b>G</b>`)}${f("Italique",r("italic"),t`<i>I</i>`)}${f("Souligné",r("underline"),t`<u>S</u>`)}${f("Barré",r("strikeThrough"),t`<s>B</s>`)}
      <span class="sep"></span>
      ${f("Liste à puces",r("insertUnorderedList"),"•")}${f("Liste numérotée",r("insertOrderedList"),"1.")}${f("Citation",r("formatBlock","<blockquote>"),"❝")}
      ${f("Tableau",u,t`<${X} name="grid" size=${15} />`)}${f("Ajouter une ligne au tableau",v,"+▤")}${f("Ligne de séparation",r("insertHorizontalRule"),"—")}
      <span class="sep"></span>
      ${f("Aligner à gauche",r("justifyLeft"),"⇤")}${f("Centrer",r("justifyCenter"),"↔")}${f("Aligner à droite",r("justifyRight"),"⇥")}${f("Justifier",r("justifyFull"),"≡")}
      <span class="sep"></span>
      ${f("Insérer un article de loi",y=>{y.preventDefault(),$(),o(!0)},t`<${X} name="scale" size=${15} />`)}
      ${f("Annuler",r("undo"),"↶")}${f("Rétablir",r("redo"),"↷")}${f("Effacer la mise en forme",r("removeFormat"),"⌫")}
    </div>
    <div ref=${s} class="rte paper" contentEditable="true" spellcheck="true" onInput=${d} onBlur=${()=>{$(),d()}} onKeyUp=${$} onMouseUp=${$}></div>
    ${i?t`<${il} onClose=${()=>o(!1)} onPick=${y=>{o(!1),m(`<blockquote>Art. ${Ni(y.article)} — ${Ni(y.text)}</blockquote><p><br></p>`)}} />`:null}
  </div>`}var Ni=e=>String(e??"").replace(/[&<>"']/g,n=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[n]);function il({onClose:e,onPick:n}){let[a,s]=h(""),i=T("mcca.legal",{q:a},[a]);return t`<${I} title="Insérer un article de loi" onClose=${e}>
    <${se} value=${a} onInput=${s} placeholder="Article, mot-clé…" />
    <${_} state=${i}>${o=>t`<div class="list" style="max-height:50vh;overflow:auto">${o.legal.map(c=>t`<div class="item" onClick=${()=>n(c)}><b class="gold">Art. ${c.article}</b> — ${c.text}</div>`)}</div>`}</${_}>
  </${I}>`}function Pi({params:e={},open:n}){let[a,s]=h(e.id||null),[i,o]=h(null),[c,d]=h("mine"),[$,l]=h(""),[r,m]=h(!1),u=oe(),v=xe("");V(()=>{let w=JSON.stringify(e);v.current!==w&&(v.current=w,e.id&&s(e.id),(e.template||e.prefill)&&o({template:e.template||"libre",...e.prefill||{},job:e.job||e.prefill&&e.prefill.job||""}))},[JSON.stringify(e)]);let f={mine:{mine:!0},review:{toReview:!0},all:{},signed:{status:"signed"}}[c],y=T(a?null:"mcca.reports.list",{...f,q:$},[c,$,a]);return a?t`<${rl} id=${a} open=${n} onBack=${()=>s(null)} />`:t`<${D} title="Rédaction" sub="Rapports, procès-verbaux, courriers officiels — brouillon, relecture par un 2ᵉ agent, signature."
    actions=${t`<${se} value=${$} onInput=${l} placeholder="Numéro, titre, entreprise…" />
      ${le(u.role,"mcca.manage")?t`<${p} icon="settings" onClick=${()=>m(!0)}>Modèles</${p}>`:null}
      <${p} kind="primary" icon="plus" onClick=${()=>o({template:"libre"})}>Nouveau document</${p}>`}>
    <${te} value=${c} onChange=${d} tabs=${[{id:"mine",label:"Mes documents"},{id:"review",label:"À relire"},{id:"signed",label:"Signés"},{id:"all",label:"Tous"}]} />
    <${b} flush><${_} state=${y}>${w=>t`<${P} rows=${w} onRow=${A=>s(A.id)} empty="Aucun document." maxHeight=${560} columns=${[{key:"number",label:"Numéro",render:A=>t`<span class="mono">${A.number}</span>`,width:"130px"},{key:"title",label:"Titre",render:A=>t`<div>${A.title}</div><div class="faint" style="font-size:11.5px">${[A.job_label,A.ref_label].filter(Boolean).join(" · ")}</div>`},{key:"status",label:"État",render:A=>t`<${G} status=${A.status} map=${an} />`},{key:"author_name",label:"Rédacteur"},{key:"updated_at",label:"Modifié",render:A=>pe(A.updated_at)}]} />`}</${_}></${b}>
    ${i?t`<${ol} initial=${i} onClose=${()=>o(null)} onCreated=${w=>{o(null),s(w.id)}} />`:null}
    ${r?t`<${pl} onClose=${()=>m(!1)} />`:null}
  </${D}>`}function ol({initial:e,onClose:n,onCreated:a}){let s=T("mcca.reports.templates",{},[]),[i,o]=h({template:e.template||"libre",job:e.job||"",title:e.title||"",motif:"",montant:"",echeance:""}),[c,d]=h(null),[$,l]=j(),r=(u,v)=>o(f=>({...f,[u]:v})),m=()=>({template:i.template,job:i.job||void 0,title:i.title||void 0,html:e.html||void 0,refType:e.refType||void 0,refId:e.refId||void 0,extra:{motif:i.motif,montant:i.montant,echeance:i.echeance}});return t`<${I} wide title="Nouveau document" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
      <${p} icon="eye" busy=${l} onClick=${()=>$(async()=>d(await C("mcca.reports.preview",m())))}>Aperçu</${p}>
      <${p} kind="primary" icon="pen" busy=${l} onClick=${()=>$(()=>C("mcca.reports.create",m()),"Brouillon créé.").then(u=>u&&a(u))}>Créer le brouillon</${p}>`}>
    <${_} state=${s}>${u=>{let v={};for(let f of u.templates)(v[f.category]=v[f.category]||[]).push(f);return t`<div class="grid c2">
        <${g} label="Modèle"><select class="select" value=${i.template} onChange=${f=>r("template",f.currentTarget.value)}>
          ${Object.entries(v).map(([f,y])=>t`<optgroup label=${u.categories[f]||f}>${y.map(w=>t`<option value=${w.key}>${w.label}${w.custom?" ★":""}</option>`)}</optgroup>`)}
        </select></${g}>
        <${g} label="Entreprise concernée" hint="Remplit {{entreprise}}, {{dirigeant}}, chiffres de la semaine…"><${Se} value=${i.job} onChange=${f=>r("job",f)} placeholder="— Aucune —" /></${g}>
        <${g} label="Titre (facultatif)"><${M} value=${i.title} onInput=${f=>r("title",f.currentTarget.value)} placeholder="Titre du modèle par défaut" /></${g}>
        <${g} label="Motif / objet"><${M} value=${i.motif} onInput=${f=>r("motif",f.currentTarget.value)} /></${g}>
        <${g} label="Montant ($)"><${M} inputmode="numeric" value=${i.montant} onInput=${f=>r("montant",f.currentTarget.value)} /></${g}>
        <${g} label="Échéance"><${M} type="date" value=${i.echeance} onInput=${f=>r("echeance",f.currentTarget.value)} /></${g}>
      </div>
      ${e.refType?t`<div class="alert info">Rattaché à : <b>${e.refType}</b>${e.html?" — contenu pré-rempli fourni.":""}</div>`:null}
      <details><summary class="muted" style="cursor:pointer">Variables disponibles</summary><div class="row wrap" style="gap:5px;margin-top:8px">${u.variables.map(f=>t`<span title=${f.label}><code class="mono gold">{{${f.key}}}</code></span>`)}</div></details>
      ${c?t`<style>${qt}</style><div class="paper"><h1 style="font-size:19px">${c.title}</h1><div dangerouslySetInnerHTML=${{__html:c.html}}></div></div>`:null}`}}</${_}>
  </${I}>`}function rl({id:e,onBack:n,open:a}){let s=T("mcca.reports.get",{id:e},[e]),[i,o]=h("edit"),[c,d]=h(null),[$,l]=h(null),[r,m]=j(),u=oe(),v=s.data;if(V(()=>{v&&(d({title:v.title,html:v.html}),o(v.canEdit?"edit":"paper"))},[v&&v.id,v&&v.version,v&&v.status]),!v)return t`<${D} title="Document"><${_} state=${s}>${()=>null}</${_}></${D}>`;let f=c&&(c.title!==v.title||c.html!==v.html),y=async(q,S={},B)=>{let Q=await r(()=>C(q,{id:v.id,...S}),B);return Q&&s.reload(),Q},w=()=>y("mcca.reports.save",{title:c.title,html:c.html},"Brouillon enregistré."),A=async q=>{f&&!await w()||q()},z=async()=>{let q=await r(()=>C("mcca.reports.pdf",{id:v.id}));q&&(q.pdf?Si(q.pdf,q.filename,q.mime):l({kind:"print",html:q.html}))};return t`<${D} title=${t`<span class="mono gold" style="font-size:15px">${v.number}</span> ${v.title}`}
    sub=${t`<span class="row wrap" style="gap:6px"><${G} status=${v.status} map=${an} />
      <span>v${v.version} · ${v.author_name}</span>${v.reviewer_name?t`<span>· relecture : ${v.reviewer_name}</span>`:null}
      ${v.job_label?t`<${x} tone="info">${v.job_label}</${x}>`:null}${v.ref_label?t`<${x}>${v.ref_label}</${x}>`:null}
      ${v.public?null:t`<${x} tone="warn">Interne</${x}>`}${v.sent_at?t`<${x} tone="ok">Envoyé ${pe(v.sent_at)}</${x}>`:null}</span>`}
    actions=${t`<${p} kind="ghost" icon="back" onClick=${n}>Liste</${p}>
      ${v.canEdit?t`<${p} kind=${f?"primary":""} icon="check" busy=${m} disabled=${!f} onClick=${w}>Enregistrer</${p}>`:null}
      ${v.canRequestReview?t`<${p} icon="send" onClick=${()=>A(()=>l({kind:"review"}))}>Soumettre à relecture</${p}>`:null}
      ${v.canReview?t`<${p} kind="primary" icon="check" onClick=${()=>l({kind:"decide"})}>Relire</${p}>`:null}
      ${v.canSign?t`<${p} kind="primary" icon="seal" busy=${m} onClick=${()=>A(async()=>{await U("Signer le document ?","La signature enregistre votre nom, votre grade et l'horodatage, puis verrouille définitivement le document.",{okLabel:"Signer"})&&y("mcca.reports.sign",{},"Document signé.")})}>Signer</${p}>`:null}
      <${p} icon=${u.device==="web"?"download":"print"} busy=${m} onClick=${()=>A(z)}>${u.device==="web"?"PDF":"Imprimer"}</${p}>
      ${v.canSend?t`<${p} icon="mail" onClick=${()=>l({kind:"send"})}>Envoyer</${p}>`:null}
      ${v.status==="signed"&&v.public&&v.ref_type!=="investigation"?t`<${Ie} kind="document" refId=${v.id} />`:null}
      <${p} icon="link" onClick=${()=>l({kind:"attach"})}>Rattacher</${p}>
      <${p} icon="clock" onClick=${()=>l({kind:"versions"})}>Versions</${p}>
      ${v.canDelete?t`<${p} kind="danger" icon="trash" onClick=${async()=>{await U("Supprimer ce document ?","",{danger:!0,okLabel:"Supprimer"})&&await r(()=>C("mcca.reports.delete",{id:v.id}),"Document supprimé.")&&n()}} />`:null}`}>
    ${v.review_note?t`<div class=${v.status==="draft"?"alert warn":"alert info"}><b>Relecture${v.reviewer_name?" — "+v.reviewer_name:""} :</b> ${v.review_note}</div>`:null}
    ${v.status==="signed"?t`<div class="alert ok">Signé par <b>${v.signed_name}</b>${v.signed_grade?", "+v.signed_grade:""} le ${N(v.signed_at)} — document verrouillé. Code d'intégrité <code class="mono">${v.integrity}</code>.</div>`:null}
    ${v.status==="review"&&!v.canReview?t`<div class="alert info">En attente de relecture par ${v.reviewer_name||"un autre agent"}.</div>`:null}
    ${v.canEdit?t`<${te} value=${i} onChange=${o} tabs=${[{id:"edit",label:"Rédaction"},{id:"paper",label:"Aperçu officiel"}]} />`:null}
    ${i==="edit"&&v.canEdit&&c?t`<div class="col">
        <${g} label="Titre"><${M} value=${c.title} onInput=${q=>d({...c,title:q.currentTarget.value})} /></${g}>
        <${Oa} docKey=${`${v.id}:${v.version}`} initial=${v.html} onChange=${q=>d(S=>({...S,html:q}))} />
      </div>`:t`<div style="background:var(--bg-2);padding:16px;border-radius:8px"><style>${qt}</style><${qa} markup=${v.paper} /></div>`}
    ${$&&$.kind==="print"?t`<${Ti} html=${$.html} onClose=${()=>l(null)} />`:null}
    ${$&&$.kind==="review"?t`<${ll} doc=${v} onClose=${()=>l(null)} onDone=${()=>{l(null),s.reload()}} />`:null}
    ${$&&$.kind==="decide"?t`<${cl} doc=${v} onClose=${()=>l(null)} onDone=${()=>{l(null),s.reload()}} />`:null}
    ${$&&$.kind==="send"?t`<${dl} doc=${v} onClose=${()=>l(null)} onDone=${()=>{l(null),s.reload()}} />`:null}
    ${$&&$.kind==="attach"?t`<${ul} doc=${v} open=${a} onClose=${()=>l(null)} onDone=${()=>{l(null),s.reload()}} />`:null}
    ${$&&$.kind==="versions"?t`<${$l} doc=${v} onClose=${()=>l(null)} onRestored=${()=>{l(null),s.reload()}} />`:null}
  </${D}>`}function ll({doc:e,onClose:n,onDone:a}){let[s,i]=h(""),[o,c]=j();return t`<${I} title="Soumettre à relecture" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" busy=${c} onClick=${()=>o(()=>C("mcca.reports.requestReview",{id:e.id,reviewer:s||void 0}),"Document soumis à relecture.").then(d=>d&&a())}>Soumettre</${p}>`}>
    <div class="muted">Un 2ᵉ agent doit relire et approuver le document avant sa signature. Sans relecteur désigné, n'importe quel agent habilité peut le relire.</div>
    <${g} label="Relecteur (facultatif)"><${pt} value=${s} onChange=${i} exclude=${[e.author_identifier]} placeholder="— Tout agent habilité —" /></${g}>
  </${I}>`}function cl({doc:e,onClose:n,onDone:a}){let[s,i]=h(""),[o,c]=j(),d=$=>o(()=>C("mcca.reports.review",{id:e.id,decision:$,note:s}),$==="approve"?"Document approuvé.":"Document renvoyé au rédacteur.").then(l=>l&&a());return t`<${I} wide title=${`Relecture — ${e.number}`} onClose=${n} footer=${t`<${p} onClick=${n}>Fermer</${p}>
    <${p} kind="danger" busy=${c} disabled=${s.trim().length<3} onClick=${()=>d("reject")}>Renvoyer en brouillon</${p}>
    <${p} kind="primary" busy=${c} onClick=${()=>d("approve")}>Approuver</${p}>`}>
    <div style="max-height:46vh;overflow:auto;background:var(--bg-2);padding:12px;border-radius:8px"><style>${qt}</style><${qa} markup=${e.paper} /></div>
    <${g} label="Remarques" hint="Obligatoires pour un renvoi."><${K} value=${s} onInput=${$=>i($.currentTarget.value)} /></${g}>
  </${I}>`}function dl({doc:e,onClose:n,onDone:a}){let[s,i]=h(e.job||""),[o,c]=j();return t`<${I} title="Envoyer à une entreprise" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" icon="send" busy=${c} disabled=${!s} onClick=${()=>o(()=>C("mcca.reports.send",{id:e.id,job:s}),"Document envoyé à l'entreprise.").then(d=>d&&a())}>Envoyer</${p}>`}>
    <div class="muted">Le document signé est déposé dans l'Espace entreprise (documents reçus) et la direction est notifiée.</div>
    <${g} label="Entreprise destinataire"><${Se} value=${s} onChange=${i} /></${g}>
  </${I}>`}function ul({doc:e,onClose:n,onDone:a}){let[s,i]=h("investigation"),[o,c]=h(""),d=T(s==="investigation"?"mcca.investigations.options":null,{},[s]),[$,l]=j();return t`<${I} title="Rattacher le document" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" busy=${l} disabled=${!o} onClick=${()=>$(()=>C("mcca.reports.attach",{id:e.id,refType:s,refId:o}),"Document rattaché.").then(r=>r&&a())}>Rattacher</${p}>`}>
    <${g} label="Rattacher à"><${R} value=${s} onChange=${r=>{i(r.currentTarget.value),c("")}} options=${[{value:"investigation",label:"Un dossier d'enquête"},{value:"case",label:"Un dossier citoyen (identifiant)"}]} /></${g}>
    ${s==="investigation"?t`<${g} label="Enquête" hint="Un document rattaché à une enquête devient interne (jamais transmis ni projeté)."><${R} value=${o} placeholder="Choisir…" onChange=${r=>c(r.currentTarget.value)}
          options=${(d.data||[]).map(r=>({value:r.id,label:`${r.number} — ${r.title}`}))} /></${g}>`:t`<${g} label="Identifiant du dossier citoyen"><${M} value=${o} onInput=${r=>c(r.currentTarget.value.trim())} /></${g}>`}
  </${I}>`}function $l({doc:e,onClose:n,onRestored:a}){let[s,i]=h(null),o=T(s?"mcca.reports.version":null,{id:e.id,version:s},[s]),[c,d]=j();return t`<${I} wide title=${`Versions — ${e.number}`} onClose=${n}>
    <div class="split" style="grid-template-columns:minmax(220px,280px) 1fr">
      <div class="list card flush">${e.versions.map($=>t`<div class=${"item"+(s===$.version?" on":"")} onClick=${()=>i($.version)}>
        <b>v${$.version}</b> <span class="muted">${$.note}</span><div class="faint" style="font-size:11.5px">${$.author_name} · ${N($.created_at)}</div></div>`)}</div>
      <div>${s?t`<${_} state=${o}>${$=>t`<div class="col">
        ${e.canEdit&&$.version!==e.version?t`<div class="row end"><${p} busy=${d} icon="refresh" onClick=${()=>c(()=>C("mcca.reports.restore",{id:e.id,version:$.version}),"Version restaurée.").then(l=>l&&a())}>Restaurer cette version</${p}></div>`:null}
        <style>${qt}</style><div class="paper" style="max-height:52vh;overflow:auto"><h1 style="font-size:18px">${$.title}</h1><div dangerouslySetInnerHTML=${{__html:$.html}}></div></div></div>`}</${_}>`:t`<${F} text="Choisissez une version." />`}</div>
    </div>
  </${I}>`}function pl({onClose:e}){let n=T("mcca.reports.templates",{},[]),[a,s]=h(null),[i,o]=j();return a?t`<${I} wide title=${a.isNew?"Nouveau modèle":`Modèle — ${a.label}`} onClose=${()=>s(null)} footer=${t`
      ${!a.isNew&&a.custom?t`<${p} kind="danger" busy=${o} onClick=${()=>i(()=>C("mcca.reports.templates.reset",{key:a.key}),"Modèle remis par défaut.").then(()=>{s(null),n.reload()})}>Remettre par défaut</${p}>`:null}
      <${p} onClick=${()=>s(null)}>Annuler</${p}>
      <${p} kind="primary" busy=${o} onClick=${()=>i(()=>C("mcca.reports.templates.save",a),"Modèle enregistré.").then(c=>{c&&(s(null),n.reload())})}>Enregistrer</${p}>`}>
      <div class="grid c3">
        <${g} label="Clé"><${M} value=${a.key} disabled=${!a.isNew} onInput=${c=>s({...a,key:c.currentTarget.value})} /></${g}>
        <${g} label="Nom"><${M} value=${a.label} onInput=${c=>s({...a,label:c.currentTarget.value})} /></${g}>
        <${g} label="Catégorie"><${R} value=${a.category} onChange=${c=>s({...a,category:c.currentTarget.value})} options=${Object.entries(n.data.categories).map(([c,d])=>({value:c,label:d}))} /></${g}>
      </div>
      <${g} label="Titre par défaut (variables acceptées)"><${M} value=${a.title} onInput=${c=>s({...a,title:c.currentTarget.value})} /></${g}>
      <${ne} label="Modèle actif" checked=${a.active!==!1} onChange=${c=>s({...a,active:c})} />
      <${Oa} docKey=${a.key+(a.isNew?":new":"")} initial=${a.body} onChange=${c=>s(d=>({...d,body:c}))} />
      <div class="faint" style="font-size:12px">Variables : ${n.data.variables.map(c=>`{{${c.key}}}`).join(" ")}</div>
    </${I}>`:t`<${I} wide title="Modèles de documents" onClose=${e} footer=${t`<${p} kind="primary" icon="plus" onClick=${()=>s({isNew:!0,key:"",label:"",category:"courrier",title:"",body:"<p></p>",active:!0})}>Nouveau modèle</${p}>`}>
    <${_} state=${n}>${c=>t`<${P} rows=${c.templates} rowKey="key" onRow=${d=>s({...d,active:!0})} columns=${[{key:"label",label:"Modèle",render:d=>t`${d.label} ${d.custom?t`<${x} tone="gold">personnalisé</${x}>`:null}`},{key:"category",label:"Catégorie",render:d=>c.categories[d.category]||d.category},{key:"public",label:"Diffusion",render:d=>d.public?t`<${x} tone="info">Transmissible</${x}>`:t`<${x}>Interne</${x}>`}]} />`}</${_}>
  </${I}>`}function ml({ref:e,onClose:n,onSaved:a}){let[s,i]=h({kind:"fin",job:"",ctrlType:e.ctrlTypes[0]||"",result:e.results[0]||"",notes:"",checks:{},manquements:[],conflict:!1,activite:"",lieu:"",constats:"",observations:"",suite:1,nextDays:0}),[o,c]=j(),d=r=>m=>i({...s,[r]:m&&m.currentTarget?m.currentTarget.type==="checkbox"?m.currentTarget.checked:m.currentTarget.value:m}),$=()=>o(()=>C("mcca.controls.save",s),"Contrôle enregistré.").then(r=>r&&a(r)),l=r=>i({...s,manquements:s.manquements.includes(r)?s.manquements.filter(m=>m!==r):[...s.manquements,r]});return t`<${I} wide title="Nouveau contrôle" onClose=${n} footer=${t`<${p} kind="primary" busy=${c} disabled=${!s.job} onClick=${$}>Enregistrer le PV</${p}>`}>
    <div class="grid c3">
      <${g} label="Type"><${R} value=${s.kind} onChange=${d("kind")} options=${[{value:"fin",label:"Financier"},{value:"hyg",label:"Hygiène et sécurité"}]} /></${g}>
      <${g} label="Entreprise"><${Se} value=${s.job} onChange=${d("job")} required /></${g}>
      <${g} label="Résultat"><${R} value=${s.result} onChange=${d("result")} options=${e.results} /></${g}>
    </div>
    ${s.kind==="fin"?t`
      <${g} label="Nature du contrôle"><${R} value=${s.ctrlType} onChange=${d("ctrlType")} options=${e.ctrlTypes} /></${g}>
      <${b} title="Points de contrôle">${e.checks.map(r=>t`<div class="row between" style="margin-bottom:6px"><span>${r.label}</span>
        <${R} value=${s.checks[r.id]||"na"} onChange=${m=>i({...s,checks:{...s.checks,[r.id]:m.currentTarget.value}})} options=${[{value:"ok",label:"Conforme"},{value:"ko",label:"Non conforme"},{value:"na",label:"N/A"}]} /></div>`)}</${b}>
      <${b} title="Manquements constatés">${e.manquements.map(r=>t`<${ne} label=${`${r.article} — ${r.label}`} checked=${s.manquements.includes(r.article)} onChange=${()=>l(r.article)} />`)}</${b}>
    `:t`
      <${ne} label="J'atteste l'absence de conflit d'intérêts" checked=${s.conflict} onChange=${r=>i({...s,conflict:r})} />
      <div class="grid c2">
        <${g} label="Activité"><${R} value=${s.activite} placeholder="—" onChange=${d("activite")} options=${e.hygiene.activities||[]} /></${g}>
        <${g} label="Lieu"><${M} value=${s.lieu} onInput=${d("lieu")} /></${g}>
      </div>
      <${g} label="Constats"><${K} value=${s.constats} onInput=${d("constats")} /></${g}>
      <${g} label="Suite donnée"><${R} value=${s.suite} onChange=${r=>i({...s,suite:Number(r.currentTarget.value)})} options=${(e.hygiene.suites||[]).map((r,m)=>({value:m+1,label:typeof r=="string"?r:r.label}))} /></${g}>
      <${g} label="Observations"><${K} value=${s.observations} onInput=${d("observations")} /></${g}>
    `}
    <div class="grid c2">
      <${g} label="Notes"><${K} value=${s.notes} onInput=${d("notes")} /></${g}>
      <${g} label="Contre-visite dans (jours, 0 = aucune)"><${M} type="number" min="0" max="90" value=${s.nextDays} onInput=${d("nextDays")} /></${g}>
    </div>
  </${I}>`}function vl({open:e}){let n=T("mcca.controls.ref",{},[]),a=T("mcca.controls.list",{},[]),[s,i]=h(!1),[o,c]=h(null),d=oe();return t`<${b} title="Contrôles" actions=${le(d.role,"mcca.controls")&&n.data?t`<${p} icon="plus" onClick=${()=>i(!0)}>Nouveau contrôle</${p}>`:null}>
    <${_} state=${a}>${$=>t`<${P} onRow=${l=>c(l.id)} columns=${[{key:"number",label:"N°"},{key:"job_label",label:"Entreprise"},{key:"ctrl_type",label:"Type"},{key:"result",label:"Résultat",render:l=>t`<${x} tone=${sn[l.result]||""}>${l.result}</${x}>`},{key:"agent_name",label:"Agent"},{key:"at",label:"Date",render:l=>N(l.at||l.created_at)}]} rows=${$} empty="Aucun contrôle." />`}</${_}>
    ${s?t`<${ml} ref=${n.data} onClose=${()=>i(!1)} onSaved=${()=>{i(!1),a.reload()}} />`:null}
    ${o?t`<${bl} id=${o} onClose=${()=>c(null)} open=${e} />`:null}
  </${b}>`}function bl({id:e,onClose:n,open:a}){let s=T("mcca.controls.get",{id:e},[e]);return t`<${I} wide title="Procès-verbal de contrôle" onClose=${n}>
    <${_} state=${s}>${i=>t`<div>
      <${ae} items=${[["N°",i.number],["Entreprise",i.job_label],["Type",i.ctrl_type],["Résultat",i.result],["Agent",i.agent_name],["Date",N(i.at||i.created_at)]]} />
      ${i.data&&i.data.manquements&&i.data.manquements.length?t`<p><b>Manquements :</b> ${i.data.manquements.join(", ")}</p>`:null}
      ${i.data&&i.data.notes?t`<p style="white-space:pre-wrap">${i.data.notes}</p>`:null}
      ${i.data&&i.data.constats?t`<p style="white-space:pre-wrap"><b>Constats :</b> ${i.data.constats}</p>`:null}
      <div class="row"><${p} onClick=${()=>a&&a("mcca.reports",{template:"controle",prefill:{controlId:i.id,job:i.job}})}>Rédiger un rapport</${p}></div>
    </div>`}</${_}>
  </${I}>`}function gl(){let e=T("mcca.notices.list",{},[]),[n,a]=h(null),[s,i]=j(),o=oe(),c=async(l,r)=>{let m=await U(r==="done"?"Mise en demeure respectée ?":"Mise en demeure non respectée ?","",{input:"Commentaire (optionnel)"});m===!1||m===null||s(()=>C("mcca.notices.close",{id:l.id,state:r,note:typeof m=="string"?m:""}),"Mise à jour.").then(e.reload)},d=()=>s(()=>C("mcca.notices.create",n),"Mise en demeure émise.").then(l=>{l&&(a(null),e.reload())}),$=le(o.role,"mcca.controls");return t`<${b} title="Mises en demeure" actions=${$?t`<${p} icon="plus" onClick=${()=>a({job:"",motif:"",days:""})}>Nouvelle</${p}>`:null}>
    <${_} state=${e}>${l=>t`<${P} columns=${[{key:"number",label:"N°"},{key:"job_label",label:"Entreprise"},{key:"motif",label:"Motif"},{key:"due_at",label:"Échéance",render:r=>t`${H(r.due_at)} ${r.overdue?t`<${x} tone="bad">Dépassée</${x}>`:null}`},{key:"state",label:"État",render:r=>t`<${G} status=${r.state} map=${La} />`},{key:"x",label:"",render:r=>r.state==="open"&&$?t`<div class="row"><${p} size="sm" onClick=${()=>c(r,"done")}>Respectée</${p}><${p} size="sm" kind="danger" onClick=${()=>c(r,"failed")}>Non respectée</${p}></div>`:null}]} rows=${l} empty="Aucune mise en demeure." />`}</${_}>
    ${n?t`<${I} title="Mise en demeure" onClose=${()=>a(null)} footer=${t`<${p} kind="primary" busy=${i} disabled=${!n.job||!n.motif} onClick=${d}>Émettre</${p}>`}>
      <${g} label="Entreprise"><${Se} value=${n.job} onChange=${l=>a({...n,job:l})} /></${g}>
      <${g} label="Motif"><${K} value=${n.motif} onInput=${l=>a({...n,motif:l.currentTarget.value})} /></${g}>
      <${g} label="Délai (jours)" hint="Vide = délai par défaut"><${M} type="number" min="1" max="30" value=${n.days} onInput=${l=>a({...n,days:l.currentTarget.value})} /></${g}>
    </${I}>`:null}
  </${b}>`}function fl(){let[e,n]=h("all"),a=T("mcca.sanctions.list",{status:e},[e]),[s,i]=h(null),[o,c]=j(),d=oe(),$=le(d.role,"mcca.taxWaive"),l=async(u,v)=>{let f=await U(v==="validate"?`Valider l'amende ${u.number} (${k(u.amount)}) ?`:`Annuler l'amende ${u.number} ?`,"",{danger:v==="cancel",input:"Commentaire (optionnel)"});f===!1||f===null||o(()=>C("mcca.sanctions.decide",{id:u.id,action:v,note:typeof f=="string"?f:""}),"Décision enregistrée.").then(a.reload)},r=async u=>{await U(`Marquer ${u.number} comme payée hors système ?`)&&o(()=>C("mcca.sanctions.markPaid",{id:u.id}),"Amende soldée.").then(a.reload)},m=()=>o(()=>C("mcca.sanctions.create",s),"Amende proposée.").then(u=>{u&&(i(null),a.reload())});return t`<${b} title="Amendes" actions=${t`<${R} value=${e} onChange=${u=>n(u.currentTarget.value)} options=${[{value:"all",label:"Toutes"},...Object.entries(Jn).map(([u,[v]])=>({value:u,label:v}))]} />
      ${le(d.role,"mcca.controls")?t`<${p} icon="plus" onClick=${()=>i({job:"",motif:"",amount:""})}>Proposer</${p}>`:null}`}>
    <${_} state=${a}>${u=>t`<${P} columns=${[{key:"number",label:"N°"},{key:"job_label",label:"Entreprise"},{key:"motif",label:"Motif"},{key:"amount",label:"Montant",num:!0,render:v=>k(v.amount)},{key:"status",label:"Statut",render:v=>t`<${G} status=${v.status} map=${Jn} /> ${v.late?t`<${x} tone="bad">Retard</${x}>`:null}`},{key:"x",label:"",render:v=>$?t`<div class="row">
        ${v.status==="proposed"?t`<${p} size="sm" kind="primary" onClick=${()=>l(v,"validate")}>Valider</${p}>`:null}
        ${v.status==="validated"?t`<${p} size="sm" onClick=${()=>r(v)}>Payée</${p}>`:null}
        ${["proposed","validated"].includes(v.status)?t`<${p} size="sm" kind="ghost" onClick=${()=>l(v,"cancel")}>Annuler</${p}>`:null}</div>`:null}]} rows=${u} empty="Aucune amende." />`}</${_}>
    ${s?t`<${I} title="Proposer une amende" onClose=${()=>i(null)} footer=${t`<${p} kind="primary" busy=${c} disabled=${!s.job||!s.motif||!s.amount} onClick=${m}>Proposer</${p}>`}>
      <p class="muted">L'amende devra être validée par un responsable avant d'être exigible.</p>
      <${g} label="Entreprise"><${Se} value=${s.job} onChange=${u=>i({...s,job:u})} /></${g}>
      <${g} label="Montant ($)"><${M} type="number" min="1" value=${s.amount} onInput=${u=>i({...s,amount:u.currentTarget.value})} /></${g}>
      <${g} label="Motif"><${K} value=${s.motif} onInput=${u=>i({...s,motif:u.currentTarget.value})} /></${g}>
    </${I}>`:null}
  </${b}>`}function yl(){let e=T("mcca.licences.list",{},[]),[n,a]=h(null),[s,i]=j(),o=oe(),c=le(o.role,"mcca.controls"),d=async(l,r)=>{let m=await U({suspend:"Suspendre la licence ?",withdraw:"Retirer la licence ?",restore:"Rétablir la licence ?"}[r],"",{danger:r!=="restore",input:"Motif"});m===!1||m===null||s(()=>C("mcca.licences.state",{id:l.id,action:r,reason:typeof m=="string"?m:""}),"Licence mise à jour.").then(e.reload)},$=()=>s(()=>C("mcca.licences.create",n),"Licence délivrée.").then(l=>{l&&(a(null),e.reload())});return t`<${b} title="Licences de compétition" actions=${c?t`<${p} icon="plus" onClick=${()=>a({job:"",holder:"",event:""})}>Délivrer</${p}>`:null}>
    <${_} state=${e}>${l=>t`<${P} columns=${[{key:"number",label:"N°"},{key:"job_label",label:"Entreprise"},{key:"holder",label:"Titulaire"},{key:"event",label:"Compétition"},{key:"ends_at",label:"Fin",render:r=>H(r.ends_at)},{key:"state",label:"État",render:r=>t`<${G} status=${r.state} map=${Na} />`},{key:"sheets",label:"Feuilles",num:!0,render:r=>(r.sheets||[]).length},{key:"x",label:"",render:r=>c?t`<div class="row">
        ${r.state==="active"?t`<${p} size="sm" onClick=${()=>d(r,"suspend")}>Suspendre</${p}><${p} size="sm" kind="danger" onClick=${()=>d(r,"withdraw")}>Retirer</${p}>`:null}
        ${r.state==="suspended"?t`<${p} size="sm" onClick=${()=>d(r,"restore")}>Rétablir</${p}>`:null}</div>`:null}]} rows=${l} empty="Aucune licence." />`}</${_}>
    ${n?t`<${I} title="Délivrer une licence" onClose=${()=>a(null)} footer=${t`<${p} kind="primary" busy=${i} onClick=${$}>Délivrer</${p}>`}>
      <${g} label="Entreprise"><${Se} value=${n.job} onChange=${l=>a({...n,job:l})} /></${g}>
      <${g} label="Titulaire"><${M} value=${n.holder} onInput=${l=>a({...n,holder:l.currentTarget.value})} /></${g}>
      <${g} label="Nature de la compétition"><${M} value=${n.event} onInput=${l=>a({...n,event:l.currentTarget.value})} /></${g}>
    </${I}>`:null}
  </${b}>`}var hl=[{id:"controls",label:"Contrôles / PV"},{id:"notices",label:"Mises en demeure"},{id:"sanctions",label:"Amendes"},{id:"licences",label:"Licences"}];function ln(e){return function({params:a={},open:s}){let[i,o]=h(a.tab||e);return t`<${D} title="Contrôles et sanctions" sub="La saisie de fonds se fait uniquement en jeu (Séquestres)">
      <${te} tabs=${hl} value=${i} onChange=${o} />
      <div style="height:10px"></div>
      ${i==="controls"?t`<${vl} open=${s} />`:i==="notices"?t`<${gl} />`:i==="sanctions"?t`<${fl} />`:t`<${yl} />`}
    </${D}>`}}function qi(){let e=T("business.compliance",{},[]),[n,a]=j(),s=async i=>{await U(`Payer l'amende ${i.number} (${k(i.amount)}) depuis le compte de l'entreprise ?`)&&n(()=>C("business.compliance.pay",{id:i.id}),"Paiement lancé.").then(e.reload)};return t`<${_} state=${e}>${i=>t`<${D} title="Conformité" sub=${i.label}>
    <div class="grid c3">
      <${L} label="Reste à payer" value=${k(i.toPay)} tone=${i.toPay?"warn":"ok"} />
      <${L} label="Mises en demeure en cours" value=${i.notices.filter(o=>o.state==="open").length} />
      <${L} label="Contrôles reçus" value=${i.controls.length} />
    </div>
    <${b} title="Amendes"><${P} columns=${[{key:"number",label:"N°"},{key:"motif",label:"Motif"},{key:"amount",label:"Montant",num:!0,render:o=>k(o.amount)},{key:"due_at",label:"Échéance",render:o=>H(o.due_at)},{key:"status",label:"Statut",render:o=>t`<${G} status=${o.status} map=${Jn} /> ${o.late?t`<${x} tone="bad">Retard</${x}>`:null}`},{key:"x",label:"",render:o=>o.status==="validated"?t`<${p} size="sm" kind="primary" busy=${a} onClick=${()=>s(o)}>Payer</${p}>`:null}]} rows=${i.sanctions} empty="Aucune amende." /></${b}>
    <${b} title="Mises en demeure"><${P} columns=${[{key:"number",label:"N°"},{key:"motif",label:"Motif"},{key:"due_at",label:"Échéance",render:o=>H(o.due_at)},{key:"state",label:"État",render:o=>t`<${G} status=${o.state} map=${La} />`}]} rows=${i.notices} empty="Aucune mise en demeure." /></${b}>
    <${b} title="Contrôles"><${P} columns=${[{key:"number",label:"N°"},{key:"ctrl_type",label:"Type"},{key:"result",label:"Résultat",render:o=>t`<${x} tone=${sn[o.result]||""}>${o.result}</${x}>`},{key:"at",label:"Date",render:o=>H(o.at)}]} rows=${i.controls} empty="Aucun contrôle." /></${b}>
    ${i.licences.length?t`<${b} title="Licences"><${P} columns=${[{key:"number",label:"N°"},{key:"holder",label:"Titulaire"},{key:"event",label:"Compétition"},{key:"state",label:"État",render:o=>t`<${G} status=${o.state} map=${Na} />`},{key:"ends_at",label:"Fin",render:o=>H(o.ends_at)}]} rows=${i.licences} /></${b}>`:null}
    ${i.documents.length?t`<${b} title="Documents officiels reçus"><${P} columns=${[{key:"number",label:"N°"},{key:"title",label:"Titre"},{key:"sent_at",label:"Reçu le",render:o=>H(o.sent_at)},{key:"signed_name",label:"Signé par"}]} rows=${i.documents} /></${b}>`:null}
  </${D}>`}</${_}>`}var mt=["pc","web"],cn=["pc","tablet","web"];J({id:"mcca.home",title:"Ma journée",icon:"home",group:"mcca",need:"mcca",devices:mt,component:zi,order:1,size:[1e3,680]});J({id:"mcca.agenda",title:"Agenda",icon:"calendar",group:"mcca",need:"mcca",devices:cn,component:Di,order:5,size:[1e3,640]});J({id:"mcca.reports",title:"Rédaction",icon:"file",group:"mcca",need:"mcca.reports",devices:mt,component:Pi,order:10,size:[1120,720]});J({id:"mcca.investigations",title:"Enquêtes",icon:"search",group:"mcca",need:"mcca.investigations",devices:mt,component:ji,order:12,size:[1120,720]});J({id:"mcca.notes",title:"Notes",icon:"note",group:"mcca",need:"mcca.notes",devices:cn,component:Ei,order:14,size:[900,640]});J({id:"mcca.controls",title:"Contrôles et sanctions",icon:"shield",group:"mcca",need:"mcca.view",devices:mt,component:ln("controls"),order:16,size:[1120,700]});J({id:"mcca.notices",title:"Mises en demeure",icon:"alert",group:"mcca",need:"mcca.view",devices:mt,component:ln("notices"),order:17,hidden:!0,size:[1120,700]});J({id:"mcca.sanctions",title:"Amendes",icon:"alert",group:"mcca",need:"mcca.view",devices:mt,component:ln("sanctions"),order:18,hidden:!0,size:[1120,700]});J({id:"mcca.licences",title:"Licences",icon:"file",group:"mcca",need:"mcca.view",devices:mt,component:ln("licences"),order:19,hidden:!0,size:[1120,700]});J({id:"mcca.budget",title:"Budget",icon:"chart",group:"gov",need:["mcca.budget","governor"],devices:mt,component:Ri,order:30,size:[1100,700]});J({id:"mcca.legal",title:"Référence légale",icon:"book",group:"mcca",need:"mcca",devices:cn,component:Ba,order:40,size:[900,680]});J({id:"citizen.laws",title:"Lois et règlements",icon:"book",group:"citizen",need:"any",devices:cn,component:Ii,order:40});J({id:"business.compliance",title:"Conformité",icon:"shield",group:"business",need:"boss",devices:cn,component:qi,order:30});var Bi=`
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
`,xl={number:"Référence",company:"Entreprise",label:"Entreprise",job_label:"Entreprise",name:"Nom",statut:"Statut juridique",sector:"Secteur",status:"Statut",state:"État",motif:"Motif",reason:"Motif",week:"Semaine",revenue:"Chiffre d'affaires",charges:"Charges",taxable:"Base imposable",tax:"Impôt",surcharge:"Majoration",total:"Total",amount:"Montant",weeks:"Durée (semaines)",due_at:"Échéance",decided_at:"Décision du",paid_at:"Payé le",created_at:"Émis le",declared_at:"Déclaré le",registered_at:"Immatriculée le",address:"Adresse",phone:"Téléphone",lawyer:"Représentant",rate:"Taux",late:"En retard",overdue:"Délai dépassé",title:"Objet"},kl=/^(revenue|charges|taxable|tax|surcharge|total|amount|deductible|nondeductible|donation|amount_proposed|amount_requested|balance)$/,wl=new Set(["header","body","html","text","id"]);function _l(e,n){return n==null||n===""?"—":typeof n=="boolean"?n?"Oui":"Non":kl.test(e)&&Number.isFinite(Number(n))?k(n):/_at$/.test(e)&&Number(n)>1e11?H(Number(n)):e==="rate"&&Number.isFinite(Number(n))?`${Number(n)<=1?Math.round(Number(n)*1e3)/10:n} %`:typeof n=="object"?Array.isArray(n)?n.map(a=>typeof a=="object"?JSON.stringify(a):String(a)).join(", "):"":String(n)}var Cl={tax_summary:"Résumé d'imposition",company_public:"Fiche publique entreprise",subsidy_notice:"Avis de subvention",sanction:"Avis de sanction",notice:"Mise en demeure",document:"Document officiel"};function Va({kind:e,data:n}){let a=n&&typeof n=="object"?n:{},s=Object.entries(a).filter(([c,d])=>!wl.has(c)&&(typeof d!="object"||d===null||Array.isArray(d))),i=typeof a.text=="string"?a.text:typeof a.body=="string"?a.body:"",o=a.header&&typeof a.header=="object"?a.header:{};return t`<div class="mir">
    <div class="mir-head"><${_e} size=${58} /><div>
      <div class="k">${o.gov||"GOUVERNEMENT DE SAN ANDREAS"} · ${o.department||"DEPARTMENT OF THE TREASURY"}</div>
      <div class="h">${a.title&&typeof a.title=="string"?a.title:Cl[e]||"Information"}</div>
    </div></div>
    <div class="mir-body">
      <dl class="mir-kv">${s.filter(([c])=>c!=="title").slice(0,14).map(([c,d])=>t`<dt>${xl[c]||c.replace(/_/g," ")}</dt><dd>${_l(c,d)}</dd>`)}</dl>
      ${i?t`<div class="mir-text">${i.replace(/<[^>]*>/g," ").slice(0,1800)}</div>`:null}
    </div>
    <div class="mir-foot">DOCUMENT PUBLIC · ÉCRAN VISITEUR · ${N(Date.now())}</div>
  </div>`}function Fi(e){V(()=>{let n=a=>{let s=a.data;if(typeof s=="string")try{s=JSON.parse(s)}catch{return}s&&typeof s=="object"&&e(s)};return window.addEventListener("message",n),()=>window.removeEventListener("message",n)},[])}function Oi(){V(()=>{let e=document.createElement("style");return e.textContent=Bi,document.head.appendChild(e),document.body.style.background="#000",()=>e.remove()},[])}function Al(){let[e,n]=h(Date.now());return V(()=>{let a=setInterval(()=>n(Date.now()),15e3);return()=>clearInterval(a)},[]),new Date(e).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}function Vi(){Oi();let e=Al(),[n,a]=h({active:!1,agent:"",label:new URLSearchParams(location.search).get("label")||"",off:!1});return Fi(s=>{s.type==="state"&&a(i=>({...i,...s}))}),n.off?t`<div class="dui-black"></div>`:t`<div class="dui"><div class=${n.active?"dui-screen":"dui-screen idle"}>
    <div class="dui-band">SECURE GOV-NET // LEVEL 3 CLEARANCE</div>
    <${_e} size=${210} />
    <div class="t">ORION OS</div>
    ${n.active?t`<div class="s">SESSION EN COURS</div><div class="a">${n.agent?"Agent "+n.agent:"Agent habilité"}</div>`:t`<div class="s">EN VEILLE</div><div class="a">Poste réservé au Pôle Finance — M.C.C.A</div>`}
    <div class="l">${n.label||"POSTE ORION OS"}</div>
    <div class="c">${e}</div>
  </div></div>`}function Ui(){Oi();let[e,n]=h({hidden:!0,kind:null,data:null});return Fi(a=>{a.type==="mirror"?n({hidden:!!a.hidden,kind:a.kind||null,data:a.data||null}):a.type==="hide"&&n({hidden:!0,kind:null,data:null})}),e.hidden?t`<div class="dui-black"></div>`:e.kind?t`<div class="dui"><${Va} kind=${e.kind} data=${e.data} /></div>`:t`<div class="dui"><div class="dui-screen idle"><${_e} size=${190} /><div class="t">GOUVERNEMENT</div><div class="s">ÉCRAN VISITEUR</div></div></div>`}var Hi=Bi;var Gi=!1;function Tl(){V(()=>{if(Gi)return;Gi=!0;let e=document.createElement("style");e.textContent=Hi,document.head.appendChild(e)},[])}function Sl(){Tl();let e=oe(),n=T("devices.screen.state"),[a,s]=j(),i=(c,d,$)=>a(()=>C(c,d),$).then(l=>(n.reload(),l)),o=async()=>{n.data&&n.data.screen&&!await U("Déplacer l'écran visiteur ?","L'écran actuel sera remplacé (masqué par défaut).")||await Kt("placeScreen",{})};return t`<${D} title="Affichage externe" sub="2ᵉ écran visiteur : seuls des documents publics peuvent y être projetés.">
    <${_} state=${n}>${c=>{let d=c.screen;return t`<div class="grid c2">
        <${b} title="Écran visiteur" actions=${d?t`<${x} tone=${d.hidden?"":"ok"}>${d.hidden?"Écran noir":"Affiché"}</${x}>`:null}>
          ${d?t`
            <div class="col">
              <${p} kind=${d.hidden?"primary":"danger"} icon=${d.hidden?"eye":"power"} busy=${s}
                onClick=${()=>i("devices.screen.hide",{hidden:!d.hidden},d.hidden?"Écran affiché.":"Écran masqué.")}>
                ${d.hidden?"Rallumer l'écran":"Masquer / Écran noir"}</${p}>
              <${ae} items=${[["Poste",c.post.label],["Contenu",d.content?d.content.label:"Aucun"],d.content&&["Projeté par",`${d.content.by||"—"} · ${N(d.content.at)}`]]} />
              <div class="row wrap">
                ${d.content?t`<${p} size="sm" icon="x" busy=${s} onClick=${()=>i("devices.mirror.clear",{},"Projection retirée.")}>Retirer le contenu</${p}>`:null}
                ${e.device==="pc"?t`<${p} size="sm" icon="pin" onClick=${o}>Déplacer l'écran</${p}>`:null}
                <${p} size="sm" kind="ghost" icon="trash" busy=${s} onClick=${async()=>{await U("Retirer l'écran visiteur ?","",{danger:!0,okLabel:"Retirer"})&&i("devices.screen.remove",{},"Écran retiré.")}}>Retirer l'écran</${p}>
              </div>
            </div>`:t`<div class="col">
              <div class="alert info">Aucun écran visiteur n'est posé pour ce poste. Placez-le face au bureau, à moins de quelques mètres.</div>
              <div class="row"><${p} kind="primary" icon="monitor" onClick=${o}>Poser l'écran visiteur</${p}></div>
            </div>`}
        </${b}>
        <${b} title="Aperçu">
          ${d&&!d.hidden&&d.content?t`<div class="mirror-preview"><${Va} kind=${d.content.kind} data=${d.content.data} /></div>`:t`<div class="mirror-preview"></div>`}
          <div class="faint" style="font-size:12px;margin-top:8px">Contenus projetables : ${c.kinds.length?c.kinds.map($=>$.label).join(", "):"—"}.
            Utilisez le bouton « Projeter » dans les applications concernées. Aucune donnée d'enquête, d'analyse ou de note interne ne peut être affichée.</div>
        </${b}>
      </div>`}}</${_}>
    ${!n.loading&&!n.data&&!n.error?t`<${F} />`:null}
  </${D}>`}J({id:"system.display",title:"Affichage externe",icon:"cast",group:"system",need:"mcca",devices:["pc"],component:Sl,order:90,size:[920,560]});var Ji="orion.os.prefs",Ki={wallpaper:"seal",lockMin:10,iconSize:"md",hiddenIcons:[],sounds:!0,clock24:!0,tabDock:[],tabRecent:[],tabSize:"md",tabDim:0},Ua=new Set,wt=null;function dn(){if(!wt)try{wt={...Ki,...JSON.parse(localStorage.getItem(Ji)||"{}")}}catch{wt={...Ki}}return wt}function Ml(e){wt={...dn(),...e};try{localStorage.setItem(Ji,JSON.stringify(wt))}catch{}for(let n of Ua)n(wt)}function Bt(){let[e,n]=h(dn());return V(()=>(Ua.add(n),()=>Ua.delete(n)),[]),[e,Ml]}var un={seal:{label:"Sceau officiel",css:"radial-gradient(1200px 700px at 50% 40%, #13243F 0%, var(--navy-950) 70%)"},night:{label:"Nuit",css:"linear-gradient(160deg, #05080F 0%, #0B1628 60%, #101A2E 100%)"},gold:{label:"Or impérial",css:"radial-gradient(900px 600px at 70% 20%, rgba(212,175,55,.22) 0%, transparent 60%), linear-gradient(160deg, #0B1628, #111C30)"},grid:{label:"Grille tactique",css:"linear-gradient(rgba(212,175,55,.06) 1px, transparent 1px) 0 0/40px 40px, linear-gradient(90deg, rgba(212,175,55,.06) 1px, transparent 1px) 0 0/40px 40px, #0A1322"},slate:{label:"Ardoise",css:"linear-gradient(180deg, #1E293B, #0F172A)"}};function vt(e=880,n=120){if(dn().sounds)try{let a=window.AudioContext||window.webkitAudioContext;if(!a)return;let s=vt.ctx||(vt.ctx=new a),i=s.createOscillator(),o=s.createGain();i.frequency.value=e,o.gain.value=.06,i.connect(o),o.connect(s.destination),i.start(),i.stop(s.currentTime+n/1e3)}catch{}}var Zn=["pc","web"];function zl({session:e}){let[n,a]=Bt(),s=Ne(e).filter(o=>!o.hidden&&o.desktop!==!1),i=(o,c)=>a({hiddenIcons:c?n.hiddenIcons.filter(d=>d!==o):[...n.hiddenIcons,o]});return t`<${D} title="Paramètres" sub="Préférences de ce poste (enregistrées localement).">
    <div class="grid c2">
      <${b} title="Apparence">
        <${g} label="Fond d'écran"><div class="row wrap" style="gap:8px">${Object.entries(un).map(([o,c])=>t`<button class=${"os-wp"+(n.wallpaper===o?" on":"")} style=${`background:${c.css}`} title=${c.label} onClick=${()=>a({wallpaper:o})}><span>${c.label}</span></button>`)}</div></${g}>
        <${g} label="Taille des icônes du bureau"><${R} value=${n.iconSize} onChange=${o=>a({iconSize:o.currentTarget.value})} options=${[{value:"sm",label:"Petites"},{value:"md",label:"Normales"},{value:"lg",label:"Grandes"}]} /></${g}>
        <${ne} label="Horloge sur 24 h" checked=${n.clock24} onChange=${o=>a({clock24:o})} />
        <${ne} label="Sons de l'interface" checked=${n.sounds} onChange=${o=>a({sounds:o})} />
      </${b}>
      <${b} title="Sécurité">
        <${g} label="Verrouillage automatique" hint="Écran de veille après inactivité (Ctrl+L pour verrouiller tout de suite).">
          <${R} value=${String(n.lockMin)} onChange=${o=>a({lockMin:Number(o.currentTarget.value)})} options=${[0,2,5,10,15,30].map(o=>({value:String(o),label:o?`Après ${o} min`:"Jamais"}))} />
        </${g}>
        <h4 style="margin:12px 0 6px">Raccourcis clavier</h4>
        <div class="col" style="gap:4px;font-size:12.5px">
          ${[["Ctrl + Espace","Menu ORION"],["Ctrl + K","Recherche globale"],["Ctrl + L","Verrouiller le poste"],["Ctrl + D","Afficher le bureau"],["Ctrl + Q","Fermer la fenêtre active"],["Alt + &darr; / &uarr;","Fenêtre suivante"]].map(([o,c])=>t`<div class="row between"><code class="mono">${o}</code><span class="faint">${c}</span></div>`)}
        </div>
      </${b}>
    </div>
    <${b} title="Icônes du bureau">
      <div class="grid c3">${s.map(o=>t`<${ne} label=${o.title} checked=${!n.hiddenIcons.includes(o.id)} onChange=${c=>i(o.id,c)} />`)}</div>
    </${b}>
  </${D}>`}var Wi={company:["Entreprise","building"],person:["Personne","user"],investigation:["Enquête","folder"],warrant:["Mandat","gavel"],app:["Application","grid"]};function Dl({params:e={},open:n,session:a}){let[s,i]=h(e.q||""),[o,c]=h(null),[d,$]=h(0),l=xe(null);V(()=>{l.current&&l.current.focus()},[e._t]),V(()=>{let u=s.trim();if(u.length<2){c(null);return}let v=Ne(a).filter(y=>!y.hidden&&y.title.toLowerCase().includes(u.toLowerCase())).slice(0,5).map(y=>({kind:"app",label:y.title,sub:"Ouvrir l'application",app:y.id,params:{}}));c(v);let f=setTimeout(()=>C("search.global",{q:u}).then(y=>c([...v,...y])).catch(()=>{}),250);return()=>clearTimeout(f)},[s]);let r=u=>u&&n&&n(u.app,u.params);return t`<div class="col" style="padding:16px;gap:10px">
    <div class="row" style="gap:8px"><${X} name="search" /><input ref=${l} class="input grow" style="font-size:16px" placeholder="Entreprise, personne, n° d'enquête, n° de mandat, application…" value=${s} onInput=${u=>{i(u.currentTarget.value),$(0)}} onKeyDown=${u=>{o&&(u.key==="ArrowDown"&&(u.preventDefault(),$(v=>Math.min(o.length-1,v+1))),u.key==="ArrowUp"&&(u.preventDefault(),$(v=>Math.max(0,v-1))),u.key==="Enter"&&r(o[d]))}} /></div>
    ${o?o.length?t`<div class="list">${o.map((u,v)=>t`<div class=${"item"+(v===d?" on":"")} onMouseEnter=${()=>$(v)} onClick=${()=>r(u)}>
        <div class="row" style="gap:10px"><${X} name=${Wi[u.kind][1]} /><div class="grow"><b>${u.label}</b><div class="faint" style="font-size:12px">${u.sub}</div></div><${x}>${Wi[u.kind][0]}</${x}></div></div>`)}</div>`:t`<${F} text="Aucun résultat." />`:t`<${F} icon="search" text="Tapez au moins 2 caractères." />`}
  </div>`}var Il=/^[\d+\-*/().,%\s]*$/;function Rl(e){let n=String(e).replace(/,/g,".").replace(/(\d+(?:\.\d+)?)%/g,"($1/100)");if(!Il.test(e)||!n.trim())return null;try{let a=Function(`"use strict";return (${n})`)();return Number.isFinite(a)?Math.round(a*1e8)/1e8:null}catch{return null}}function El(){let[e,n]=h(""),[a,s]=h([]),[i,o]=h(""),[c,d]=h("20"),$=Rl(e),l=v=>{if(v==="C")return n("");if(v==="⌫")return n(f=>f.slice(0,-1));if(v==="="){$!==null&&(s(f=>[`${e} = ${$}`,...f].slice(0,12)),n(String($)));return}n(f=>f+v)},r=["C","⌫","%","/","7","8","9","*","4","5","6","-","1","2","3","+","0",".","(",")"],m=Number(i)||0,u=Number(String(c).replace(",","."))||0;return t`<div class="grid c2" style="padding:14px;gap:14px">
    <${b} title="Calculatrice">
      <input class="input mono" style="font-size:20px;text-align:right" value=${e} onInput=${v=>n(v.currentTarget.value)} onKeyDown=${v=>v.key==="Enter"&&l("=")} />
      <div class="mono faint" style="text-align:right;min-height:20px;margin:4px 0 8px">${$!==null&&e?"= "+$.toLocaleString("fr-FR"):""}</div>
      <div class="os-calc">${r.map(v=>t`<button class="btn" onClick=${()=>l(v)}>${v}</button>`)}<button class="btn primary" style="grid-column:span 4" onClick=${()=>l("=")}>=</button></div>
      ${a.length?t`<div class="faint mono" style="font-size:12px;margin-top:8px">${a.map(v=>t`<div>${v}</div>`)}</div>`:null}
    </${b}>
    <${b} title="Calcul fiscal rapide">
      <${g} label="Montant ($)"><${M} type="number" value=${i} onInput=${v=>o(v.currentTarget.value)} /></${g}>
      <${g} label="Taux (%)"><${M} value=${c} onInput=${v=>d(v.currentTarget.value)} /></${g}>
      <div class="col" style="gap:6px;margin-top:8px">
        <div class="row between"><span>Montant de la taxe / amende</span><b class="num gold">${k(m*u/100)}</b></div>
        <div class="row between"><span>Montant + taxe</span><b class="num">${k(m*(1+u/100))}</b></div>
        <div class="row between"><span>Net après prélèvement</span><b class="num">${k(m*(1-u/100))}</b></div>
      </div>
    </${b}>
  </div>`}var Ha=e=>String(e).padStart(2,"0"),Xn=e=>{let n=Math.max(0,Math.round(e/1e3));return`${Ha(Math.floor(n/3600))}:${Ha(Math.floor(n/60)%60)}:${Ha(n%60)}`};function jl(){let[e,n]=h(Date.now()),[a,s]=h({start:null,acc:0,laps:[]}),[i,o]=h("5"),[c,d]=h(null),$=xe(!1);V(()=>{let m=setInterval(()=>n(Date.now()),250);return()=>clearInterval(m)},[]);let l=a.acc+(a.start?e-a.start:0),r=c?c-e:0;return V(()=>{c&&r<=0&&!$.current&&($.current=!0,vt(880,200),setTimeout(()=>vt(660,300),260))},[c,r<=0]),t`<div class="grid c2" style="padding:14px;gap:14px">
    <${b} title="Chronomètre">
      <div class="mono" style="font-size:38px;text-align:center;margin:10px 0">${Xn(l)}</div>
      <div class="row center" style="gap:8px;justify-content:center">
        ${a.start?t`<${p} onClick=${()=>s(m=>({...m,acc:l,start:null}))}>Pause</${p}>`:t`<${p} kind="primary" onClick=${()=>s(m=>({...m,start:Date.now()}))}>Démarrer</${p}>`}
        <${p} disabled=${!a.start} onClick=${()=>s(m=>({...m,laps:[l,...m.laps].slice(0,20)}))}>Tour</${p}>
        <${p} kind="ghost" onClick=${()=>s({start:null,acc:0,laps:[]})}>Remise à zéro</${p}>
      </div>
      ${a.laps.length?t`<div class="mono faint" style="margin-top:10px;font-size:12px">${a.laps.map((m,u)=>t`<div>Tour ${a.laps.length-u} — ${Xn(m)}</div>`)}</div>`:null}
    </${b}>
    <${b} title="Minuteur" actions=${c&&r<=0?t`<${x} tone="bad">Terminé</${x}>`:null}>
      <div class=${"mono"+(c&&r<=0?" bad":"")} style="font-size:38px;text-align:center;margin:10px 0">${Xn(c?r:Number(i)*6e4)}</div>
      <div class="row" style="gap:8px;justify-content:center">
        <${R} value=${i} onChange=${m=>o(m.currentTarget.value)} options=${[1,2,5,10,15,20,30,45,60].map(m=>({value:String(m),label:`${m} min`}))} />
        ${c?t`<${p} kind="ghost" onClick=${()=>d(null)}>Arrêter</${p}>`:t`<${p} kind="primary" onClick=${()=>{$.current=!1,d(Date.now()+Number(i)*6e4)}}>Lancer</${p}>`}
      </div>
      <div class="faint" style="font-size:12px;margin-top:10px;text-align:center">Pratique pour les délais de contrôle et les mises en demeure.</div>
    </${b}>
  </div>`}J({id:"system.search",title:"Recherche",icon:"search",group:"system",need:"mcca",devices:Zn,component:Dl,order:1,size:[720,520]});J({id:"system.calc",title:"Calculatrice",icon:"scale",group:"system",need:"any",devices:Zn,component:El,order:90,size:[820,520]});J({id:"system.timer",title:"Minuteur & chrono",icon:"clock",group:"system",need:"any",devices:Zn,component:jl,order:91,size:[780,460]});J({id:"system.settings",title:"Paramètres",icon:"settings",group:"system",need:"any",devices:Zn,component:zl,order:99,size:[900,640]});function $n(){let[e,n]=h({loading:!0,data:null,error:null}),a=async()=>{try{n({loading:!1,data:await C("session.open"),error:null})}catch(s){n({loading:!1,data:null,error:s.message,code:s.code})}};return V(()=>{a()},[]),{...e,reload:a}}function Qi({seconds:e=!1}){let[n,a]=h(new Date);V(()=>{let i=setInterval(()=>a(new Date),e?1e3:5e3);return()=>clearInterval(i)},[e]);let s=dn().clock24===!1;return t`<span class="num">${n.toLocaleTimeString(s?"en-US":"fr-FR",{hour:"2-digit",minute:"2-digit",second:e?"2-digit":void 0,hour12:s})}</span>`}function Ft({network:e}){let n=e&&e.mode,a={online:["ONLINE VPS","ok","wifi"],offline:["VPS HORS LIGNE","warn","wifiOff"],local:["LOCAL AUTONOME","info","network"],web:["SITE GOUV-NET","gold","wifi"]},[s,i,o]=a[n]||["—","","network"];return t`<span class=${ie("badge",i)} title=${e&&e.lastSync?"Dernière synchro "+pe(e.lastSync):""}><${X} name=${o} size=${13} />${s}</span>`}function Ot({unread:e=0,onOpenLink:n}){let[a,s]=h(!1),[i,o]=h(e),c=T(a?"notifications.list":null,{},[a]);V(()=>o(e),[e]);let d=async()=>{try{await C("notifications.read",{all:!0}),o(0),c.reload()}catch($){ye($.message,"bad")}};return t`<div style="position:relative">
    <${p} kind="ghost" size="sm" icon="bell" onClick=${()=>s(!a)}>${i?t`<span class="badge bad" style="padding:0 6px">${i}</span>`:null}</${p}>
    ${a?t`<div class="card" style="position:absolute;right:0;top:34px;width:340px;max-height:420px;overflow:auto;z-index:4000;box-shadow:var(--shadow)">
      <div class="row between"><h3 class="card-title" style="margin:0">Notifications</h3><${p} size="sm" kind="ghost" onClick=${d}>Tout lire</${p}></div>
      ${(c.data||[]).map($=>t`<div style=${`padding:8px 0;border-bottom:1px solid var(--line);${$.read_at?"opacity:.6":""}`} onClick=${()=>{$.link&&n&&(n($.link),s(!1))}}>
        <div style="font-weight:600">${$.title}</div><div class="muted" style="font-size:12.5px">${$.body}</div><div class="faint" style="font-size:11px">${pe($.created_at)}</div></div>`)}
      ${c.data&&!c.data.length?t`<div class="empty">Aucune notification.</div>`:null}
    </div>`:null}
  </div>`}function _t(e){let n=/^app:([\w.-]+)(?:\?(.*))?$/.exec(String(e||""));return n?{appId:n[1],params:Object.fromEntries(new URLSearchParams(n[2]||""))}:null}var pn=10;function ea({session:e,onExit:n}){let a=Ne(e),[s,i]=h([]),[o,c]=h(!1),[d,$]=h(""),l=xe(null),[r]=Bt(),[m,u]=h(!1),[v,f]=h(null),y=xe(Date.now()),w=(E,ee={})=>{let W=we(E);!W||!a.includes(W)||(c(!1),i(he=>{let Me=he.find(re=>re.appId===E&&!W.multi);if(Me)return he.map(re=>re===Me?{...re,params:{...ee,_t:Date.now()},min:!1,z:++pn}:re);let[Ye,bn]=W.size||[1040,680],Ct=he.length%6,O=l.current?l.current.getBoundingClientRect():{width:1600,height:900};return[...he,{wid:Math.random().toString(36).slice(2),appId:E,params:ee,x:Math.max(10,Math.min(124+Ct*34,O.width-Ye-10)),y:Math.max(10,24+Ct*28),w:Math.min(Ye,O.width-20),h:Math.min(bn,O.height-20),z:++pn,max:O.width<1100,min:!1}]}))},A=(E,ee)=>i(W=>W.map(he=>he.wid===E?{...he,...ee}:he)),z=E=>i(ee=>ee.filter(W=>W.wid!==E)),q=E=>A(E,{z:++pn,min:!1}),S=()=>{c(!1),f(null),u(!0),vt(520,90)},B=()=>i(E=>E.map(ee=>({...ee,min:!0}))),Q=()=>i(E=>E.map((ee,W)=>({...ee,min:!1,max:!1,x:40+W%8*30,y:20+W%8*28,z:++pn}))),Y=E=>i(ee=>{if(!ee.length)return ee;let W=[...ee].sort((Me,Ye)=>Me.z-Ye.z),he=E>0?W[0]:W[W.length-2]||W[0];return ee.map(Me=>Me===he?{...Me,min:!1,z:++pn}:Me)});V(()=>{let E=W=>{if(y.current=Date.now(),!m){if(W.key==="Escape"&&!document.querySelector(".modal-bg")){o&&c(!1),v&&f(null);return}if(W.ctrlKey&&W.code==="Space")W.preventDefault(),$(""),c(he=>!he);else if(W.ctrlKey&&W.key.toLowerCase()==="k")W.preventDefault(),w("system.search",{});else if(W.ctrlKey&&W.key.toLowerCase()==="l")W.preventDefault(),S();else if(W.ctrlKey&&W.key.toLowerCase()==="d")W.preventDefault(),B();else if(W.ctrlKey&&W.key.toLowerCase()==="q"){W.preventDefault();let he=s.filter(Me=>!Me.min).sort((Me,Ye)=>Ye.z-Me.z)[0];he&&z(he.wid)}else W.altKey&&(W.key==="ArrowDown"||W.key==="ArrowUp")&&(W.preventDefault(),Y(W.key==="ArrowDown"?1:-1))}},ee=()=>{y.current=Date.now()};return window.addEventListener("keydown",E),window.addEventListener("mousemove",ee),window.addEventListener("mousedown",ee),()=>{window.removeEventListener("keydown",E),window.removeEventListener("mousemove",ee),window.removeEventListener("mousedown",ee)}},[o,v,m,s]),V(()=>{if(!r.lockMin)return;let E=setInterval(()=>{!m&&Date.now()-y.current>r.lockMin*6e4&&S()},15e3);return()=>clearInterval(E)},[r.lockMin,m]);let ve={...e,openApp:w},ce={};for(let E of a)E.hidden||(ce[E.group]=ce[E.group]||[]).push(E);let Z=d?a.filter(E=>!E.hidden&&E.title.toLowerCase().includes(d.toLowerCase())):null,be=s.filter(E=>!E.min).sort((E,ee)=>ee.z-E.z)[0],Qe=(un[r.wallpaper]||un.seal).css,Vt=a.filter(E=>E.desktop!==!1&&!E.hidden&&!r.hiddenIcons.includes(E.id));return t`<${Le.Provider} value=${ve}><div class=${ie("os","icons-"+r.iconSize)} style=${`background:${Qe}`}>
    <div class="os-top">
      <${_e} size=${26} />
      <div class="classif">SECURE GOV-NET // LEVEL 3 CLEARANCE</div>
      <div class="grow"></div>
      <span class="faint" style="font-size:12px">${e.post?"Poste : "+e.post:"Session web"}</span>
      <${Ft} network=${e.network} />
      <${Ot} unread=${e.unread} onOpenLink=${E=>{let ee=_t(E);ee&&w(ee.appId,ee.params)}} />
      <span style="font-size:12.5px"><b>${e.role.name}</b> <span class="faint">· ${e.role.governor?"Gouverneur":e.role.service&&e.role.service.gradeLabel||e.role.gradeLabel}</span></span>
      <${Qi} />
      <${p} kind="ghost" size="sm" icon="search" title="Recherche (Ctrl+K)" onClick=${()=>w("system.search",{})} />
      <${p} kind="ghost" size="sm" icon="lock" title="Verrouiller (Ctrl+L)" onClick=${S} />
      <${p} kind="ghost" size="sm" icon="power" title="Fermer la session" onClick=${n} />
    </div>
    <div class="os-desk" ref=${l} onMouseDown=${E=>{E.target===E.currentTarget&&(c(!1),f(null))}}
      onContextMenu=${E=>{if(E.target!==E.currentTarget)return;E.preventDefault();let ee=E.currentTarget.getBoundingClientRect();f({x:E.clientX-ee.left,y:E.clientY-ee.top})}}>
      <div class="os-wall"><${_e} size=${190} /><div class="os-wall-t">U.S. FIELD OPERATIONS TERMINAL</div><div class="os-wall-s">ORION OS · Pôle Finance — M.C.C.A</div></div>
      <div class="os-icons">${Vt.map(E=>t`<button class="os-icon" onDblClick=${()=>w(E.id)} onClick=${ee=>{ee.detail===1&&window.matchMedia("(pointer:coarse)").matches&&w(E.id)}}>
        <span class="os-icon-i"><${X} name=${E.icon} size=${24} /></span><span>${E.title}</span></button>`)}</div>
      ${s.map(E=>t`<${Xi} key=${E.wid} w=${E} desk=${l} active=${be&&be.wid===E.wid} onFocus=${()=>q(E.wid)} onClose=${()=>z(E.wid)} onPatch=${ee=>A(E.wid,ee)}>
        ${(()=>{let W=we(E.appId).component;return t`<${W} params=${E.params} open=${w} close=${()=>z(E.wid)} session=${ve} />`})()}
      </${Xi}>`)}
      ${v?t`<div class="os-ctx" style=${`left:${v.x}px;top:${v.y}px`} onMouseDown=${E=>E.stopPropagation()}>
        ${[["search","Rechercher…",()=>w("system.search",{})],["grid","Réorganiser les fenêtres",Q],["min","Afficher le bureau",B],["clock","Minuteur & chrono",()=>w("system.timer")],["settings","Paramètres",()=>w("system.settings")],["lock","Verrouiller",S]].map(([E,ee,W])=>t`<button onClick=${()=>{f(null),W()}}><${X} name=${E} size=${15} /><span>${ee}</span></button>`)}
      </div>`:null}
      ${o?t`<div class="os-menu" onMouseDown=${E=>E.stopPropagation()}>
        <input class="input" placeholder="Rechercher une application…" value=${d} onInput=${E=>$(E.currentTarget.value)} autoFocus />
        <div class="os-menu-list">${Z?Z.map(E=>t`<${Yi} a=${E} open=${w} />`):Object.entries(ce).map(([E,ee])=>t`<div class="os-menu-g">${nt[E]||E}</div>${ee.map(W=>t`<${Yi} a=${W} open=${w} />`)}`)}</div>
      </div>`:null}
    </div>
    <div class="os-task">
      <button class=${ie("os-start",o&&"on")} onClick=${()=>{$(""),c(!o)}}><${_e} size=${22} /><span>ORION</span></button>
      ${s.map(E=>{let ee=we(E.appId);return t`<button class=${ie("os-tab",be&&be.wid===E.wid&&"on",E.min&&"min")}
        onClick=${()=>be&&be.wid===E.wid?A(E.wid,{min:!0}):q(E.wid)}><${X} name=${ee.icon} size=${15} /><span class="ellipsis">${ee.title}</span></button>`})}
      <div class="grow"></div>
      <button class="os-tray" title="Calculatrice" onClick=${()=>w("system.calc")}><${X} name="scale" size=${15} /></button>
      <button class="os-tray" title="Minuteur & chrono" onClick=${()=>w("system.timer")}><${X} name="clock" size=${15} /></button>
      <button class="os-tray os-showdesk" title="Afficher le bureau (Ctrl+D)" onClick=${B}></button>
    </div>
    ${m?t`<${Ll} session=${e} onUnlock=${()=>{y.current=Date.now(),u(!1),vt(990,80)}} />`:null}
    <${zt} /><${Dt} />
  </div></${Le.Provider}>`}function Ll({session:e,onUnlock:n}){let[a,s]=h(new Date);return V(()=>{let i=setInterval(()=>s(new Date),1e3);return()=>clearInterval(i)},[]),V(()=>{let i=o=>{(o.key==="Enter"||o.key===" ")&&n()};return window.addEventListener("keydown",i),()=>window.removeEventListener("keydown",i)},[]),t`<div class="os-lock" onClick=${n}>
    <${_e} size=${110} />
    <div class="os-lock-t">${a.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}</div>
    <div class="os-lock-d">${a.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"})}</div>
    <div class="os-lock-u"><${X} name="lock" size=${16} /> Session de <b>${e.role.name}</b> verrouillée</div>
    <div class="faint" style="font-size:12px">Cliquez ou appuyez sur Entrée pour reprendre</div>
  </div>`}var Yi=({a:e,open:n})=>t`<button class="os-menu-i" onClick=${()=>n(e.id)}><${X} name=${e.icon} /><span>${e.title}</span></button>`;function Xi({w:e,desk:n,active:a,onFocus:s,onClose:i,onPatch:o,children:c}){let d=we(e.appId),$=(r,m)=>{if(e.max&&m==="move")return;r.preventDefault(),s();let u=r.clientX,v=r.clientY,f={x:e.x,y:e.y,w:e.w,h:e.h},y=n.current.getBoundingClientRect(),w=z=>{let q=z.clientX-u,S=z.clientY-v;o(m==="move"?{x:Math.max(-f.w+120,Math.min(y.width-120,f.x+q)),y:Math.max(0,Math.min(y.height-40,f.y+S))}:{w:Math.max(420,f.w+q),h:Math.max(300,f.h+S)})},A=()=>{window.removeEventListener("mousemove",w),window.removeEventListener("mouseup",A)};window.addEventListener("mousemove",w),window.addEventListener("mouseup",A)},l=e.max?`inset:0;z-index:${e.z}`:`left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;z-index:${e.z}`;return t`<div class=${ie("os-win",a&&"on",e.min&&"hide",e.max&&"max")} style=${l} onMouseDown=${s}>
    <div class="os-win-bar" onMouseDown=${r=>$(r,"move")} onDblClick=${()=>o({max:!e.max})}>
      <${X} name=${d.icon} size=${15} /><span class="grow ellipsis">${d.title}</span>
      <button onMouseDown=${r=>r.stopPropagation()} onClick=${()=>o({min:!0})}><${X} name="min" size=${14} /></button>
      <button onMouseDown=${r=>r.stopPropagation()} onClick=${()=>o({max:!e.max})}><${X} name=${e.max?"restore":"max"} size=${13} /></button>
      <button class="x" onMouseDown=${r=>r.stopPropagation()} onClick=${i}><${X} name="x" size=${14} /></button>
    </div>
    <div class="os-win-body">${c}</div>
    ${e.max?null:t`<div class="os-win-rs" onMouseDown=${r=>$(r,"size")}></div>`}
  </div>`}var Zi=`
.os { position: fixed; inset: 0; display: flex; flex-direction: column; background: radial-gradient(1200px 700px at 50% 40%, #13243F 0%, var(--navy-950) 70%); user-select: none; }
.os.icons-sm .os-icon { width: 76px; height: 72px; font-size: 10.5px; } .os.icons-sm .os-icon-i { width: 34px; height: 34px; } .os.icons-sm .os-icons { grid-template-rows: repeat(auto-fill, 76px); }
.os.icons-lg .os-icon { width: 108px; height: 104px; font-size: 12.5px; } .os.icons-lg .os-icon-i { width: 56px; height: 56px; } .os.icons-lg .os-icons { grid-template-rows: repeat(auto-fill, 108px); }
.os-ctx { position: absolute; z-index: 99999; min-width: 220px; padding: 6px; background: var(--slate-800); border: 1px solid rgba(212, 175, 55, .4); border-radius: 8px; box-shadow: 0 12px 30px rgba(0,0,0,.5); display: flex; flex-direction: column; }
.os-ctx button { display: flex; align-items: center; gap: 10px; padding: 8px 10px; background: none; border: 0; border-radius: 5px; color: var(--text); text-align: left; cursor: pointer; font-size: 13px; }
.os-ctx button:hover { background: var(--gold-dim); color: var(--gold); }
.os-tray { width: 34px; height: 30px; border: 1px solid transparent; background: none; color: var(--muted); border-radius: 5px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.os-tray:hover { background: rgba(255,255,255,.06); color: var(--gold); }
.os-showdesk { width: 10px; border-left: 1px solid rgba(212, 175, 55, .35); border-radius: 0; margin-left: 4px; }
.os-lock { position: absolute; inset: 0; z-index: 100000; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; background: rgba(5, 10, 20, .94); backdrop-filter: blur(6px); cursor: pointer; color: var(--white); }
.os-lock-t { font: 300 84px var(--font-mono); letter-spacing: .04em; color: var(--white); }
.os-lock-d { font: 16px var(--font-serif); letter-spacing: .12em; text-transform: capitalize; color: var(--gold); }
.os-lock-u { margin-top: 18px; display: flex; gap: 8px; align-items: center; font-size: 14px; }
.os-wp { width: 112px; height: 64px; border-radius: 6px; border: 2px solid var(--line); cursor: pointer; display: flex; align-items: flex-end; padding: 4px; color: #fff; font-size: 11px; text-shadow: 0 1px 2px #000; }
.os-wp.on { border-color: var(--gold); }
.os-calc { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; } .os-calc .btn { justify-content: center; font: 600 16px var(--font-mono); height: 42px; }
.list .item.on { background: var(--gold-dim); }
.os input, .os textarea, .os .os-win-body { user-select: text; }
.os-top { height: 38px; flex: none; display: flex; align-items: center; gap: 12px; padding: 0 12px; background: rgba(7, 15, 29, .92); border-bottom: 1px solid rgba(212, 175, 55, .35); }
.os-desk { position: relative; flex: 1; overflow: hidden; }
.os-wall { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; opacity: .22; pointer-events: none; }
.os-wall-t { font: 700 15px var(--font-mono); letter-spacing: .3em; color: var(--gold); } .os-wall-s { font: 13px var(--font-serif); letter-spacing: .12em; color: var(--white); }
.os-icons { position: absolute; left: 14px; top: 14px; bottom: 14px; display: grid; grid-auto-flow: column; grid-template-rows: repeat(auto-fill, 92px); gap: 6px; }
.os-icon { width: 92px; height: 88px; background: none; border: 1px solid transparent; border-radius: 8px; color: var(--white); display: flex; flex-direction: column; align-items: center; justify-content: flex-start; padding-top: 6px; gap: 6px; cursor: pointer; font-size: 11.5px; text-align: center; text-shadow: 0 1px 2px #000; }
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
`;var eo=()=>new Date;function Nl(e=5e3){let[n,a]=h(eo());return V(()=>{let s=setInterval(()=>a(eo()),e);return()=>clearInterval(s)},[e]),n}var to=(e,n)=>e.toLocaleTimeString(n?"en-US":"fr-FR",{hour:"2-digit",minute:"2-digit",hour12:n});function Ka({session:e,onExit:n,initialApp:a,groups:s,embedded:i}){let o=Ne(e).filter(O=>!s||s.includes(O.group)||O.group==="system"),c=o.filter(O=>!O.hidden),[d,$]=Bt(),[l,r]=h(a&&we(a)&&o.includes(we(a))?[{appId:a,params:{},k:1}]:[]),[m,u]=h(""),[v,f]=h("all"),[y,w]=h(null),[A,z]=h(!1),q=Nl(),S=l[l.length-1],B=S&&we(S.appId),Q=O=>$({tabRecent:[O,...(d.tabRecent||[]).filter(re=>re!==O)].slice(0,8)}),Y=(O,re={})=>{let gn=we(O);!gn||!o.includes(gn)||(w(null),z(!1),Q(O),r(co=>[...co,{appId:O,params:re,k:Date.now()}]))},ve=()=>r(O=>O.slice(0,-1)),ce=()=>{r([]),z(!1)};V(()=>{let O=re=>{if(!(re.key!=="Escape"||document.querySelector(".modal-bg"))){if(y||A){w(null),z(!1),re.stopImmediatePropagation();return}l.length&&(ve(),re.stopImmediatePropagation())}};return window.addEventListener("keydown",O,!0),()=>window.removeEventListener("keydown",O,!0)},[l.length,y,A]);let Z=(d.tabDock&&d.tabDock.length?d.tabDock:c.slice(0,4).map(O=>O.id)).filter(O=>c.some(re=>re.id===O)).slice(0,6),be=Z.map(we),Qe=O=>Z.includes(O),Vt=O=>$({tabDock:Qe(O)?Z.filter(re=>re!==O):[...Z,O].slice(0,6)}),E=(d.tabRecent||[]).map(we).filter(O=>O&&c.includes(O)).slice(0,4),ee={...e,openApp:Y},W={};for(let O of c)(W[O.group]=W[O.group]||[]).push(O);let he=c.filter(O=>(v==="all"||O.group===v)&&(!m||O.title.toLowerCase().includes(m.toLowerCase()))),Me=[e.role.service&&e.role.service.label,e.role.boss&&"Direction · "+e.role.boss.label,e.role.judge&&"Magistrat",e.role.governor&&"Gouverneur"].filter(Boolean).join(" · ")||"Citoyen",Ye=q.getHours()<6?"Bonne nuit":q.getHours()<18?"Bonjour":"Bonsoir",bn=d.clock24===!1,Ct={open:Y,setMenu:w,pinned:Qe};return t`<${Le.Provider} value=${ee}><div class=${ie("tab-frame","tab-size-"+(d.tabSize||"md"))}><div class="tab" data-depth=${l.length} style=${`filter:brightness(${1-(d.tabDim||0)/100})`}>
    <div class="tab-top">
      ${i?null:t`<b class="num">${to(q,bn)}</b>`}<${_e} size=${18} /><span class="classif">${i&&s&&s.length===1?(nt[s[0]]||"ORION").toUpperCase():"U.S. FIELD OPERATIONS TERMINAL"}</span><div class="grow"></div>
      <${Ft} network=${e.network} />
      <${Ot} unread=${e.unread} onOpenLink=${O=>{let re=_t(O);re&&Y(re.appId,re.params)}} />
      ${i?t`<button class="tab-ic" title="Réglages" onClick=${()=>z(!A)}><${X} name="settings" size=${15} /></button>`:t`<button class="tab-ic" title="Centre de contrôle" onClick=${()=>z(!A)}><${X} name="wifi" size=${15} /><span class="tab-batt"><i></i></span></button>`}
    </div>
    ${B?t`<div class="tab-bar"><${p} kind="ghost" size="sm" icon="back" onClick=${ve}>Retour</${p}><span class="tab-bar-t grow ellipsis"><${X} name=${B.icon} size=${16} /> <b>${B.title}</b></span>
        ${l.length>1?t`<span class="faint" style="font-size:11px">${l.length} écrans</span>`:null}<${p} kind="ghost" size="sm" icon="home" title="Accueil" onClick=${ce} /></div>
      <div class="tab-body tab-enter" key=${S.k}>${t`<${B.component} params=${S.params} open=${Y} close=${ve} session=${ee} />`}</div>`:t`<div class="tab-body tab-home tab-enter" key="home">
      <div class="tab-widgets">
        <div class="tab-w tab-w-clock">${i?null:t`<div class="tab-big num">${to(q,bn)}</div>`}<div class="tab-date">${q.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</div>
          <div class="tab-hello">${Ye}, <b>${e.role.name}</b></div><div class="muted" style="font-size:12px">${Me}</div></div>
        <${Pl} unread=${e.unread} onOpen=${O=>{let re=_t(O);re&&Y(re.appId,re.params)}} />
        <div class="tab-w"><div class="tab-w-t"><${X} name="clock" size=${14} /> Récents</div>
          ${E.length?t`<div class="tab-grid mini">${E.map(O=>t`<${Ga} a=${O} small ...${Ct} />`)}</div>`:t`<div class="faint" style="font-size:12px;margin-top:8px">Vos dernières applications apparaîtront ici.</div>`}</div>
      </div>
      <div class="tab-search"><${X} name="search" size=${16} /><input placeholder="Rechercher une application…" value=${m} onInput=${O=>u(O.currentTarget.value)} />${m?t`<button onClick=${()=>u("")}><${X} name="x" size=${14} /></button>`:null}</div>
      ${Object.keys(W).length>1?t`<div class="tab-chips">${[["all","Toutes"],...Object.keys(W).map(O=>[O,nt[O]||O])].map(([O,re])=>t`<button class=${ie("tab-chip",v===O&&"on")} onClick=${()=>f(O)}>${re}${O!=="all"?t` <span class="faint">${W[O].length}</span>`:null}</button>`)}</div>`:null}
      ${v==="all"&&!m?Object.entries(W).map(([O,re])=>t`<div class="tab-g">${nt[O]||O}</div><div class="tab-grid">${re.map(gn=>t`<${Ga} a=${gn} ...${Ct} />`)}</div>`):t`<div class="tab-grid" style="margin-top:14px">${he.map(O=>t`<${Ga} a=${O} ...${Ct} />`)}</div>${he.length?null:t`<div class="empty">Aucune application.</div>`}`}
      ${o.length?null:t`<div class="empty">Aucune application disponible.</div>`}
      <div class="faint" style="font-size:11px;text-align:center;margin-top:18px">Astuce : clic droit sur une application pour l'épingler au dock.</div>
    </div>`}
    ${!B&&be.length?t`<div class="tab-dock">${be.map(O=>t`<button title=${O.title} onClick=${()=>Y(O.id)} onContextMenu=${re=>{re.preventDefault(),w(O.id)}}><${X} name=${O.icon} size=${22} /><span>${O.title}</span></button>`)}</div>`:null}
    ${i?null:t`<div class="tab-home-bar"><button onClick=${()=>l.length?ce():n()} title=${l.length?"Accueil":"Ranger la tablette"}></button></div>`}
    ${y?t`<div class="tab-sheet-bg" onClick=${()=>w(null)}><div class="tab-sheet" onClick=${O=>O.stopPropagation()}>
      <div class="row" style="gap:10px"><span class="tab-app-i"><${X} name=${we(y).icon} size=${24} /></span><b>${we(y).title}</b></div>
      <${p} kind="primary" icon="next" onClick=${()=>Y(y)}>Ouvrir</${p}>
      <${p} icon="pin" onClick=${()=>{Vt(y),w(null)}}>${Qe(y)?"Retirer du dock":Z.length>=6?"Dock plein (6 max.)":"Épingler au dock"}</${p}>
    </div></div>`:null}
    ${A?t`<${ql} prefs=${d} setPrefs=${$} session=${e} onClose=${()=>z(!1)} onExit=${n} embedded=${i} />`:null}
    <${zt} /><${Dt} />
  </div></div></${Le.Provider}>`}function Ga({a:e,small:n,open:a,setMenu:s,pinned:i}){return t`<button class=${ie("tab-app",n&&"sm")} onClick=${()=>a(e.id)} onContextMenu=${o=>{o.preventDefault(),s(e.id)}}>
    <span class="tab-app-i"><${X} name=${e.icon} size=${n?22:26} />${i(e.id)&&!n?t`<i class="tab-pin"></i>`:null}</span><span>${e.title}</span></button>`}function Pl({unread:e,onOpen:n}){let[a,s]=h(null);return V(()=>{C("notifications.list",{}).then(i=>s((i||[]).slice(0,3))).catch(()=>s([]))},[e]),t`<div class="tab-w"><div class="tab-w-t"><${X} name="bell" size=${14} /> Notifications ${e?t`<span class="badge bad" style="padding:0 6px">${e}</span>`:null}</div>
    ${a?a.length?a.map(i=>t`<div class=${ie("tab-n",!i.read_at&&"new")} onClick=${()=>i.link&&n(i.link)}><b>${i.title}</b><div class="muted ellipsis">${i.body}</div><span class="faint">${pe(i.created_at)}</span></div>`):t`<div class="faint" style="font-size:12px;margin-top:8px">Rien de nouveau.</div>`:t`<div class="faint" style="font-size:12px;margin-top:8px">Chargement…</div>`}
  </div>`}function ql({prefs:e,setPrefs:n,session:a,onClose:s,onExit:i,embedded:o}){return t`<div class="tab-sheet-bg" onClick=${s}><div class="tab-cc" onClick=${c=>c.stopPropagation()}>
    <div class="row between"><b>${o?"Réglages Orion":"Centre de contrôle"}</b><button class="tab-ic" onClick=${s}><${X} name="x" size=${15} /></button></div>
    ${o?null:t`<label class="tab-cc-l">Luminosité<input type="range" min="0" max="50" value=${50-(e.tabDim||0)} onInput=${c=>n({tabDim:50-Number(c.currentTarget.value)})} /></label>
    <div class="tab-cc-l">Taille de la tablette<div class="row" style="gap:6px">${[["sm","Compacte"],["md","Normale"],["lg","Grande"]].map(([c,d])=>t`<button class=${ie("tab-chip",(e.tabSize||"md")===c&&"on")} onClick=${()=>n({tabSize:c})}>${d}</button>`)}</div></div>`}
    <div class="row" style="gap:6px;flex-wrap:wrap">
      ${o?null:t`<button class=${ie("tab-chip",e.clock24!==!1&&"on")} onClick=${()=>n({clock24:e.clock24===!1})}>Horloge 24 h</button>`}
      <button class=${ie("tab-chip",e.sounds&&"on")} onClick=${()=>n({sounds:!e.sounds})}>Sons</button>
      <button class="tab-chip" onClick=${()=>n({tabDock:[],tabRecent:[]})}>Réinitialiser le dock</button>
    </div>
    <div class="faint" style="font-size:11.5px">Connecté : <b>${a.role.name}</b>${a.account&&a.account.handle?t` · identifiant site <code>${a.account.handle}</code>`:null}</div>
    ${o?null:t`<${p} kind="danger" icon="power" onClick=${i}>Ranger la tablette</${p}>`}
  </div></div>`}var no=`
.tab-frame { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; }
.tab { width: min(1180px, 92vw); height: min(780px, 88vh); background: var(--bg); border: 14px solid #05090F; border-radius: 28px; box-shadow: 0 0 0 2px #2A3A55, 0 30px 80px rgba(0, 0, 0, .7); display: flex; flex-direction: column; overflow: hidden; position: relative; animation: tabIn .28s ease-out; }
.tab-size-sm .tab { width: min(960px, 86vw); height: min(640px, 80vh); } .tab-size-lg .tab { width: min(1400px, 96vw); height: min(900px, 94vh); }
@keyframes tabIn { from { transform: translateY(40px) scale(.97); opacity: 0; } to { transform: none; opacity: 1; } }
.tab-top { height: 34px; flex: none; display: flex; align-items: center; gap: 10px; padding: 0 14px; background: var(--navy-950); border-bottom: 1px solid rgba(212, 175, 55, .3); font-size: 12.5px; }
.tab-ic { display: flex; align-items: center; gap: 6px; height: 26px; padding: 0 8px; background: none; border: 1px solid transparent; border-radius: 6px; color: var(--muted); cursor: pointer; }
.tab-ic:hover { border-color: rgba(212,175,55,.35); color: var(--gold); }
.tab-batt { width: 22px; height: 11px; border: 1.5px solid currentColor; border-radius: 3px; position: relative; display: inline-block; }
.tab-batt i { position: absolute; inset: 1.5px; right: 4px; background: #22C55E; border-radius: 1px; } .tab-batt::after { content: ''; position: absolute; right: -4px; top: 3px; width: 2px; height: 4px; background: currentColor; border-radius: 1px; }
.tab-bar { height: 46px; flex: none; display: flex; align-items: center; gap: 8px; padding: 0 10px; border-bottom: 1px solid var(--line); background: var(--slate-800); }
.tab-bar-t { display: flex; align-items: center; gap: 6px; color: var(--text); } .tab-bar-t svg { color: var(--gold); }
.tab-body { flex: 1; overflow: auto; }
.tab-enter { animation: tabPage .22s ease-out; } @keyframes tabPage { from { opacity: 0; transform: translateX(14px); } to { opacity: 1; transform: none; } }
.tab-home { padding: 18px 22px 30px; background: radial-gradient(900px 500px at 50% 0%, #15284A 0%, var(--bg) 70%); }
.tab-widgets { display: grid; grid-template-columns: 1.3fr 1fr 1fr; gap: 12px; }
.tab-w { background: rgba(255,255,255,.035); border: 1px solid var(--line); border-radius: 16px; padding: 14px 16px; min-height: 140px; overflow: hidden; }
.tab-w-t { display: flex; align-items: center; gap: 6px; font: 700 10.5px var(--font-mono); letter-spacing: .12em; color: var(--gold); text-transform: uppercase; }
.tab-w-clock { background: linear-gradient(150deg, rgba(212,175,55,.14), rgba(255,255,255,.02)); border-color: rgba(212,175,55,.35); }
.tab-big { font: 300 54px var(--font-mono); line-height: 1; color: var(--white); } .tab-date { color: var(--gold); text-transform: capitalize; font: 14px var(--font-serif); letter-spacing: .06em; margin: 6px 0 10px; }
.tab-hello { font-size: 14px; }
.tab-n { padding: 7px 0; border-bottom: 1px solid var(--line); font-size: 12.5px; cursor: pointer; } .tab-n:last-child { border: 0; } .tab-n.new b::before { content: '● '; color: var(--gold); font-size: 9px; } .tab-n .faint { font-size: 10.5px; }
.tab-search { display: flex; align-items: center; gap: 8px; margin: 16px 0 4px; padding: 0 12px; height: 40px; border-radius: 12px; background: rgba(0,0,0,.25); border: 1px solid var(--line); color: var(--muted); }
.tab-search input { flex: 1; background: none; border: 0; outline: 0; color: var(--text); font-size: 14px; } .tab-search button { background: none; border: 0; color: var(--muted); cursor: pointer; }
.tab-chips { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 10px; }
.tab-chip { height: 28px; padding: 0 12px; border-radius: 14px; border: 1px solid var(--line); background: rgba(255,255,255,.03); color: var(--muted); cursor: pointer; font-size: 12px; }
.tab-chip.on { border-color: rgba(212,175,55,.6); background: var(--gold-dim); color: var(--gold); }
.tab-g { font: 700 10.5px var(--font-mono); letter-spacing: .14em; color: var(--gold); text-transform: uppercase; margin: 18px 0 8px; }
.tab-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(108px, 1fr)); gap: 10px; }
.tab-grid.mini { grid-template-columns: repeat(2, 1fr); gap: 6px; margin-top: 8px; }
.tab-app { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 14px 6px; background: rgba(255, 255, 255, .03); border: 1px solid var(--line); border-radius: 14px; color: var(--text); cursor: pointer; font-size: 12px; text-align: center; transition: transform .12s, border-color .12s; user-select: none; }
.tab-app:hover { border-color: rgba(212, 175, 55, .5); background: var(--gold-dim); transform: translateY(-2px); } .tab-app:active { transform: scale(.96); }
.tab-app.sm { flex-direction: row; padding: 6px 8px; gap: 8px; font-size: 11.5px; text-align: left; border-radius: 10px; } .tab-app.sm .tab-app-i { width: 32px; height: 32px; border-radius: 9px; flex: none; }
.tab-app-i { position: relative; width: 52px; height: 52px; border-radius: 14px; display: flex; align-items: center; justify-content: center; background: linear-gradient(160deg, var(--slate-700), var(--navy-850)); border: 1px solid rgba(212, 175, 55, .45); color: var(--gold); }
.tab-pin { position: absolute; top: -4px; right: -4px; width: 10px; height: 10px; border-radius: 50%; background: var(--gold); border: 2px solid var(--bg); }
.tab-dock { flex: none; display: flex; justify-content: center; gap: 8px; padding: 8px; margin: 0 auto 4px; background: rgba(7,15,29,.85); border: 1px solid rgba(212,175,55,.3); border-radius: 18px; }
.tab-dock button { width: 74px; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 6px 2px; background: none; border: 0; border-radius: 12px; color: var(--gold); cursor: pointer; font-size: 10.5px; }
.tab-dock button span { color: var(--muted); max-width: 70px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .tab-dock button:hover { background: var(--gold-dim); }
.tab-home-bar { height: 22px; flex: none; display: flex; align-items: center; justify-content: center; background: var(--navy-950); }
.tab-home-bar button { width: 120px; height: 5px; border-radius: 4px; border: 0; background: var(--slate-500); cursor: pointer; }
.tab-sheet-bg { position: absolute; inset: 0; z-index: 3000; background: rgba(0,0,0,.45); display: flex; align-items: flex-end; justify-content: center; animation: tabFade .15s; }
@keyframes tabFade { from { opacity: 0; } to { opacity: 1; } }
.tab-sheet { width: min(420px, 90%); margin-bottom: 30px; padding: 16px; display: flex; flex-direction: column; gap: 10px; background: var(--slate-800); border: 1px solid rgba(212,175,55,.4); border-radius: 18px; animation: tabPage .18s; }
.tab-cc { position: absolute; top: 40px; right: 12px; width: 330px; padding: 16px; display: flex; flex-direction: column; gap: 12px; background: var(--slate-800); border: 1px solid rgba(212,175,55,.4); border-radius: 18px; box-shadow: 0 18px 40px rgba(0,0,0,.5); }
.tab-cc-l { display: flex; flex-direction: column; gap: 6px; font-size: 12px; color: var(--muted); } .tab-cc-l input[type=range] { accent-color: var(--gold); }
@media (max-width: 900px) { .tab-widgets { grid-template-columns: 1fr; } }
`;function ao(){let[e,n]=h(!!St.token);return V(()=>Ts(()=>n(!1)),[]),e?t`<${Fl} onLogout=${()=>{Ms(),n(!1)}} />`:t`<${Bl} onDone=${()=>n(!0)} />`}function Bl({onDone:e}){let[n,a]=h(""),[s,i]=h(""),[o,c]=h(""),[d,$]=h(!1);return t`<div class="login-bg"><form class="login-card" onSubmit=${async r=>{r.preventDefault(),$(!0),c("");try{await Ss(n.trim(),s),e()}catch(m){c(m.message)}finally{$(!1)}}}>
    <div class="row" style="gap:14px"><${_e} size=${58} /><div><div class="classif">SECURE GOV-NET</div><div style="font:600 22px var(--font-serif)">Portail du Gouvernement</div><div class="muted" style="font-size:12.5px">État de San Andreas · Accès réservé</div></div></div>
    <${g} label="Identifiant"><${M} value=${n} onInput=${r=>a(r.currentTarget.value)} autoComplete="username" placeholder="prenom.nom" required /></${g}>
    <${g} label="Mot de passe" hint="Le mot de passe se choisit en jeu : tablette → Mon compte → Accès au site."><${M} type="password" value=${s} onInput=${r=>i(r.currentTarget.value)} autoComplete="current-password" required /></${g}>
    ${o?t`<div class="alert bad">${o}</div>`:null}
    <${p} kind="primary" busy=${d} type="submit" style="justify-content:center;height:38px">Se connecter</${p}>
    <div class="faint" style="font-size:11.5px;text-align:center">Toute connexion est journalisée. Usage frauduleux passible de poursuites.</div>
  </form></div>`}function Fl({onLogout:e}){let n=$n(),[a,s]=h(null),[i,o]=h(!1),[c,d]=h(!1);if(n.loading)return t`<${De} text="Ouverture de la session…" />`;if(n.error)return t`<div class="login-bg"><div class="login-card"><div class="alert bad">${n.error}</div><${p} onClick=${e}>Retour</${p}></div></div>`;let $={...n.data,refresh:n.reload},l=Ne($);if(i)return t`<${ea} session=${$} onExit=${()=>o(!1)} />`;let r=(y,w={})=>{let A=we(y);A&&l.includes(A)&&(s({appId:y,params:{...w,_t:Date.now()}}),d(!1))},m={...$,openApp:r},u={};for(let y of l)y.hidden||(u[y.group]=u[y.group]||[]).push(y);let v=a?we(a.appId):l[0],f=a?a.params:{};return t`<${Le.Provider} value=${m}><div class="web">
    <header class="web-top">
      <button class="btn ghost sm web-burger" onClick=${()=>d(!c)}><${X} name="menu" /></button>
      <${_e} size=${30} /><div><div class="classif" style="font-size:9.5px">SECURE GOV-NET</div><div style="font:600 15px var(--font-serif)">Portail du Gouvernement</div></div>
      <div class="grow"></div>
      <${Ft} network=${$.network} />
      ${$.role.mcca||$.role.governor?t`<${p} size="sm" icon="monitor" onClick=${()=>o(!0)}>Orion OS</${p}>`:null}
      <${Ot} unread=${$.unread} onOpenLink=${y=>{let w=_t(y);w&&r(w.appId,w.params)}} />
      <span style="font-size:13px"><b>${$.role.name}</b></span>
      <${p} size="sm" kind="ghost" icon="logout" onClick=${e}>Quitter</${p}>
    </header>
    <div class="web-main">
      <nav class=${ie("web-nav",c&&"open")}>${Object.entries(u).map(([y,w])=>t`<div class="web-g">${nt[y]||y}</div>${w.map(A=>t`<button class=${ie("web-i",v&&v.id===A.id&&"on")} onClick=${()=>r(A.id)}><${X} name=${A.icon} /><span>${A.title}</span></button>`)}`)}</nav>
      <main class="web-body">${v?t`<${v.component} key=${v.id} params=${f} open=${r} close=${()=>s(null)} session=${m} />`:t`<div class="empty">Aucune application disponible pour votre compte.</div>`}</main>
    </div>
    <${zt} /><${Dt} />
  </div></${Le.Provider}>`}var so=`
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
`;function io({name:e="",handle:n="",ready:a,onDone:s,variant:i="os"}){let[o,c]=h(0),[d,$]=h(0),[l,r]=h("type"),m=h(()=>Array.from({length:24},()=>"0123456789ABCDEF"[Math.floor(Math.random()*16)]).join(""))[0],u=n||"agent";return V(()=>{let f=u.length+m.length,y=Math.max(12,Math.floor(1200/f)),w=0,A=setInterval(()=>{w++,w<=u.length?c(w):$(w-u.length),w>=f&&(clearInterval(A),r("verify"))},y);return()=>clearInterval(A)},[]),V(()=>{if(l==="verify"&&a){r("ok");return}if(l==="ok"){let v=setTimeout(s,380);return()=>clearTimeout(v)}},[l,a]),t`<div class=${"aa "+i}><div class="aa-card">
    <${_e} size=${76} />
    <div class="classif" style="font-size:12px">SECURE GOV-NET // ENCRYPTED</div>
    <div class="aa-t">${i==="tablet"?"U.S. FIELD OPERATIONS TERMINAL":"ORION OS — AUTHENTIFICATION"}</div>
    <div class="aa-f"><span>IDENTIFIANT</span><code>${u.slice(0,o)}${l==="type"&&o<u.length?t`<i class="aa-c"></i>`:null}</code></div>
    <div class="aa-f"><span>JETON</span><code>${"•".repeat(d)}${l==="type"&&o>=u.length?t`<i class="aa-c"></i>`:null}</code></div>
    <div class="aa-s">${l==="type"?"Saisie sécurisée…":l==="verify"?t`<span class="spinner" style="width:12px;height:12px"></span> Vérification de l'habilitation…`:t`<span class="ok">✔ Accès autorisé${e?" — "+e:""}</span>`}</div>
  </div></div>`}var oo=`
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
`;var lo=document.createElement("style");lo.textContent=Zi+no+so+oo+`
.embed .tab-frame { position: fixed; inset: 0; } .embed .tab { width: 100%; height: 100%; border: 0; border-radius: 0; box-shadow: none; }
.embed .tab-home-bar { display: none; } .embed .tab { animation: none; }`;document.head.appendChild(lo);var vn=new URLSearchParams(location.search),ro=vn.get("mode");function Ol({shell:e,app:n,groups:a,onExit:s}){let i=$n(),[o,c]=h(!1);if(i.error)return t`<div class="aa"><div class="aa-card"><div class="alert bad">${i.error}</div><${p} onClick=${s}>Fermer</${p}></div></div>`;if(!o)return t`<${io} variant=${e==="os"?"os":"tablet"} name=${i.data?i.data.role.name:""} handle=${i.data?i.data.account.handle:""} ready=${!!i.data} onDone=${()=>c(!0)} />`;let d={...i.data,refresh:i.reload};return e==="os"?t`<${ea} session=${d} onExit=${s} />`:t`<${Ka} session=${d} onExit=${s} initialApp=${n} groups=${a} />`}function Vl(){let[e,n]=h(null);V(()=>{let s=o=>{let c=o.data||{};c.action==="open"?n({shell:c.shell==="os"?"os":"tablet",app:c.app||null,groups:c.group?String(c.group).split(","):null,key:Date.now()}):c.action==="close"&&n(null)};window.addEventListener("message",s);let i=o=>{o.key!=="Escape"||!e||document.querySelector(".modal-bg, .os-menu, .os-ctx, .os-lock, .tab-sheet-bg")||document.querySelector('.tab[data-depth]:not([data-depth="0"])')||a()};return window.addEventListener("keydown",i),()=>{window.removeEventListener("message",s),window.removeEventListener("keydown",i)}},[e]);let a=()=>{n(null),Kt("close")};return e?t`<${Ol} key=${e.key} shell=${e.shell} app=${e.app} groups=${e.groups} onExit=${a} />`:null}function Ul(){let e=$n();return V(()=>{let n=()=>{window.FwApp&&window.FwApp.on&&window.FwApp.on("show",()=>e.reload&&e.reload())};window.FwApp?n():document.addEventListener("fwapp:loaded",n,{once:!0})},[]),e.loading?t`<${De} />`:e.error?t`<div class="alert bad" style="margin:20px">${e.error}</div>`:t`<${Ka} session=${{...e.data,device:"tablet",refresh:e.reload}} initialApp=${vn.get("app")} groups=${vn.get("group")?vn.get("group").split(","):null} embedded onExit=${()=>{}} />`}var mn=document.getElementById("app");ro==="screen"?ft(t`<${Vi} />`,mn):ro==="mirror"?ft(t`<${Ui} />`,mn):Ze&&vn.get("embed")?(document.body.classList.add("embed","solid"),ft(t`<${Ul} />`,mn)):Ze?ft(t`<${Vl} />`,mn):(document.body.classList.add("solid"),ft(t`<${ao} />`,mn));})();
