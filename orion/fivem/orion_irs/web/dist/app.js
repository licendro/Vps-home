(()=>{var hn,oe,Wa,io,Je,Ga,Qa,Ya,Zn,mn,qt,Xa,aa,ea,ta,Za,fn={},gn=[],oo=/acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i,kn=Array.isArray;function Oe(e,n){for(var a in n)e[a]=n[a];return e}function sa(e){e&&e.parentNode&&e.parentNode.removeChild(e)}function $t(e,n,a){var s,i,o,c={};for(o in n)o=="key"?s=n[o]:o=="ref"?i=n[o]:c[o]=n[o];if(arguments.length>2&&(c.children=arguments.length>3?hn.call(arguments,2):a),typeof e=="function"&&e.defaultProps!=null)for(o in e.defaultProps)c[o]===void 0&&(c[o]=e.defaultProps[o]);return vn(e,c,s,i,null)}function vn(e,n,a,s,i){var o={type:e,props:n,key:a,ref:s,__k:null,__:null,__b:0,__e:null,__c:null,constructor:void 0,__v:i??++Wa,__i:-1,__u:0};return i==null&&oe.vnode!=null&&oe.vnode(o),o}function Bt(e){return e.children}function bn(e,n){this.props=e,this.context=n}function dt(e,n){if(n==null)return e.__?dt(e.__,e.__i+1):null;for(var a;n<e.__k.length;n++)if((a=e.__k[n])!=null&&a.__e!=null)return a.__e;return typeof e.type=="function"?dt(e):null}function ro(e){if(e.__P&&e.__d){var n=e.__v,a=n.__e,s=[],i=[],o=Oe({},n);o.__v=n.__v+1,oe.vnode&&oe.vnode(o),ia(e.__P,o,n,e.__n,e.__P.namespaceURI,32&n.__u?[a]:null,s,a??dt(n),!!(32&n.__u),i),o.__v=n.__v,o.__.__k[o.__i]=o,ss(s,o,i),n.__e=n.__=null,o.__e!=a&&es(o)}}function es(e){if((e=e.__)!=null&&e.__c!=null)return e.__e=e.__c.base=null,e.__k.some(function(n){if(n!=null&&n.__e!=null)return e.__e=e.__c.base=n.__e}),es(e)}function na(e){(!e.__d&&(e.__d=!0)&&Je.push(e)&&!yn.__r++||Ga!=oe.debounceRendering)&&((Ga=oe.debounceRendering)||Qa)(yn)}function yn(){try{for(var e,n=1;Je.length;)Je.length>n&&Je.sort(Ya),e=Je.shift(),n=Je.length,ro(e)}finally{Je.length=yn.__r=0}}function ts(e,n,a,s,i,o,c,u,$,l,r){var v,d,m,g,y,w,A=s&&s.__k||gn,D=n.length;for($=lo(a,n,A,$,D),v=0;v<D;v++)(m=a.__k[v])!=null&&(d=m.__i!=-1&&A[m.__i]||fn,m.__i=v,w=ia(e,m,d,i,o,c,u,$,l,r),g=m.__e,m.ref&&d.ref!=m.ref&&(d.ref&&oa(d.ref,null,m),r.push(m.ref,m.__c||g,m)),y==null&&g!=null&&(y=g),4&m.__u?($=ns(m,$,e),d.__e&&(d.__e=null)):typeof m.type=="function"&&w!==void 0?$=w:g&&($=g.nextSibling),m.__u&=-7);return a.__e=y,$}function lo(e,n,a,s,i){var o,c,u,$,l,r=a.length,v=r,d=0;for(e.__k=new Array(i),o=0;o<i;o++)(c=n[o])!=null&&typeof c!="boolean"&&typeof c!="function"?(typeof c=="string"||typeof c=="number"||typeof c=="bigint"||c.constructor==String?c=e.__k[o]=vn(null,c,null,null,null):kn(c)?c=e.__k[o]=vn(Bt,{children:c},null,null,null):c.constructor===void 0&&c.__b>0?c=e.__k[o]=vn(c.type,c.props,c.key,c.ref?c.ref:null,c.__v):e.__k[o]=c,$=o+d,c.__=e,c.__b=e.__b+1,u=null,(l=c.__i=co(c,a,$,v))!=-1&&(v--,(u=a[l])&&(u.__u|=2)),u==null||u.__v==null?(l==-1&&(i>r?d--:i<r&&d++),typeof c.type!="function"&&(c.__u|=4)):l!=$&&(l==$-1?d--:l==$+1?d++:(l>$?d--:d++,c.__u|=4))):e.__k[o]=null;if(v)for(o=0;o<r;o++)(u=a[o])!=null&&!(2&u.__u)&&(u.__e==s&&(s=dt(u)),os(u,u));return s}function ns(e,n,a){var s,i;if(typeof e.type=="function"){for(s=e.__k,i=0;s&&i<s.length;i++)s[i]&&(s[i].__=e,n=ns(s[i],n,a));return n}e.__e!=n&&(n&&e.type&&!n.parentNode&&(n=dt(e)),n=a.insertBefore(e.__e,n||null));do n=n&&n.nextSibling;while(n!=null&&n.nodeType==8);return n}function co(e,n,a,s){var i,o,c,u=e.key,$=e.type,l=n[a],r=l!=null&&(2&l.__u)==0;if(l===null&&u==null||r&&u==l.key&&$==l.type)return a;if(s>(r?1:0)){for(i=a-1,o=a+1;i>=0||o<n.length;)if((l=n[c=i>=0?i--:o++])!=null&&!(2&l.__u)&&u==l.key&&$==l.type)return c}return-1}function Ka(e,n,a){n[0]=="-"?e.setProperty(n,a??""):e[n]=a==null?"":typeof a!="number"||oo.test(n)?a:a+"px"}function pn(e,n,a,s,i){var o,c;e:if(n=="style")if(typeof a=="string")e.style.cssText=a;else{if(typeof s=="string"&&(e.style.cssText=s=""),s)for(n in s)a&&n in a||Ka(e.style,n,"");if(a)for(n in a)s&&a[n]==s[n]||Ka(e.style,n,a[n])}else if(n[0]=="o"&&n[1]=="n")o=n!=(n=n.replace(Xa,"$1")),c=n.toLowerCase(),n=c in e||n=="onFocusOut"||n=="onFocusIn"?c.slice(2):n.slice(2),e.l||(e.l={}),e.l[n+o]=a,a?s?a[qt]=s[qt]:(a[qt]=aa,e.addEventListener(n,o?ta:ea,o)):e.removeEventListener(n,o?ta:ea,o);else{if(i=="http://www.w3.org/2000/svg")n=n.replace(/xlink(H|:h)/,"h").replace(/sName$/,"s");else if(n!="width"&&n!="height"&&n!="href"&&n!="list"&&n!="form"&&n!="tabIndex"&&n!="download"&&n!="rowSpan"&&n!="colSpan"&&n!="role"&&n!="popover"&&n in e)try{e[n]=a??"";break e}catch{}typeof a=="function"||(a==null||a===!1&&n[4]!="-"?e.removeAttribute(n):e.setAttribute(n,n=="popover"&&a==1?"":a))}}function Ja(e){return function(n){if(this.l){var a=this.l[n.type+e];if(n[mn]==null)n[mn]=aa++;else if(n[mn]<a[qt])return;return a(oe.event?oe.event(n):n)}}}function ia(e,n,a,s,i,o,c,u,$,l){var r,v,d,m,g,y,w,A,D,q,M,F,J,X,ye,ce,Z=n.type;if(n.constructor!==void 0)return null;128&a.__u&&($=!!(32&a.__u),o=[u=n.__e=a.__e]),(r=oe.__b)&&r(n);e:if(typeof Z=="function"){v=c.length;try{if(D=n.props,q=Z.prototype&&Z.prototype.render,M=(r=Z.contextType)&&s[r.__c],F=r?M?M.props.value:r.__:s,a.__c?A=(d=n.__c=a.__c).__=d.__E:(q?n.__c=d=new Z(D,F):(n.__c=d=new bn(D,F),d.constructor=Z,d.render=$o),M&&M.sub(d),d.state||(d.state={}),d.__n=s,m=d.__d=!0,d.__h=[],d._sb=[]),q&&d.__s==null&&(d.__s=d.state),q&&Z.getDerivedStateFromProps!=null&&(d.__s==d.state&&(d.__s=Oe({},d.__s)),Oe(d.__s,Z.getDerivedStateFromProps(D,d.__s))),g=d.props,y=d.state,d.__v=n,m)q&&Z.getDerivedStateFromProps==null&&d.componentWillMount!=null&&d.componentWillMount(),q&&d.componentDidMount!=null&&d.__h.push(d.componentDidMount);else{if(q&&Z.getDerivedStateFromProps==null&&D!==g&&d.componentWillReceiveProps!=null&&d.componentWillReceiveProps(D,F),n.__v==a.__v||!d.__e&&d.shouldComponentUpdate!=null&&d.shouldComponentUpdate(D,d.__s,F)===!1){n.__v!=a.__v&&(d.props=D,d.state=d.__s,d.__d=!1),n.__e=a.__e,n.__k=a.__k,n.__k.some(function(fe){fe&&(fe.__=n)}),gn.push.apply(d.__h,d._sb),d._sb=[],d.__h.length&&c.push(d),u=dt(a);break e}d.componentWillUpdate!=null&&d.componentWillUpdate(D,d.__s,F),q&&d.componentDidUpdate!=null&&d.__h.push(function(){d.componentDidUpdate(g,y,w)})}if(d.context=F,d.props=D,d.__P=e,d.__e=!1,J=oe.__r,X=0,q)d.state=d.__s,d.__d=!1,J&&J(n),r=d.render(d.props,d.state,d.context),gn.push.apply(d.__h,d._sb),d._sb=[];else do d.__d=!1,J&&J(n),r=d.render(d.props,d.state,d.context),d.state=d.__s;while(d.__d&&++X<25);d.state=d.__s,d.getChildContext!=null&&(s=Oe(Oe({},s),d.getChildContext())),q&&!m&&d.getSnapshotBeforeUpdate!=null&&(w=d.getSnapshotBeforeUpdate(g,y)),ye=r!=null&&r.type===Bt&&r.key==null?is(r.props.children):r,u=ts(e,kn(ye)?ye:[ye],n,a,s,i,o,c,u,$,l),d.base=n.__e,n.__u&=-161,d.__h.length&&c.push(d),A&&(d.__E=d.__=null)}catch(fe){if(c.length=v,n.__v=null,$||o!=null){if(fe.then){for(n.__u|=$?160:128;u&&u.nodeType==8&&u.nextSibling;)u=u.nextSibling;o!=null&&(o[o.indexOf(u)]=null),n.__e=u}else if(o!=null)for(ce=o.length;ce--;)sa(o[ce])}else n.__e=a.__e;n.__k==null&&(n.__k=a.__k||[]),fe.then||as(n),oe.__e(fe,n,a)}}else o==null&&n.__v==a.__v?(n.__k=a.__k,n.__e=a.__e):u=n.__e=uo(a.__e,n,a,s,i,o,c,$,l);return(r=oe.diffed)&&r(n),128&n.__u?void 0:u}function as(e){e&&(e.__c&&(e.__c.__e=!0),e.__k&&e.__k.some(as))}function ss(e,n,a){for(var s=0;s<a.length;s++)oa(a[s],a[++s],a[++s]);oe.__c&&oe.__c(n,e),e.some(function(i){try{e=i.__h,i.__h=[],e.some(function(o){o.call(i)})}catch(o){oe.__e(o,i.__v)}})}function is(e){return typeof e!="object"||e==null||e.__b>0?e:kn(e)?e.map(is):e.constructor!==void 0?null:Oe({},e)}function uo(e,n,a,s,i,o,c,u,$){var l,r,v,d,m,g,y,w=a.props||fn,A=n.props,D=n.type;if(D=="svg"?i="http://www.w3.org/2000/svg":D=="math"?i="http://www.w3.org/1998/Math/MathML":i||(i="http://www.w3.org/1999/xhtml"),o!=null){for(l=0;l<o.length;l++)if((m=o[l])&&"setAttribute"in m==!!D&&(D?m.localName==D:m.nodeType==3)){e=m,o[l]=null;break}}if(e==null){if(D==null)return document.createTextNode(A);e=document.createElementNS(i,D,A.is&&A),u&&(oe.__m&&oe.__m(n,o),u=!1),o=null}if(D==null)w===A||u&&e.data==A||(e.data=A);else{if(o=D=="textarea"&&A.defaultValue!=null?null:o&&hn.call(e.childNodes),!u&&o!=null)for(w={},l=0;l<e.attributes.length;l++)w[(m=e.attributes[l]).name]=m.value;for(l in w)m=w[l],l=="dangerouslySetInnerHTML"?v=m:l=="children"||l in A||l=="value"&&"defaultValue"in A||l=="checked"&&"defaultChecked"in A||pn(e,l,null,m,i);for(l in A)m=A[l],l=="children"?d=m:l=="dangerouslySetInnerHTML"?r=m:l=="value"?g=m:l=="checked"?y=m:u&&typeof m!="function"||w[l]===m||pn(e,l,m,w[l],i);if(r)u||v&&(r.__html==v.__html||r.__html==e.innerHTML)||(e.innerHTML=r.__html),n.__k=[];else if(v&&(e.innerHTML=""),ts(n.type=="template"?e.content:e,kn(d)?d:[d],n,a,s,D=="foreignObject"?"http://www.w3.org/1999/xhtml":i,o,c,o?o[0]:a.__k&&dt(a,0),u,$),o!=null)for(l=o.length;l--;)sa(o[l]);u&&D!="textarea"||(l="value",D=="progress"&&g==null?e.removeAttribute("value"):g!=null&&(g!==e[l]||D=="progress"&&!g||D=="option"&&g!=w[l])&&pn(e,l,g,w[l],i),l="checked",y!=null&&y!=e[l]&&pn(e,l,y,w[l],i))}return e}function oa(e,n,a){try{if(typeof e=="function"){var s=typeof e.__u=="function";s&&e.__u(),s&&n==null||(e.__u=e(n))}else e.current=n}catch(i){oe.__e(i,a)}}function os(e,n,a){var s,i;if(oe.unmount&&oe.unmount(e),(s=e.ref)&&(s.current&&s.current!=e.__e||oa(s,null,n)),(s=e.__c)!=null){if(s.componentWillUnmount)try{s.componentWillUnmount()}catch(o){oe.__e(o,n)}s.base=s.__P=s.__n=null}if(s=e.__k)for(i=0;i<s.length;i++)s[i]&&os(s[i],n,a||typeof e.type!="function");a||sa(e.__e),e.__c=e.__=e.__e=void 0}function $o(e,n,a){return this.constructor(e,a)}function pt(e,n,a){var s,i,o,c;n==document&&(n=document.documentElement),oe.__&&oe.__(e,n),i=(s=typeof a=="function")?null:a&&a.__k||n.__k,o=[],c=[],ia(n,e=(!s&&a||n).__k=$t(Bt,null,[e]),i||fn,fn,n.namespaceURI,!s&&a?[a]:i?null:n.firstChild?hn.call(n.childNodes):null,o,!s&&a?a:i?i.__e:n.firstChild,s,c),ss(o,e,c),e.props.children=null}function rs(e){function n(a){var s,i;return this.getChildContext||(s=new Set,(i={})[n.__c]=this,this.getChildContext=function(){return i},this.componentWillUnmount=function(){s=null},this.shouldComponentUpdate=function(o){this.props.value!=o.value&&s.forEach(function(c){c.__e=!0,na(c)})},this.sub=function(o){s.add(o);var c=o.componentWillUnmount;o.componentWillUnmount=function(){s&&s.delete(o),c&&c.call(o)}}),a.children}return n.__c="__cC"+Za++,n.__=e,n.Provider=n.__l=(n.Consumer=function(a,s){return a.children(s)}).contextType=n,n}hn=gn.slice,oe={__e:function(e,n,a,s){for(var i,o,c;n=n.__;)if((i=n.__c)&&!i.__)try{if((o=i.constructor)&&o.getDerivedStateFromError!=null&&(i.setState(o.getDerivedStateFromError(e)),c=i.__d),i.componentDidCatch!=null&&(i.componentDidCatch(e,s||{}),c=i.__d),c)return i.__E=i}catch(u){e=u}throw e}},Wa=0,io=function(e){return e!=null&&e.constructor===void 0},bn.prototype.setState=function(e,n){var a;a=this.__s!=null&&this.__s!=this.state?this.__s:this.__s=Oe({},this.state),typeof e=="function"&&(e=e(Oe({},a),this.props)),e&&Oe(a,e),e!=null&&this.__v&&(n&&this._sb.push(n),na(this))},bn.prototype.forceUpdate=function(e){this.__v&&(this.__e=!0,e&&this.__h.push(e),na(this))},bn.prototype.render=Bt,Je=[],Qa=typeof Promise=="function"?Promise.prototype.then.bind(Promise.resolve()):setTimeout,Ya=function(e,n){return e.__v.__b-n.__v.__b},yn.__r=0,Zn=Math.random().toString(8),mn="__d"+Zn,qt="__a"+Zn,Xa=/(PointerCapture)$|Capture$/i,aa=0,ea=Ja(!1),ta=Ja(!0),Za=0;var ht,ue,ra,ls,Ft=0,bs=[],pe=oe,cs=pe.__b,us=pe.__r,ds=pe.diffed,$s=pe.__c,ps=pe.unmount,ms=pe.__;function wn(e,n){pe.__h&&pe.__h(ue,e,Ft||n),Ft=0;var a=ue.__H||(ue.__H={__:[],__h:[]});return e>=a.__.length&&a.__.push({}),a.__[e]}function h(e){return Ft=1,po(ys,e)}function po(e,n,a){var s=wn(ht++,2);if(s.t=e,!s.__c&&(s.__=[a?a(n):ys(void 0,n),function(u){var $=s.__N?s.__N[0]:s.__[0],l=s.t($,u);$!==l&&(s.__N=[l,s.__[1]],s.__c.setState({}))}],s.__c=ue,!ue.__f)){var i=function(u,$,l){if(!s.__c.__H)return!0;var r=!1,v=s.__c.props!==u;if(s.__c.__H.__.some(function(m){if(m.__N){r=!0;var g=m.__[0];m.__=m.__N,m.__N=void 0,g!==m.__[0]&&(v=!0)}}),o){var d=o.call(this,u,$,l);return r?d||v:d}return!r||v};ue.__f=!0;var o=ue.shouldComponentUpdate,c=ue.componentWillUpdate;ue.componentWillUpdate=function(u,$,l){if(this.__e){var r=o;o=void 0,i(u,$,l),o=r}c&&c.call(this,u,$,l)},ue.shouldComponentUpdate=i}return s.__N||s.__}function V(e,n){var a=wn(ht++,3);!pe.__s&&gs(a.__H,n)&&(a.__=e,a.u=n,ue.__H.__h.push(a))}function be(e){return Ft=5,mt(function(){return{current:e}},[])}function mt(e,n){var a=wn(ht++,7);return gs(a.__H,n)&&(a.__=e(),a.__H=n,a.__h=e),a.__}function ca(e,n){return Ft=8,mt(function(){return e},n)}function fs(e){var n=ue.context[e.__c],a=wn(ht++,9);return a.c=e,n?(a.__==null&&(a.__=!0,n.sub(ue)),n.props.value):e.__}function mo(){for(var e;e=bs.shift();){var n=e.__H;if(e.__P&&n)try{n.__h.some(xn),n.__h.some(la),n.__h=[]}catch(a){n.__h=[],pe.__e(a,e.__v)}}}pe.__b=function(e){ue=null,cs&&cs(e)},pe.__=function(e,n){e&&n.__k&&n.__k.__m&&(e.__m=n.__k.__m),ms&&ms(e,n)},pe.__r=function(e){us&&us(e),ht=0;var n=(ue=e.__c).__H;n&&(ra===ue?(n.__h=[],ue.__h=[],n.__.some(function(a){a.__N&&(a.__=a.__N),a.u=a.__N=void 0})):(n.__h.some(xn),n.__h.some(la),n.__h=[],ht=0)),ra=ue},pe.diffed=function(e){ds&&ds(e);var n=e.__c;n&&n.__H&&(n.__H.__h.length&&(bs.push(n)!==1&&ls===pe.requestAnimationFrame||((ls=pe.requestAnimationFrame)||vo)(mo)),n.__H.__.some(function(a){a.u&&(a.__H=a.u,a.u=void 0)})),ra=ue=null},pe.__c=function(e,n){n.some(function(a){try{a.__h.some(xn),a.__h=a.__h.filter(function(s){return!s.__||la(s)})}catch(s){n.some(function(i){i.__h&&(i.__h=[])}),n=[],pe.__e(s,a.__v)}}),$s&&$s(e,n)},pe.unmount=function(e){ps&&ps(e);var n,a=e.__c;a&&a.__H&&(a.__H.__.some(function(s){try{xn(s)}catch(i){n=i}}),a.__H=void 0,n&&pe.__e(n,a.__v))};var vs=typeof requestAnimationFrame=="function";function vo(e){var n,a=function(){clearTimeout(s),vs&&cancelAnimationFrame(n),setTimeout(e)},s=setTimeout(a,35);vs&&(n=requestAnimationFrame(a))}function xn(e){var n=ue,a=e.__c;typeof a=="function"&&(e.__c=void 0,a()),ue=n}function la(e){var n=ue;e.__c=e.__(),ue=n}function gs(e,n){return!e||e.length!==n.length||n.some(function(a,s){return a!==e[s]})}function ys(e,n){return typeof n=="function"?n(e):n}var ks=function(e,n,a,s){var i;n[0]=0;for(var o=1;o<n.length;o++){var c=n[o++],u=n[o]?(n[0]|=c?1:2,a[n[o++]]):n[++o];c===3?s[0]=u:c===4?s[1]=Object.assign(s[1]||{},u):c===5?(s[1]=s[1]||{})[n[++o]]=u:c===6?s[1][n[++o]]+=u+"":c?(i=e.apply(u,ks(e,u,a,["",null])),s.push(i),u[0]?n[0]|=2:(n[o-2]=0,n[o]=i)):s.push(u)}return s},hs=new Map;function kt(e){var n=hs.get(this);return n||(n=new Map,hs.set(this,n)),(n=ks(this,n.get(e)||(n.set(e,n=function(a){for(var s,i,o=1,c="",u="",$=[0],l=function(d){o===1&&(d||(c=c.replace(/^\s*\n\s*|\s*\n\s*$/g,"")))?$.push(0,d,c):o===3&&(d||c)?($.push(3,d,c),o=2):o===2&&c==="..."&&d?$.push(4,d,0):o===2&&c&&!d?$.push(5,0,!0,c):o>=5&&((c||!d&&o===5)&&($.push(o,0,c,i),o=6),d&&($.push(o,d,0,i),o=6)),c=""},r=0;r<a.length;r++){r&&(o===1&&l(),l(r));for(var v=0;v<a[r].length;v++)s=a[r][v],o===1?s==="<"?(l(),$=[$],o=3):c+=s:o===4?c==="--"&&s===">"?(o=1,c=""):c=s+c[0]:u?s===u?u="":c+=s:s==='"'||s==="'"?u=s:s===">"?(l(),o=1):o&&(s==="="?(o=5,i=c,c=""):s==="/"&&(o<5||a[r][v+1]===">")?(l(),o===3&&($=$[0]),o=$,($=$[0]).push(2,0,o),o=0):s===" "||s==="	"||s===`
`||s==="\r"?(l(),o=2):c+=s),o===3&&c==="!--"&&(o=4,$=$[0])}return l(),$}(e)),n),arguments,[])).length>1?n:n[0]}var xs=typeof location<"u"&&String(location.hostname||"").startsWith("cfx-nui-")?location.hostname.slice(8):null,We=typeof window<"u"&&(typeof window.GetParentResourceName=="function"||!!xs),ws=xs||(We?window.GetParentResourceName():"orion_irs"),ua="orion.token",xt={get token(){try{return sessionStorage.getItem(ua)||""}catch{return""}},set token(e){try{e?sessionStorage.setItem(ua,e):sessionStorage.removeItem(ua)}catch{}}},_s=We?"":location.pathname.replace(/\/[^/]*$/,"").replace(/\/$/,""),Ve=class extends Error{constructor(n,a){super(n),this.code=a}},_n=new Set,Cs=e=>(_n.add(e),()=>_n.delete(e));async function C(e,n={}){let a;try{if(We)a=await(await fetch(`https://${ws}/rpc`,{method:"POST",headers:{"Content-Type":"application/json; charset=UTF-8"},body:JSON.stringify({method:e,params:n})})).json();else{let s=await fetch(`${_s}/api/orion/rpc`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${xt.token}`},body:JSON.stringify({method:e,params:n})});if(s.status===401)throw xt.token="",_n.forEach(i=>i()),new Ve("Session expirée, reconnectez-vous.","auth");a=await s.json()}}catch(s){throw s instanceof Ve?s:new Ve(We?"Pas de réponse du serveur.":"Serveur injoignable.","network")}if(!a)throw new Ve("Pas de réponse du serveur.","network");if(a.error)throw new Ve(a.error,a.code);return a.data}async function Ot(e,n={}){if(!We)return null;try{return await(await fetch(`https://${ws}/${e}`,{method:"POST",headers:{"Content-Type":"application/json; charset=UTF-8"},body:JSON.stringify(n)})).json()}catch{return null}}async function As(e,n){let a=await fetch(`${_s}/api/orion/auth/login`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({handle:e,password:n})}),s=await a.json().catch(()=>({}));if(!a.ok||!s.token)throw new Ve(s.error||"Identifiants incorrects.","auth");return xt.token=s.token,s}function Ts(){xt.token="",_n.forEach(e=>e())}var da=kt.bind($t),$a={x:"M6 6l12 12M18 6 6 18",check:"m5 12 5 5 9-10",plus:"M12 5v14M5 12h14",minus:"M5 12h14",search:"M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM20 20l-4-4",inbox:"M4 13l2-8h12l2 8M4 13v6h16v-6M4 13h5l1 2h4l1-2h5",folder:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",file:"M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6",doc:"M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5",pen:"M4 20h4L19 9l-4-4L4 16zM13 7l4 4",user:"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6",users:"M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.5a3 3 0 0 1 0 6M18 14.5c2 .6 3.5 2.3 3.5 5",building:"M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5M9 10h.01M15 10h.01M9 13h.01M15 13h.01",bank:"M3 10h18L12 4zM5 10v8M9 10v8M15 10v8M19 10v8M3 20h18",chart:"M4 20V10M10 20V4M16 20v-7M22 20H2",trend:"M3 17l6-6 4 4 8-8M15 7h6v6",shield:"M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",seal:"M12 2l2.4 2.1 3.2-.4.9 3.1 2.8 1.6-1.2 3 1.2 3-2.8 1.6-.9 3.1-3.2-.4L12 22l-2.4-2.1-3.2.4-.9-3.1-2.8-1.6 1.2-3-1.2-3 2.8-1.6.9-3.1 3.2.4z",scale:"M12 3v18M5 21h14M4 8h16M7 8l-3 7h6zM17 8l-3 7h6z",coins:"M9 8c3.9 0 7-1.3 7-3s-3.1-3-7-3-7 1.3-7 3 3.1 3 7 3zM2 5v4c0 1.7 3.1 3 7 3M2 9v4c0 1.7 3.1 3 7 3M2 13v4c0 1.7 3.1 3 7 3M15 12c3.9 0 7-1.3 7-3M22 9v10c0 1.7-3.1 3-7 3s-7-1.3-7-3v-6",receipt:"M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3",calendar:"M4 6h16v15H4zM4 10h16M8 3v5M16 3v5",clock:"M12 7v5l3 2M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z",bell:"M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0",mail:"M3 6h18v12H3zM3 7l9 7 9-7",chat:"M4 4h16v12H7l-3 3z",note:"M5 3h10l4 4v14H5zM15 3v4h4M8 12h8M8 16h6",pin:"M12 21s-7-6.2-7-12a7 7 0 1 1 14 0c0 5.8-7 12-7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",lock:"M6 11h12v10H6zM8 11V7a4 4 0 1 1 8 0v4",unlock:"M6 11h12v10H6zM8 11V7a4 4 0 0 1 7.5-2",eye:"M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",eyeOff:"M3 3l18 18M10.6 10.6a3 3 0 0 0 4.2 4.2M9.9 5.2A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7c1.6 0 3-.4 4.3-1",monitor:"M3 4h18v12H3zM8 20h8M12 16v4",tablet:"M6 2h12a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2",settings:"M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",power:"M12 3v9M6.3 6.3a8 8 0 1 0 11.4 0",logout:"M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11",home:"M3 11 12 4l9 7v9H3zM9 20v-6h6v6",grid:"M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",menu:"M4 6h16M4 12h16M4 18h16",back:"M15 6l-6 6 6 6",next:"M9 6l6 6-6 6",down:"M6 9l6 6 6-6",up:"M6 15l6-6 6 6",max:"M5 5h14v14H5z",min:"M5 18h14",restore:"M8 8h11v11H8zM5 16V5h11",alert:"M12 3 2 21h20zM12 10v4M12 17h.01",info:"M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 11v5M12 8h.01",flag:"M5 21V4M5 4h11l-2 4 2 4H5",link:"M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1",download:"M12 3v12M7 10l5 5 5-5M4 21h16",upload:"M12 21V9M7 14l5-5 5 5M4 3h16",print:"M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z",trash:"M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14",refresh:"M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7",send:"M4 12 20 4l-6 16-3-7z",star:"M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",target:"M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zM12 12h.01",magnifier:"M10 4a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM21 21l-6.5-6.5M8 10h4M10 8v4",briefcase:"M3 8h18v12H3zM8 8V5h8v3M3 13h18",wifi:"M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01",wifiOff:"M3 3l18 18M8.5 16a5 5 0 0 1 7 0M5 12.5a10 10 0 0 1 5-2.7M2 9a15 15 0 0 1 5.5-3.3M14 9.6a10 10 0 0 1 5 2.9M17.5 6.2A15 15 0 0 1 22 9M12 19.5h.01",network:"M12 3v6M5 21v-4h14v4M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 15v2",cast:"M3 8V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6M3 12a8 8 0 0 1 8 8M3 16a4 4 0 0 1 4 4M3 20h.01",megaphone:"M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1zM17 9a4 4 0 0 1 0 6",hand:"M8 13V5a1.5 1.5 0 0 1 3 0v6M11 10V4a1.5 1.5 0 0 1 3 0v6M14 10V5.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7 6 6 0 0 1-5-3l-2.6-4.4a1.5 1.5 0 0 1 2.6-1.5L8 15",gavel:"M14 4l6 6M4 20l8-8M11 7l6 6M9 9l6-6 6 6-6 6zM3 21h8",tasks:"M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"};function ne({name:e,size:n=18,stroke:a=1.8,style:s,title:i}){let o=$a[e]||$a.info;return da`<svg viewBox="0 0 24 24" width=${n} height=${n} fill="none" stroke="currentColor" stroke-width=${a}
    stroke-linecap="round" stroke-linejoin="round" style=${s} aria-hidden=${i?void 0:"true"}>${i?da`<title>${i}</title>`:null}<path d=${o} /></svg>`}var Gl=Object.keys($a);function he({size:e=34,text:n="GOVERNMENT OF SAN ANDREAS"}){let a="sealpath"+e;return da`<svg class="seal" viewBox="0 0 100 100" width=${e} height=${e} aria-hidden="true">
    <circle cx="50" cy="50" r="48" fill="#0B1628" stroke="#D4AF37" stroke-width="2.5" />
    <circle cx="50" cy="50" r="38" fill="none" stroke="#D4AF37" stroke-width="1" />
    <defs><path id=${a} d="M50,50 m-42,0 a42,42 0 1,1 84,0 a42,42 0 1,1 -84,0" /></defs>
    <text font-size="7.2" fill="#D4AF37" font-family="Georgia,serif" letter-spacing="1.6"><textPath href=${"#"+a}>${n} • DEPT. OF FINANCE •</textPath></text>
    <path d="M50 24 l5 10 11 1.6-8 7.8 1.9 11L50 49.2 40.1 54.4 42 43.4l-8-7.8L45 34z" fill="#D4AF37" />
    <path d="M30 62h40M33 67h34M36 72h28" stroke="#D4AF37" stroke-width="2.2" stroke-linecap="round" />
  </svg>`}var de=kt.bind($t),wt=["var(--c1)","var(--c2)","var(--c3)","var(--c4)","var(--c5)","var(--c6)"],pa=new Intl.NumberFormat("fr-FR",{maximumFractionDigits:1}),Cn=e=>{let n=Math.abs(e);return n>=1e6?pa.format(e/1e6)+" M":n>=1e3?pa.format(e/1e3)+" k":pa.format(e)};function bo(e,n,a=4){e===n&&(n=e+1);let s=n-e,i=s/a,o=10**Math.floor(Math.log10(i)),c=[1,2,2.5,5,10].map(r=>r*o).find(r=>s/r<=a)||10*o,u=Math.floor(e/c)*c,$=Math.ceil(n/c)*c,l=[];for(let r=u;r<=$+c/2;r+=c)l.push(+r.toFixed(10));return l}function me({labels:e=[],series:n=[],height:a=220,format:s=Cn,zero:i=!0}){let[o,c]=h(null),u=640,$=a,l=52,r=12,v=12,d=26,m=n.flatMap(M=>M.values).filter(Number.isFinite);if(!m.length||e.length<1)return de`<div class="empty">Pas encore de données.</div>`;let g=bo(i?Math.min(0,...m):Math.min(...m),Math.max(...m)),y=g[0],w=g[g.length-1],A=M=>l+(e.length===1?(u-l-r)/2:M/(e.length-1)*(u-l-r)),D=M=>v+(1-(M-y)/(w-y||1))*($-v-d),q=Math.ceil(e.length/8);return de`<div style="position:relative">
    <svg viewBox=${`0 0 ${u} ${$}`} width="100%" style="display:block" onMouseLeave=${()=>c(null)}>
      ${g.map(M=>de`<g><line x1=${l} x2=${u-r} y1=${D(M)} y2=${D(M)} stroke="var(--line)" /><text x=${l-6} y=${D(M)+4} text-anchor="end" font-size="10.5" fill="var(--faint)">${Cn(M)}</text></g>`)}
      ${e.map((M,F)=>F%q===0?de`<text x=${A(F)} y=${$-7} text-anchor="middle" font-size="10.5" fill="var(--faint)">${M}</text>`:null)}
      ${n.map((M,F)=>{let J=M.values.map((X,ye)=>Number.isFinite(X)?`${A(ye)},${D(X)}`:null).filter(Boolean).join(" ");return de`<polyline points=${J} fill="none" stroke=${M.color||wt[F%6]} stroke-width="2" stroke-dasharray=${M.dashed?"5 4":""} stroke-linejoin="round" />`})}
      ${o!==null?de`<line x1=${A(o)} x2=${A(o)} y1=${v} y2=${$-d} stroke="var(--line-strong)" />`:null}
      ${o!==null?n.map((M,F)=>Number.isFinite(M.values[o])?de`<circle cx=${A(o)} cy=${D(M.values[o])} r="3.5" fill=${M.color||wt[F%6]} />`:null):null}
      ${e.map((M,F)=>de`<rect x=${A(F)-(u-l-r)/Math.max(1,e.length-1)/2} y=${v} width=${(u-l-r)/Math.max(1,e.length-1)} height=${$-v-d} fill="transparent" onMouseEnter=${()=>c(F)} />`)}
    </svg>
    ${n.length>1?de`<div class="row wrap" style="gap:14px;font-size:12px;margin-top:4px">${n.map((M,F)=>de`<span class="row" style="gap:6px"><i style=${`width:12px;height:3px;background:${M.color||wt[F%6]};display:inline-block`}></i>${M.label}</span>`)}</div>`:null}
    ${o!==null?de`<div class="card" style=${"position:absolute;top:0;right:0;padding:6px 10px;font-size:12px;pointer-events:none"}>
      <div class="faint">${e[o]}</div>${n.map(M=>de`<div>${M.label} : <b class="num">${Number.isFinite(M.values[o])?s(M.values[o]):"—"}</b></div>`)}</div>`:null}
  </div>`}function Qe({items:e=[],format:n=Cn,max:a}){if(!e.length)return de`<div class="empty">Pas encore de données.</div>`;let s=a||Math.max(...e.map(i=>Math.abs(i.value)||0))||1;return de`<div class="col" style="gap:7px">${e.map((i,o)=>de`<div>
    <div class="row between" style="font-size:12.5px"><span class="ellipsis">${i.label}</span><span class="num">${n(i.value)}${i.note?de` <span class="faint">${i.note}</span>`:null}</span></div>
    <div style="height:7px;background:var(--bg-2);border-radius:4px;overflow:hidden"><div style=${`height:100%;width:${Math.max(1,Math.abs(i.value)/s*100)}%;background:${i.color||(i.value<0?"var(--bad)":wt[o%6])}`}></div></div>
  </div>`)}</div>`}function Vt({items:e=[],size:n=150,format:a=Cn}){let s=e.reduce((c,u)=>c+Math.max(0,u.value||0),0);if(!s)return de`<div class="empty">Pas encore de données.</div>`;let i=0,o=15.915;return de`<div class="row" style="gap:16px;align-items:center">
    <svg viewBox="0 0 42 42" width=${n} height=${n}>${e.map((c,u)=>{let $=Math.max(0,c.value)/s*100,l=25-i;return i+=$,de`<circle cx="21" cy="21" r=${o} fill="none" stroke=${wt[u%6]} stroke-width="6" stroke-dasharray=${`${$} ${100-$}`} stroke-dashoffset=${l}><title>${c.label} : ${a(c.value)}</title></circle>`})}</svg>
    <div class="col" style="gap:4px;font-size:12.5px">${e.map((c,u)=>de`<span class="row" style="gap:7px"><i style=${`width:10px;height:10px;border-radius:2px;background:${wt[u%6]};display:inline-block`}></i>${c.label} <b class="num">${Math.round(c.value/s*100)} %</b></span>`)}</div>
  </div>`}function Ut({value:e=0,label:n="",invert:a=!1,size:s=120}){let i=Math.max(0,Math.min(100,Number(e)||0)),o=a?100-i:i,c=o>=75?"var(--ok)":o>=50?"var(--warn)":"var(--bad)",u=i/100*Math.PI,$=40,l=50-$*Math.cos(u),r=50-$*Math.sin(u);return de`<svg viewBox="0 0 100 60" width=${s} height=${s*.6}>
    <path d="M10 50 A40 40 0 0 1 90 50" fill="none" stroke="var(--bg-2)" stroke-width="9" stroke-linecap="round" />
    <path d=${`M10 50 A40 40 0 0 1 ${l.toFixed(2)} ${r.toFixed(2)}`} fill="none" stroke=${c} stroke-width="9" stroke-linecap="round" />
    <text x="50" y="47" text-anchor="middle" font-size="17" font-weight="700" fill="var(--text)">${Math.round(i)}</text>
    ${n?de`<text x="50" y="58" text-anchor="middle" font-size="7.5" fill="var(--faint)">${n}</text>`:null}
  </svg>`}var t=kt.bind($t);var fo=new Intl.NumberFormat("fr-FR"),x=e=>e==null||Number.isNaN(Number(e))?"—":`${fo.format(Math.round(Number(e)))} $`,Ie=(e,n=0)=>e==null||Number.isNaN(Number(e))?"—":new Intl.NumberFormat("fr-FR",{maximumFractionDigits:n,minimumFractionDigits:n}).format(Number(e)),ge=(e,n=1)=>e==null||!Number.isFinite(Number(e))?"—":`${Ie(Number(e)*100,n)} %`,U=e=>e?new Date(typeof e=="string"&&/^\d{4}-\d{2}-\d{2}$/.test(e)?e+"T12:00:00":Number(e)||e).toLocaleDateString("fr-FR"):"—",N=e=>e?new Date(Number(e)||e).toLocaleString("fr-FR",{dateStyle:"short",timeStyle:"short"}):"—";function $e(e){if(!e)return"—";let n=Math.round((Date.now()-Number(e))/1e3);return n<60?"à l'instant":n<3600?`il y a ${Math.floor(n/60)} min`:n<86400?`il y a ${Math.floor(n/3600)} h`:n<7*86400?`il y a ${Math.floor(n/86400)} j`:U(e)}var re=(...e)=>e.filter(Boolean).join(" "),Ee=rs(null),se=()=>fs(Ee);function ie(e,n){return e?!n||n==="any"||n==="citizen"?!0:Array.isArray(n)?n.some(a=>ie(e,a)):n==="boss"?!!e.boss:n==="gov"?!!e.service||e.governor:n==="mcca"?e.mcca||e.governor:n.startsWith("mcca.")?e.governor||e.mcca&&!!(e.perms||{})[n.slice(5)]:n.startsWith("service.")?e.governor||!!e.service&&!!(e.service.perms||{})[n.slice(8)]:n==="staff"?e.mcca||e.judge||e.governor:!!e[n]:!1}function T(e,n={},a=[]){let[s,i]=h({data:null,error:null,loading:!!e}),o=be(0),c=ca(async()=>{if(!e){i({data:null,error:null,loading:!1});return}let u=++o.current;i($=>({...$,loading:!0,error:null}));try{let $=await C(e,n);u===o.current&&i({data:$,error:null,loading:!1})}catch($){u===o.current&&i({data:null,error:$.message||String($),loading:!1})}},[e,JSON.stringify(n)]);return V(()=>{c()},[c,...a]),{...s,reload:c,setData:u=>i($=>({...$,data:typeof u=="function"?u($.data):u}))}}function j(){let[e,n]=h(!1);return[ca(async(s,i)=>{n(!0);try{let o=await s();return i&&ve(i,"ok"),o}catch(o){ve(o.message||String(o),"bad");return}finally{n(!1)}},[]),e]}var An=null;function ve(e,n=""){An&&An({text:e,kind:n,id:Math.random()})}function _t(){let[e,n]=h([]);return V(()=>(An=a=>{n(s=>[...s.slice(-4),a]),setTimeout(()=>n(s=>s.filter(i=>i.id!==a.id)),4200)},()=>{An=null}),[]),t`<div class="toasts">${e.map(a=>t`<div key=${a.id} class=${re("toast",a.kind)}>${a.text}</div>`)}</div>`}function p({kind:e="",size:n="",icon:a,children:s,busy:i,...o}){return t`<button type="button" class=${re("btn",e,n)} disabled=${i||o.disabled} ...${o}>
    ${i?t`<span class="spinner" style="width:13px;height:13px"></span>`:a?t`<${ne} name=${a} />`:null}${s}</button>`}function f({label:e,hint:n,error:a,children:s,style:i}){return t`<div class="field" style=${i}>${e?t`<label>${e}</label>`:null}${s}${a?t`<div class="err">${a}</div>`:n?t`<div class="hint">${n}</div>`:null}</div>`}var S=e=>t`<input class="input" ...${e} />`,G=e=>t`<textarea class="textarea" ...${e}></textarea>`;function R({options:e=[],placeholder:n,...a}){return t`<select class="select" ...${a}>
    ${n!==void 0?t`<option value="">${n}</option>`:null}
    ${e.map(s=>typeof s=="object"?t`<option value=${s.value}>${s.label}</option>`:t`<option value=${s}>${s}</option>`)}
  </select>`}var ee=({label:e,checked:n,onChange:a})=>t`<label class="check"><input type="checkbox" checked=${n} onChange=${s=>a(s.currentTarget.checked)} />${e}</label>`;function b({title:e,actions:n,children:a,class:s,flush:i,style:o}){return t`<section class=${re("card",i&&"flush",s)} style=${o}>
    ${e||n?t`<div class="row between" style=${i?"padding:12px 14px 0":""}><h3 class="card-title" style="margin:0">${e}</h3>${n?t`<div class="row">${n}</div>`:null}</div>`:null}
    ${e||n?t`<div style="height:10px"></div>`:null}
    ${a}
  </section>`}function z({title:e,sub:n,actions:a,children:s}){return t`<div class="page">
    <div class="page-head"><div><h1>${e}</h1>${n?t`<div class="sub">${n}</div>`:null}</div>${a?t`<div class="row wrap">${a}</div>`:null}</div>
    ${s}
  </div>`}function L({label:e,value:n,delta:a,tone:s,hint:i}){return t`<div class="card stat"><div class="l">${e}</div><div class=${re("v",s)}>${n}</div>${a?t`<div class=${re("d",a.tone)}>${a.text}</div>`:null}${i?t`<div class="d faint">${i}</div>`:null}</div>`}var k=({tone:e="",children:n})=>t`<span class=${re("badge",e)}>${n}</span>`;function P({columns:e,rows:n,onRow:a,selected:s,empty:i="Aucun élément.",rowKey:o="id",maxHeight:c}){return!n||!n.length?t`<${B} text=${i} />`:t`<div class="table-wrap" style=${c?`max-height:${c}px`:""}><table class="table">
    <thead><tr>${e.map(u=>t`<th class=${u.num?"num":""} style=${u.width?`width:${u.width}`:""}>${u.label}</th>`)}</tr></thead>
    <tbody>${n.map((u,$)=>t`<tr key=${u[o]??$} class=${re(a&&"click",s&&u[o]===s&&"sel")} onClick=${a?()=>a(u):void 0}>
      ${e.map(l=>t`<td class=${l.num?"num":""}>${l.render?l.render(u):u[l.key]??"—"}</td>`)}
    </tr>`)}</tbody>
  </table></div>`}var B=({text:e="Rien à afficher.",icon:n="inbox"})=>t`<div class="empty"><${ne} name=${n} />${e}</div>`,Me=({text:e="Chargement…"})=>t`<div class="loading"><span class="spinner"></span>${e}</div>`,Ye=({error:e,onRetry:n})=>t`<div class="alert bad row between"><span>${e}</span>${n?t`<${p} size="sm" onClick=${n}>Réessayer</${p}>`:null}</div>`;function _({state:e,children:n,empty:a}){return e.loading&&!e.data?t`<${Me} />`:e.error?t`<${Ye} error=${e.error} onRetry=${e.reload} />`:a&&(!e.data||Array.isArray(e.data)&&!e.data.length)?t`<${B} text=${a} />`:n(e.data)}function Q({tabs:e,value:n,onChange:a}){return t`<div class="tabs">${e.map(s=>t`<button class=${s.id===n?"on":""} onClick=${()=>a(s.id)}>${s.label}${s.count?t` <span class="badge gold">${s.count}</span>`:null}</button>`)}</div>`}function I({title:e,onClose:n,children:a,footer:s,wide:i}){return V(()=>{let o=c=>{c.key==="Escape"&&n&&n()};return window.addEventListener("keydown",o),()=>window.removeEventListener("keydown",o)},[n]),t`<div class="modal-bg" onMouseDown=${o=>{o.target===o.currentTarget&&n&&n()}}>
    <div class=${re("modal",i&&"wide")}>
      <div class="modal-head"><h2>${e}</h2>${n?t`<${p} kind="ghost" size="sm" icon="x" onClick=${n} />`:null}</div>
      <div class="modal-body">${a}</div>
      ${s?t`<div class="modal-foot">${s}</div>`:null}
    </div></div>`}var Tn=null;function O(e,n="",{danger:a=!1,okLabel:s="Confirmer",input:i=null}={}){return new Promise(o=>{Tn?Tn({title:e,text:n,danger:a,okLabel:s,input:i,resolve:o}):o(window.confirm(e))})}function Ct(){let[e,n]=h(null),[a,s]=h("");if(V(()=>(Tn=c=>{s(""),n(c)},()=>{Tn=null}),[]),!e)return null;let i=c=>{e.resolve(c),n(null)},o=!!e.input;return t`<${I} title=${e.title} onClose=${()=>i(o?null:!1)} footer=${t`
    <${p} onClick=${()=>i(o?null:!1)}>Annuler</${p}>
    <${p} kind=${e.danger?"danger":"primary"} disabled=${o&&e.input.required&&!a.trim()} onClick=${()=>i(o?a.trim():!0)}>${e.okLabel}</${p}>`}>
    ${e.text?t`<div>${e.text}</div>`:null}
    ${o?t`<${f} label=${e.input.label}><${G} value=${a} onInput=${c=>s(c.currentTarget.value)} placeholder=${e.input.placeholder||""} /></${f}>`:null}
  </${I}>`}var te=({items:e})=>t`<dl class="kv">${e.filter(Boolean).map(([n,a])=>t`<dt>${n}</dt><dd>${a??"—"}</dd>`)}</dl>`;function ae({value:e,onInput:n,placeholder:a="Rechercher…",style:s}){return t`<div style=${`position:relative;${s||""}`}><span style="position:absolute;left:9px;top:8px;opacity:.6"><${ne} name="search" size=${16} /></span>
    <input class="input" style="padding-left:32px" value=${e} onInput=${i=>n(i.currentTarget.value)} placeholder=${a} /></div>`}function H({status:e,map:n}){let s=(n||go)[e]||[e,""];return t`<${k} tone=${s[1]}>${s[0]}</${k}>`}var go={draft:["Brouillon",""],submitted:["Déposé","info"],review:["En instruction","gold"],missing:["Pièces manquantes","warn"],accepted:["Accepté","ok"],refused:["Refusé","bad"],closed:["Clos",""],pending:["En attente","warn"],paid:["Payé","ok"],active:["Actif","ok"],expired:["Expiré",""],revoked:["Révoqué","bad"],open:["Ouvert","info"],done:["Terminé","ok"],failed:["Échec","bad"],signed:["Signé","ok"],validated:["Validé","ok"],cancelled:["Annulé",""]};function le({href:e,children:n}){return e?t`<a href=${e} onClick=${s=>{s.preventDefault(),typeof window.invokeNative=="function"?window.invokeNative("openUrl",e):window.open(e,"_blank","noopener")}} rel="noopener noreferrer">${n||e.replace(/^https:\/\//,"").slice(0,48)}</a>`:"—"}var Sn=new Map;function K(e){if(Sn.has(e.id))throw new Error(`app déjà enregistrée : ${e.id}`);Sn.set(e.id,{devices:["pc","tablet","web"],group:"system",order:50,need:"any",...e})}var Te=e=>Sn.get(e),At={citizen:"Mon espace citoyen",business:"Espace entreprise",service:"Mon service",mcca:"M.C.C.A — Pôle finance",justice:"Justice",gov:"Gouvernement",system:"Système"};function je(e){return e?[...Sn.values()].filter(n=>n.devices.includes(e.device)&&ie(e.role,n.need)).sort((n,a)=>n.order-a.order||n.title.localeCompare(a.title)):[]}var Ss="Le mot de passe du site se change en jeu (tablette ou poste) : votre personnage y est authentifié par le serveur.";function yo(){let e=se(),[n,a]=h(""),[s,i]=h(""),[o,c]=j(),u=e.device!=="web",$=async()=>{if(n!==s)return o(async()=>{throw new Error("Les deux mots de passe ne correspondent pas.")});let r=await o(()=>C("account.setWebPassword",{password:n}),"Accès au site activé.");return r&&(a(""),i(""),e.refresh&&e.refresh()),r},l=e.role;return t`<${z} title="Mon compte" sub="Compte lié à votre personnage, créé automatiquement.">
    <div class="grid c2">
      <${b} title="Identité">
        <${te} items=${[["Nom",l.name],["Identifiant du site",t`<code class="mono gold">${e.account.handle}</code>`],["Métier",l.job||"—"],["Grade",l.gradeLabel||"—"],["Habilitations",t`<span class="row wrap" style="gap:5px">${[t`<${k}>Citoyen</${k}>`,l.boss&&t`<${k} tone="info">Direction · ${l.boss.label}</${k}>`,l.service&&t`<${k} tone="gold">${l.service.label}</${k}>`,l.governor&&t`<${k} tone="gold">Gouverneur</${k}>`,l.judge&&t`<${k} tone="info">Magistrat</${k}>`].filter(Boolean)}</span>`]]} />
      </${b}>
      <${b} title="Accès au site web">
        <div class="col">
          <div class=${e.account.webAccess?"alert ok":"alert info"}>${e.account.webAccess?"Accès au site actif.":"L'accès au site n'est pas encore activé."}
            ${" "}Connectez-vous avec l'identifiant <b class="mono">${e.account.handle}</b>.</div>
          ${u?t`
            <${f} label="Nouveau mot de passe" hint="8 caractères minimum. Il remplace l'ancien et déconnecte les autres sessions."><${S} type="password" value=${n} onInput=${r=>a(r.currentTarget.value)} /></${f}>
            <${f} label="Confirmer"><${S} type="password" value=${s} onInput=${r=>i(r.currentTarget.value)} /></${f}>
            <div class="row end">
              ${e.account.webAccess?t`<${p} kind="danger" busy=${c} onClick=${()=>o(()=>C("account.revokeWeb"),"Accès au site révoqué.").then(()=>e.refresh&&e.refresh())}>Révoquer l'accès</${p}>`:null}
              <${p} kind="primary" busy=${c} disabled=${n.length<8} onClick=${$}>${e.account.webAccess?"Changer le mot de passe":"Activer l'accès"}</${p}>
            </div>`:t`<div class="muted">${Ss}</div>`}
        </div>
      </${b}>
    </div>
  </${z}>`}function ho(){let[e,n]=h(""),a=T("audit.list",{q:e},[e]);return t`<${z} title="Journal d'audit" sub="Toutes les actions sensibles, horodatées." actions=${t`<${ae} value=${e} onInput=${n} />`}>
    <${b} flush><${_} state=${a}>${s=>t`<${P} maxHeight=${640} rows=${s} columns=${[{key:"created_at",label:"Date",render:i=>N(i.created_at),width:"130px"},{key:"actor_name",label:"Agent",render:i=>t`<div>${i.actor_name}</div><div class="faint" style="font-size:11.5px">${i.actor_grade} · ${i.device}</div>`},{key:"action",label:"Action",render:i=>t`<code class="mono">${i.action}</code>`},{key:"target",label:"Cible"},{key:"details",label:"Détails",render:i=>t`<span class="muted" style="font-size:12.5px">${i.details}</span>`}]} />`}</${_}></${b}>
  </${z}>`}K({id:"base.account",title:"Mon compte",icon:"user",group:"system",need:"any",order:900,component:yo,size:[760,520]});K({id:"base.audit",title:"Journal d'audit",icon:"clock",group:"system",need:"mcca.logs",devices:["pc","web"],order:910,component:ho});var Le=["","lundi","mardi","mercredi","jeudi","vendredi","samedi","dimanche"];var _e=(e,n=0)=>Number.isFinite(Number(e))&&e!==null&&e!==""?Number(e):n;function ko(e,n){e=Math.max(0,Math.floor(_e(e)));let a=0,s=0;for(let i of n||[]){let o=i&&i.upto!==null&&i.upto!==void 0&&i.upto!==""?Number(i.upto):null,c=o===null?e:Math.min(e,o);if(c>s&&(a+=(c-s)*_e(i&&i.rate)/100),o===null||e<=o)break;s=o}return Math.floor(a+.5)}function Tt(e,n={},{donationCap:a=.6,linked:s=!1}={}){let i=Math.floor(_e(e.revenue)),o=Math.floor(_e(e.charges)),c=Math.floor(_e(e.nondeductible)),u=Math.floor(_e(e.donation)),$=o-c,l=i-$,r=Math.floor(Math.max(0,l)*_e(a,.6)),v=s?0:Math.max(0,Math.min(u,r)),d=Math.max(0,l-v),m=n.mode==="progressive"?"progressive":"flat",g,y;return m==="progressive"?(g=ko(d,n.brackets),y=d>0?g/d:0):(y=_e(n.rate,.5),g=Math.floor(d*y+.5)),{deductible:$,before:l,cap:r,kept:v,excess:u-v,taxable:d,tax:g,mode:m,rate:Math.round(y*1e6)/1e6,linked:!!s}}function zs(e){if(!e)return 0;let n=e.base_paid?0:Math.max(0,_e(e.tax)+_e(e.surcharge)-_e(e.plan_paid));return Math.max(0,n+_e(e.redress_due))}function Ms(e,n){if(e)return Array.isArray(e)?e[n-1]:e[n]??e[String(n)]}function Ds({evaded:e,level:n,levels:a,grace:s=!1,recidive:i=!1}){let o=_e(Ms(a,n));s&&n<=2&&(o=_e(Ms(a,1)));let c=Math.floor(Math.max(0,e)*o+.5)*(i?2:1);return{rate:o,penalty:c}}function Is(e){let n=0;return(e||[]).map(a=>{let s=a.upto===null||a.upto===void 0||a.upto===""?null:Number(a.upto),i={from:n,to:s,rate:_e(a.rate)};return s!==null&&(n=s),i})}function ke(e){let n=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(e||""));return n?`semaine du ${n[3]}/${n[2]}/${n[1]}`:String(e||"—")}var Rs={declared:["À payer","warn"],paying:["Paiement en cours","info"],paid:["Payé","ok"],reset:["Remis à zéro",""],missing:["Non déclaré","bad"]};function Es(e){return e?e.missing&&e.status!=="reset"?e.status==="paid"?"missing_paid":"missing":e.status:"none"}function ze({kind:e,refId:n,label:a="Projeter",size:s="sm"}){let i=se(),[o,c]=j();return!i||i.device!=="pc"||!e||!n?null:t`<${p} size=${s} icon="cast" busy=${c} title="Afficher sur l'écran visiteur"
    onClick=${()=>o(()=>C("devices.mirror.project",{kind:e,refId:String(n)}),"Affiché sur l'écran visiteur.")}>${a}</${p}>`}var Ae=(e,n=2)=>`${(Math.round((Number(e)||0)*100*10**n)/10**n).toLocaleString("fr-FR")} %`,Mn=e=>/^\d+$/.test(String(e??"").trim()),vt=e=>e?`${e.slice(8,10)}/${e.slice(5,7)}`:"—";function bt({d:e}){if(!e)return t`<${k} tone="bad">Non déclaré</${k}>`;let n=Es(e);if(n==="missing")return t`<${k} tone="bad">Non déclaré${Number(e.surcharge)?` · ${x(e.surcharge)}`:""}</${k}>`;if(n==="missing_paid")return t`<${k} tone="warn">Amende payée, à déclarer</${k}>`;let[a,s]=Rs[e.status]||[e.status,""];return t`<span class="row" style="gap:5px">
    <${k} tone=${s}>${e.status==="declared"&&e.base_paid?"Redressement à payer":a}</${k}>
    ${e.procedure_flag?t`<${k} tone="bad">Procédure</${k}>`:null}
    ${e.late?t`<${k} tone="warn">Tardive</${k}>`:null}
  </span>`}function Xe({s:e,compact:n}){return e?e.mode!=="progressive"?t`<div class="row between"><span>Taux unique sur le bénéfice imposable</span><b class="num gold">${Ae(e.rate)}</b></div>`:t`<div class="col" style="gap:6px">
    <${P} rows=${Is(e.brackets).map((a,s)=>({id:s,...a}))} columns=${[{key:"from",label:"Tranche de bénéfice",render:a=>a.to===null?`Au-delà de ${x(a.from)}`:`${x(a.from)} à ${x(a.to)}`},{key:"rate",label:"Taux",num:!0,render:a=>`${a.rate} %`}]} />
    ${n?null:t`<div class="faint" style="font-size:12px">Barème progressif : chaque tranche de bénéfice imposable est taxée à son propre taux.</div>`}
  </div>`:null}function Ze({s:e}){if(!e)return null;let n=e.lateFee,a=e.missingFine;return t`<${te} items=${[["Jour de déclaration",t`Chaque <b>${Le[e.day]}</b>, pour la semaine écoulée`],n?["Retard de paiement",`+${n.firstRate} % le lendemain, puis +${n.dailyRate} % par jour (plafond ${n.maxRate} %)`]:["Retard de paiement","Aucune majoration"],a&&a.enabled!==!1?["Défaut de déclaration",`${x(a.perDay)} par jour de retard${a.maxDays?` (${a.maxDays} jours max.)`:""}, procédure après ${a.procedureAfter} jours`]:["Défaut de déclaration","Pas d'amende"],["Dons aux associations",`Déductibles dans la limite de ${Ae(e.donationCap??.6,0)} du bénéfice avant don ; jamais si l'association est dirigée par la direction de l'entreprise`]]} />`}function zn({value:e,onChange:n,associations:a=[],terms:s,donationCap:i,disabled:o}){let c=l=>r=>n({...e,[l]:r.currentTarget.value}),u=Mn(e.nondeductible)&&Mn(e.charges)&&Number(e.nondeductible)>Number(e.charges)?"Ne peut pas dépasser le total des charges.":null,$=l=>e[l]!==""&&e[l]!==void 0&&!Mn(e[l])?"Nombre entier positif uniquement.":null;return t`<div class="col" style="gap:10px">
    <div class="grid c3">
      <${f} label="Chiffre d'affaires ($)" error=${$("revenue")}><${S} inputmode="numeric" value=${e.revenue} onInput=${c("revenue")} placeholder="0" disabled=${o} /></${f}>
      <${f} label="Total des charges ($)" error=${$("charges")}><${S} inputmode="numeric" value=${e.charges} onInput=${c("charges")} placeholder="0" disabled=${o} /></${f}>
      <${f} label="Dont non déductibles ($)" error=${$("nondeductible")||u}><${S} inputmode="numeric" value=${e.nondeductible} onInput=${c("nondeductible")} placeholder="0" disabled=${o} /></${f}>
    </div>
    <div class="grid c2">
      <${f} label="Don à une association (facultatif)">
        <${R} value=${e.assoc||""} onChange=${c("assoc")} disabled=${o||!a.length} placeholder=${a.length?"Aucun don":"Aucune association disponible"}
          options=${a.map(l=>({value:l.id,label:`${l.name}${l.active===!1?" (inactive)":""}${l.linked?" — don non déductible":""}`}))} />
      </${f}>
      <${f} label="Montant du don ($)" error=${$("donation")} hint=${`Déductible jusqu'à ${Ae(i??.6,0)} du bénéfice avant don.`}>
        <${S} inputmode="numeric" value=${e.donation} onInput=${c("donation")} placeholder="0" disabled=${o||!e.assoc} />
      </${f}>
    </div>
  </div>`}function Dn(e,n=[]){let a={revenue:String(e.revenue??"").trim(),charges:String(e.charges??"").trim(),nondeductible:String(e.nondeductible??"").trim()||"0",donation:String(e.donation??"").trim()||"0"};if(!a.revenue||!a.charges)return{error:"Renseignez le chiffre d'affaires et le total des charges."};if(![a.revenue,a.charges,a.nondeductible,a.donation].every(Mn))return{error:"Montants invalides : nombres entiers positifs uniquement."};let s={revenue:Number(a.revenue),charges:Number(a.charges),nondeductible:Number(a.nondeductible),donation:Number(a.donation),assoc:e.assoc||null};if(s.nondeductible>s.charges)return{error:"Les charges non déductibles ne peuvent pas dépasser le total des charges."};if(s.donation>0&&!s.assoc)return{error:"Choisissez l'association bénéficiaire du don."};s.assoc||(s.donation=0);let i=n.find(o=>o.id===s.assoc);return{a:s,linked:!!(i&&i.linked),assocName:i?i.name:null}}function ma({a:e,r:n,assocName:a}){let s=[["Chiffre d'affaires",x(e.revenue)],["Charges déductibles",`− ${x(n.deductible)}`,`${x(e.charges)} de charges dont ${x(e.nondeductible)} non déductibles`],["Bénéfice avant don",x(n.before)],e.donation?["Don retenu",`− ${x(n.kept)}`,n.linked?`Don de ${x(e.donation)} à ${a||"l'association"} non déductible (association liée à la direction)`:n.excess>0?`Don de ${x(e.donation)} plafonné`:a||""]:null,["Bénéfice imposable",x(n.taxable)],["Impôt",x(n.tax),n.mode==="flat"?`Taux unique ${Ae(n.rate)}`:`Barème progressif (taux effectif ${Ae(n.rate)})`]].filter(Boolean);return t`<div class="col" style="gap:4px">${s.map(([i,o,c])=>t`<div class="row between" style="border-bottom:1px dashed var(--line);padding:4px 0">
    <span>${i}${c?t`<div class="faint" style="font-size:11.5px">${c}</div>`:null}</span><b class="num">${o}</b></div>`)}</div>`}function xo({d:e,settlements:n=[]}){let a=e.missing,s={revenue:e.revenue,charges:e.charges,nondeductible:e.nondeductible,donation:e.donation},i={deductible:e.deductible,before:e.before_donation,kept:e.donation_kept,excess:e.donation-e.donation_kept,taxable:e.taxable,tax:e.tax,mode:e.mode,rate:e.rate,linked:e.assoc_linked},o=e.due??zs(e);return t`<div class="col" style="gap:10px">
    <div class="row between wrap"><div><b>${e.job_label}</b> · ${ke(e.week)}</div><${bt} d=${e} /></div>
    ${a?t`<div class="alert bad">Aucune déclaration n'a été envoyée pour cette semaine : une amende de ${x(e.surcharge)} court par jour de retard.</div>`:t`<${ma} a=${s} r=${i} assocName=${e.assoc_name} />`}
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
      ${a?"Défaut constaté automatiquement":`Déclarée par ${e.declared_name} le ${N(e.declared_at)}`}${e.paid_at&&e.status==="paid"?` · payée le ${N(e.paid_at)}`:""}
      ${e.sheet_url?t` · Comptabilité : <${le} href=${e.sheet_url}>ouvrir</${le}>`:null}
    </div>
    ${n.length?t`<div><div class="card-title">Redressements</div><${P} rows=${n} columns=${[{key:"created_at",label:"Date",render:c=>U(c.created_at)},{key:"evaded",label:"Éludé",num:!0,render:c=>x(c.evaded)},{key:"level",label:"Niveau",render:c=>`N${c.level}${c.doubled?" ×2":""}`},{key:"penalty",label:"Amende",num:!0,render:c=>x(c.penalty)},{key:"reason",label:"Motif",render:c=>t`<span class="muted" style="font-size:12px">${c.reason}</span>`}]} /></div>`:null}
  </div>`}function Ht({id:e,onClose:n,footer:a,onChanged:s}){let i=T("tax.declaration",{id:e},[e]);return t`<${I} title="Déclaration fiscale" wide onClose=${n} footer=${t`
      ${i.data?t`<${ze} kind="tax_summary" refId=${e} />`:null}
      ${i.data&&a?a(i.data.declaration,()=>{i.reload(),s&&s()}):null}
      <${p} onClick=${n}>Fermer</${p}>`}>
    <${_} state=${i}>${o=>t`<${xo} d=${o.declaration} settlements=${o.settlements} />`}</${_}>
  </${I}>`}var va=({body:e})=>e?t`<div class="doc-body" style="line-height:1.55" dangerouslySetInnerHTML=${{__html:e}}></div>`:null;var js={revenue:"",charges:"",nondeductible:"",assoc:"",donation:""},wo=/^https:\/\/docs\.google\.com\/spreadsheets\/d\/[\w-]+/;function _o({d:e,target:n,lateW:a,onDone:s}){let[i,o]=h(js),[c,u]=h("form"),[$,l]=j();V(()=>{o(js),u("form")},[n]);let r=e.associations||[],v=Dn(i,r),d=v.a?Tt(v.a,e,{donationCap:e.donationCap,linked:v.linked}):null,m=Tt({revenue:Number(i.revenue)||0,charges:Number(i.charges)||0,nondeductible:Number(i.nondeductible)||0,donation:i.assoc&&Number(i.donation)||0},e,{donationCap:e.donationCap,linked:v.linked}),g=a&&!a.paid?a.fine:0,y=async()=>{await $(()=>C("tax.boss.declare",{week:n,...v.a}),"Déclaration envoyée.")&&s()};return t`<${b} title=${`Déclarer — ${ke(n)}`} actions=${a?t`<${k} tone="bad">En retard</${k}>`:t`<${k} tone="ok">Ouvert aujourd'hui</${k}>`}>
    ${a?t`<div class="alert bad" style="margin-bottom:10px">Cette semaine n'a pas été déclarée à temps. ${a.paid?`L'amende de ${x(a.fine)} est déjà payée : il reste l'impôt à régler.`:`L'amende de ${x(a.fine)} est conservée (elle ne grimpe plus une fois la déclaration envoyée) et s'ajoute à l'impôt.`}</div>`:null}
    ${e.donationBan?t`<div class="alert bad" style="margin-bottom:10px">Dons bloqués jusqu'au ${U(e.donationBan)} (sanction fiscale).</div>`:null}
    ${c==="form"?t`
      <${zn} value=${i} onChange=${o} associations=${r} donationCap=${e.donationCap} />
      <div class="grid c2" style="margin-top:12px">
        <${L} label="Bénéfice imposable" value=${x(m.taxable)} />
        <${L} label=${g?"Impôt + amende":"Impôt à payer"} value=${x(m.tax+g)} tone="gold" hint=${e.mode==="flat"?`Taux unique ${Ae(e.rate)}`:"Barème progressif"} />
      </div>
      ${v.linked?t`<div class="alert" style="margin-top:10px">L'association choisie est dirigée par la direction de votre entreprise : le don ne sera pas déductible.</div>`:null}
      <div class="row between wrap" style="margin-top:12px">
        <span class="faint" style="font-size:12px">Une seule déclaration par semaine : elle ne pourra plus être modifiée.</span>
        <${p} kind="primary" icon="check" disabled=${!!v.error} title=${v.error||""} onClick=${()=>u("recap")}>Vérifier la déclaration</${p}>
      </div>
      ${v.error&&(i.revenue||i.charges)?t`<div class="faint" style="font-size:12px;margin-top:4px">${v.error}</div>`:null}`:t`
      <div class="card-title">Récapitulatif avant envoi</div>
      <${ma} a=${v.a} r=${d} assocName=${v.assocName} />
      ${a?t`<div class="row between" style="padding:6px 0"><span>Amende pour défaut de déclaration${a.paid?" (déjà payée)":""}</span><b class="num">${a.paid?"":"+ "}${x(a.fine)}</b></div>`:null}
      <div class="row between" style="font-size:15px;padding-top:6px"><b>Total à payer</b><b class="num gold">${x(d.tax+g)}</b></div>
      <div class="row end" style="margin-top:12px"><${p} onClick=${()=>u("form")}>Modifier</${p}><${p} kind="primary" icon="send" busy=${l} onClick=${y}>Valider et envoyer</${p}></div>`}
  </${b}>`}function Co({d:e,onDone:n}){let[a,s]=h(e.book?e.book.url:""),[i,o]=h(e.book&&e.book.login||""),[c,u]=h(e.book&&e.book.password||""),[$,l]=j(),r=wo.test(a.trim()),v=async()=>{await $(()=>C("tax.boss.setBook",{url:a.trim(),login:r?"":i,password:r?"":c}),a.trim()?"Lien de comptabilité enregistré.":"Lien retiré.")&&n()};return t`<${b} title="Comptabilité de l'entreprise" actions=${e.book?t`<${k} tone="ok">Lien enregistré</${k}>`:t`<${k}>Facultatif</${k}>`}>
    <div class="col" style="gap:8px">
      <${f} label="Google Sheets ou site de comptabilité (https)"><${S} value=${a} maxlength="300" placeholder="https://docs.google.com/spreadsheets/d/…" onInput=${d=>s(d.currentTarget.value)} /></${f}>
      ${a.trim()&&!r?t`<div class="grid c2">
        <${f} label="Identifiant du site"><${S} value=${i} maxlength="100" autocomplete="off" onInput=${d=>o(d.currentTarget.value)} /></${f}>
        <${f} label="Mot de passe du site"><${S} value=${c} maxlength="100" autocomplete="off" onInput=${d=>u(d.currentTarget.value)} /></${f}>
      </div>`:null}
      <div class="row between wrap">
        <span class="faint" style="font-size:12px">${e.book?`Modifié le ${U(e.book.set_at)} par ${e.book.set_name}. `:""}Recommandé : il facilite les contrôles. Partagez la feuille en lecture « à toute personne disposant du lien ».</span>
        <div class="row">${e.book?t`<${le} href=${e.book.url}>Ouvrir</${le}>`:null}<${p} kind="primary" busy=${l} onClick=${v}>Enregistrer</${p}></div>
      </div>
    </div>
  </${b}>`}function Ls({params:e={}}){let n=T("tax.boss.overview",{},[]),[a,s]=h("week"),[i,o]=h(e.id||null),[c,u]=j();V(()=>{e.id&&o(e.id)},[e.id]),V(()=>{if(!n.data||!n.data.paying)return;let l=setTimeout(n.reload,4e3);return()=>clearTimeout(l)},[n.data]);let $=async(l,r)=>{if(!await O("Payer cet impôt ?",`${x(l.due)} seront prélevés sur le compte société et versés à la trésorerie de l'État.`,{okLabel:"Payer"}))return;await c(()=>C("tax.boss.pay",{id:l.id}),"Paiement lancé : il est exécuté en jeu dans quelques instants.")&&(n.reload(),r&&r())};return t`<${z} title="Impôts" sub=${n.data?`${n.data.company} — déclaration hebdomadaire, chaque ${Le[n.data.day]}`:"Déclaration hebdomadaire"}
    actions=${t`<${p} size="sm" icon="refresh" onClick=${n.reload}>Actualiser</${p}>`}>
    <${_} state=${n}>${l=>{if(!l.taxable)return t`<${B} text="Votre entreprise n'est pas soumise à l'impôt." />`;let r=l.lateWeeks[0]||null,v=r?r.week:!l.current&&l.open?l.week:null,d=[{key:"week",label:"Semaine",render:m=>ke(m.week)},{key:"taxable",label:"Bénéfice imposable",num:!0,render:m=>m.missing?"—":x(m.taxable)},{key:"tax",label:"Impôt",num:!0,render:m=>x(m.tax)},{key:"due",label:"Reste dû",num:!0,render:m=>m.status==="declared"&&m.due?t`<b class="warn">${x(m.due)}</b>`:"—"},{key:"status",label:"État",render:m=>t`<${bt} d=${m} />`},{key:"act",label:"",render:m=>m.status==="declared"&&m.due>0?t`<${p} size="sm" kind="primary" busy=${u} onClick=${g=>{g.stopPropagation(),$(m)}}>Payer</${p}>`:null}];return t`<div class="col" style="gap:12px">
        <div class="grid c4">
          <${L} label="Semaine à déclarer" value=${ke(l.week).replace("semaine du ","")} hint=${l.open?"Déclarations ouvertes":`Ouvertes le ${Le[l.day]}`} />
          <${L} label="Reste à payer" value=${x(l.dueTotal)} tone=${l.dueTotal?"warn":"ok"} hint=${`${l.unpaid.length} semaine(s)`} />
          <${L} label="Semaines non déclarées" value=${l.lateWeeks.length} tone=${l.lateWeeks.length?"bad":""} />
          <${L} label="Comptabilité" value=${l.book?"Déposée":"Non déposée"} tone=${l.book?"ok":""} />
        </div>
        <${Q} value=${a} onChange=${s} tabs=${[{id:"week",label:"Semaine en cours"},{id:"unpaid",label:"À payer",count:l.unpaid.length},{id:"history",label:"Historique"},{id:"books",label:"Comptabilité"},{id:"subsidies",label:"Subventions",count:l.subsidies.filter(m=>m.status==="active").length}]} />
        ${a==="week"?t`<div class="grid c2" style="align-items:start">
          ${v?t`<${_o} d=${l} target=${v} lateW=${r} onDone=${n.reload} />`:l.current?t`<${b} title=${`Déclaration — ${ke(l.current.week)}`}>
                <div class="col" style="gap:10px"><div class="row between"><${bt} d=${l.current} /><b class="num gold">${x(l.current.status==="declared"?l.current.due:0)}</b></div>
                <div class="row end"><${p} onClick=${()=>o(l.current.id)}>Voir le reçu</${p}>${l.current.status==="declared"&&l.current.due>0?t`<${p} kind="primary" busy=${u} onClick=${()=>$(l.current)}>Payer</${p}>`:null}</div></div>
              </${b}>`:t`<${b} title="Déclarations fermées"><div class="muted">Les déclarations sont ouvertes uniquement le <b>${Le[l.day]}</b>, pour la semaine écoulée. Revenez ce jour-là.</div></${b}>`}
          <${b} title="Barème en vigueur"><div class="col" style="gap:10px"><${Xe} s=${l} /><${Ze} s=${l} /></div></${b}>
        </div>`:null}
        ${a==="unpaid"?t`<${b} flush><${P} rows=${l.unpaid} columns=${d} onRow=${m=>o(m.id)} empty="Rien à payer : votre entreprise est à jour." /></${b}>`:null}
        ${a==="history"?t`<${b} flush><${P} rows=${l.history} columns=${d} onRow=${m=>o(m.id)} empty="Aucune déclaration." /></${b}>`:null}
        ${a==="books"?t`<${Co} d=${l} onDone=${n.reload} />`:null}
        ${a==="subsidies"?t`<${b} flush><${P} rows=${l.subsidies} empty="Aucune subvention." columns=${[{key:"number",label:"N°"},{key:"amount",label:"Par semaine",num:!0,render:m=>x(m.amount)},{key:"paid_weeks",label:"Versements",render:m=>`${m.paid_weeks}${m.weeks?` / ${m.weeks}`:""}`},{key:"total_paid",label:"Total reçu",num:!0,render:m=>x(m.total_paid)},{key:"status",label:"État",render:m=>t`<${k} tone=${m.status==="active"?"ok":""}>${m.status==="active"?"En cours":m.status==="done"?"Terminée":"Arrêtée"}</${k}>`}]} /></${b}>`:null}
        ${i?t`<${Ht} id=${i} onClose=${()=>o(null)} onChanged=${n.reload}
          footer=${(m,g)=>m.status==="declared"&&m.due>0?t`<${p} kind="primary" busy=${u} onClick=${()=>$(m,g)}>Payer ${x(m.due)}</${p}>`:null} />`:null}
      </div>`}}</${_}>
  </${z}>`}function Ns(){let e=T("tax.rules",{},[]);return t`<${z} title="Règles en vigueur" sub="Barème fiscal et textes publiés par le M.C.C.A">
    <${_} state=${e}>${n=>t`<div class="grid c2" style="align-items:start">
      <${b} title=${n.doc?`${n.doc.title} (version ${n.doc.version})`:"Texte des règles"}>
        ${n.doc?t`<div class="col" style="gap:10px">
          ${n.doc.url?t`<div class="row"><${le} href=${n.doc.url}>Ouvrir le document PDF</${le}></div>`:null}
          <${va} body=${n.doc.body} />
          <div class="faint" style="font-size:12px">Publié le ${N(n.doc.at)} par ${n.doc.published_name}.</div>
        </div>`:t`<${B} text="Aucun texte publié pour le moment." icon="doc" />`}
      </${b}>
      <div class="col" style="gap:12px">
        <${b} title="Barème en vigueur"><${Xe} s=${n} /></${b}>
        <${b} title="Échéances et sanctions"><${Ze} s=${n} /></${b}>
      </div>
    </div>`}</${_}>
  </${z}>`}function Ps({params:e={}}){let n=T("fiscal.docs.inbox",{},[]),[a,s]=h(e.id||null),[i,o]=h("all");V(()=>{e.id&&s(e.id)},[e.id]);let c=async u=>{if(s(u.id),!u.read_at)try{await C("fiscal.docs.read",{id:u.id}),n.setData($=>({...$,unread:Math.max(0,$.unread-1),list:$.list.map(l=>l.id===u.id?{...l,read_at:Date.now()}:l)}))}catch{}};return V(()=>{if(n.data&&a){let u=n.data.list.find($=>$.id===a);u&&!u.read_at&&c(u)}},[n.data&&n.data.list.length,a]),t`<${z} title="Courriers reçus" sub="Documents transmis par le gouvernement à votre entreprise">
    <${_} state=${n}>${u=>{let $=u.list.filter(r=>i==="all"||(i==="unread"?!r.read_at:r.kind===i)),l=u.list.find(r=>r.id===a);return t`<div class="split">
        <${b} flush>
          <div style="padding:10px"><${Q} value=${i} onChange=${o} tabs=${[{id:"all",label:"Tous"},{id:"unread",label:"Non lus",count:u.unread}]} /></div>
          ${$.length?t`<div class="list scroll" style="max-height:520px">${$.map(r=>t`<div class=${re("item",r.id===a&&"on")} onClick=${()=>c(r)}>
            <div class="row between"><b class="ellipsis" style=${r.read_at?"font-weight:500":""}>${r.title}</b>${r.read_at?null:t`<${k} tone="gold">Nouveau</${k}>`}</div>
            <div class="faint" style="font-size:12px">${u.kinds[r.kind]||r.kind} · ${U(r.created_at)}</div></div>`)}</div>`:t`<${B} text="Aucun courrier." icon="mail" />`}
        </${b}>
        <${b}>${l?t`<div class="col" style="gap:10px">
          <div class="row between wrap"><h2 style="margin:0">${l.title}</h2><${k} tone=${l.kind==="formal_notice"||l.kind==="warrant"?"bad":"info"}>${u.kinds[l.kind]||l.kind}</${k}></div>
          <div class="faint" style="font-size:12px">Envoyé le ${N(l.created_at)} par ${l.sent_name}${l.sent_service?` — ${l.sent_service}`:""}${l.read_at?` · lu le ${N(l.read_at)}${l.read_name?` par ${l.read_name}`:""}`:""}</div>
          ${l.url?t`<div class="alert info"><${le} href=${l.url}>Ouvrir le document joint (PDF)</${le}></div>`:null}
          <div class="paper" style="padding:24px 28px"><${va} body=${l.body} /></div>
        </div>`:t`<${B} text="Sélectionnez un courrier." icon="mail" />`}</${b}>
      </div>`}}</${_}>
  </${z}>`}var ba={pending:["En attente du Gouverneur","warn"],accepted:["Validé","ok"],refused:["Refusé","bad"],cancelled:["Retiré",""]},qs=e=>({day:e.day,mode:e.mode,rate:e.rate,brackets:e.brackets||[],lateFee:e.late_fee,missingFine:e.missing_fine});function Ao({current:e,onClose:n,onDone:a}){let[s,i]=h({day:String(e.day),mode:e.mode,rate:String(Math.round(e.rate*1e4)/100),brackets:(e.brackets||[]).map(r=>({upto:r.upto===null||r.upto===void 0?"":String(r.upto),rate:String(r.rate)})),late:e.lateFee?{firstRate:String(e.lateFee.firstRate),dailyRate:String(e.lateFee.dailyRate),maxRate:String(e.lateFee.maxRate)}:{firstRate:"5",dailyRate:"7",maxRate:"30"},miss:{enabled:e.missingFine?e.missingFine.enabled!==!1:!0,perDay:String((e.missingFine||{}).perDay??5e3),maxDays:(e.missingFine||{}).maxDays?String(e.missingFine.maxDays):"",procedureAfter:String((e.missingFine||{}).procedureAfter??7)},reason:""}),[o,c]=j(),u=(r,v)=>i({...s,[r]:v}),$=(r,v,d)=>u("brackets",s.brackets.map((m,g)=>g===r?{...m,[v]:d}:m)),l=async()=>{let r={day:Number(s.day),mode:s.mode,rate:s.rate,reason:s.reason,brackets:s.brackets.map((v,d)=>({upto:d===s.brackets.length-1?null:v.upto,rate:v.rate})),lateFee:s.late,missingFine:s.miss};await o(()=>C("tax.scale.propose",r),"Proposition transmise au Gouverneur.")&&(a(),n())};return t`<${I} title="Proposer un nouveau barème" wide onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}><${p} kind="primary" busy=${c} disabled=${s.reason.trim().length<10} onClick=${l}>Transmettre au Gouverneur</${p}>`}>
    <div class="col" style="gap:12px">
      <div class="grid c3">
        <${f} label="Jour de déclaration"><${R} value=${s.day} onChange=${r=>u("day",r.currentTarget.value)} options=${[1,2,3,4,5,6,7].map(r=>({value:String(r),label:Le[r]}))} /></${f}>
        <${f} label="Mode de calcul"><${R} value=${s.mode} onChange=${r=>u("mode",r.currentTarget.value)} options=${[{value:"flat",label:"Taux unique"},{value:"progressive",label:"Barème progressif"}]} /></${f}>
        <${f} label="Taux unique (%)"><${S} value=${s.rate} inputmode="decimal" onInput=${r=>u("rate",r.currentTarget.value)} /></${f}>
      </div>
      <${f} label="Tranches du barème progressif (taux en %)" hint="Chaque tranche est taxée à son taux ; la dernière n'a pas de plafond.">
        <div class="col" style="gap:6px">${s.brackets.map((r,v)=>t`<div class="row">
          <span class="faint" style="width:70px">Tranche ${v+1}</span>
          ${v<s.brackets.length-1?t`<${S} style="max-width:180px" placeholder="Plafond ($)" value=${r.upto} onInput=${d=>$(v,"upto",d.currentTarget.value)} />`:t`<span style="width:180px" class="muted">Au-delà</span>`}
          <${S} style="max-width:110px" placeholder="Taux %" value=${r.rate} onInput=${d=>$(v,"rate",d.currentTarget.value)} />
          ${s.brackets.length>1?t`<${p} size="sm" kind="ghost" icon="trash" onClick=${()=>u("brackets",s.brackets.filter((d,m)=>m!==v))} />`:null}
        </div>`)}
        ${s.brackets.length<10?t`<div><${p} size="sm" icon="plus" onClick=${()=>u("brackets",[...s.brackets.slice(0,-1),{upto:"",rate:""},s.brackets[s.brackets.length-1]||{upto:"",rate:"0"}])}>Ajouter une tranche</${p}></div>`:null}</div>
      </${f}>
      <div class="grid c3">
        <${f} label="Majoration J+1 (%)"><${S} value=${s.late.firstRate} onInput=${r=>u("late",{...s.late,firstRate:r.currentTarget.value})} /></${f}>
        <${f} label="Puis par jour (%)"><${S} value=${s.late.dailyRate} onInput=${r=>u("late",{...s.late,dailyRate:r.currentTarget.value})} /></${f}>
        <${f} label="Plafond (%)"><${S} value=${s.late.maxRate} onInput=${r=>u("late",{...s.late,maxRate:r.currentTarget.value})} /></${f}>
      </div>
      <div class="grid c3">
        <${f} label="Amende de non-déclaration ($/jour)"><${S} value=${s.miss.perDay} onInput=${r=>u("miss",{...s.miss,perDay:r.currentTarget.value})} /></${f}>
        <${f} label="Plafond (jours, vide = aucun)"><${S} value=${s.miss.maxDays} onInput=${r=>u("miss",{...s.miss,maxDays:r.currentTarget.value})} /></${f}>
        <${f} label="Procédure après (jours)"><${S} value=${s.miss.procedureAfter} onInput=${r=>u("miss",{...s.miss,procedureAfter:r.currentTarget.value})} /></${f}>
      </div>
      <${ee} label="Amende de non-déclaration active" checked=${s.miss.enabled} onChange=${r=>u("miss",{...s.miss,enabled:r})} />
      <${f} label="Motif de la proposition (transmis au Gouverneur)"><${G} rows="3" value=${s.reason} onInput=${r=>u("reason",r.currentTarget.value)} /></${f}>
    </div>
  </${I}>`}function Bs({r:e}){return t`<div class="grid c2" style="align-items:start">
    <div><div class="card-title">Barème actuel (au dépôt)</div>${e.previous?t`<div class="col" style="gap:8px"><${Xe} s=${e.previous} compact /><${Ze} s=${e.previous} /></div>`:t`<span class="faint">—</span>`}</div>
    <div><div class="card-title gold">Barème proposé</div><div class="col" style="gap:8px"><${Xe} s=${qs(e)} compact /><${Ze} s=${qs(e)} /></div></div>
  </div>`}function fa({governor:e}){let n=T("tax.scale.list",{},[]),[a,s]=h(!1),[i,o]=h(null),[c,u]=j(),$=async(r,v)=>{let d=await O(v?`Valider le barème ${r.number} ?`:`Refuser le barème ${r.number} ?`,v?"Il s'appliquera immédiatement aux prochaines déclarations.":"",{danger:!v,okLabel:v?"Valider":"Refuser",input:{label:v?"Observation (facultatif)":"Motif du refus",required:!v}});d===null||d===!1||await c(()=>C("tax.scale.decide",{id:r.id,accept:v,decision:d||""}),v?"Barème validé et en vigueur.":"Proposition refusée.")&&(o(null),n.reload())},l=async r=>{await O("Retirer cette proposition ?")&&await c(()=>C("tax.scale.cancel",{id:r.id}),"Proposition retirée.")&&(o(null),n.reload())};return t`<${_} state=${n}>${r=>{let v={...r.current,donationCap:r.donationCap},d=r.requests.filter(m=>m.status==="pending");return t`<div class="col" style="gap:12px">
      ${e&&!d.length?t`<div class="alert ok">Aucune proposition de barème en attente de votre validation.</div>`:null}
      ${d.map(m=>t`<${b} title=${`${m.number} — en attente de validation`} actions=${t`<${k} tone="warn">À valider</${k}>`}>
        <div class="col" style="gap:10px">
          <div class="muted">Proposé par <b>${m.requested_name}</b> le ${N(m.created_at)}. Motif : ${m.reason}</div>
          <${Bs} r=${m} />
          <div class="row end">
            ${r.can.propose&&!r.can.decide?t`<${p} onClick=${()=>l(m)}>Retirer</${p}>`:null}
            ${r.can.decide?t`<${p} kind="danger" busy=${u} onClick=${()=>$(m,!1)}>Refuser</${p}><${p} kind="primary" busy=${u} onClick=${()=>$(m,!0)}>Valider</${p}>`:null}
          </div>
        </div>
      </${b}>`)}
      <div class="grid c2" style="align-items:start">
        <${b} title="Barème en vigueur" actions=${r.can.propose&&!d.length?t`<${p} size="sm" kind="primary" icon="pen" onClick=${()=>s(!0)}>Proposer un changement</${p}>`:null}>
          <div class="col" style="gap:10px"><${Xe} s=${v} /><${Ze} s=${v} /></div>
        </${b}>
        <${b} title="Historique des propositions" flush><${P} rows=${r.requests} onRow=${o} empty="Aucune proposition." columns=${[{key:"number",label:"N°"},{key:"created_at",label:"Date",render:m=>N(m.created_at)},{key:"mode",label:"Proposition",render:m=>m.mode==="flat"?`Taux unique ${Ae(m.rate)}`:"Barème progressif"},{key:"status",label:"Décision",render:m=>t`<${k} tone=${(ba[m.status]||[])[1]}>${(ba[m.status]||[m.status])[0]}</${k}>`}]} /></${b}>
      </div>
      ${a?t`<${Ao} current=${r.current} onClose=${()=>s(!1)} onDone=${n.reload} />`:null}
      ${i?t`<${I} title=${`Proposition ${i.number}`} wide onClose=${()=>o(null)}>
        <div class="col" style="gap:10px">
          <div class="muted">Proposée par ${i.requested_name} le ${N(i.created_at)} — ${i.reason}</div>
          ${i.decided_name?t`<div class="alert">${(ba[i.status]||[i.status])[0]} par ${i.decided_name} le ${N(i.decided_at)}${i.decision?` : ${i.decision}`:""}</div>`:null}
          <${Bs} r=${i} />
        </div>
      </${I}>`:null}
    </div>`}}</${_}>`}function Fs(){return t`<${z} title="Barème fiscal" sub="Validation des propositions du M.C.C.A — Pôle finance"><${fa} governor /></${z}>`}function Os({id:e,onClose:n,onDone:a}){let s=T("tax.admin.redressInfo",{id:e},[e]),[i,o]=h(null),[c,u]=h("1"),[$,l]=h(""),[r,v]=j();return V(()=>{if(s.data&&!i){let d=s.data.declaration;o({revenue:String(d.revenue),charges:String(d.charges),nondeductible:String(d.nondeductible),assoc:d.assoc_id||"",donation:d.donation?String(d.donation):""})}},[s.data]),t`<${I} title="Redressement fiscal" wide onClose=${n}>
    <${_} state=${s}>${d=>{if(!i)return null;let m=d.declaration,g=Dn(i,d.associations),y=g.a?Tt(g.a,d.terms,{donationCap:d.donationCap,linked:g.linked}):null,w=y?y.tax-d.baseTax:0,A=Number(c),{rate:D,penalty:q}=Ds({evaded:w,level:A,levels:Object.fromEntries(Object.entries(d.levels).map(([F,J])=>[F,J.rate])),grace:d.grace,recidive:d.recidive}),M=async()=>{if(g.error)return ve(g.error,"bad");if(!await O("Appliquer le redressement ?",`${x(w+q)} seront à payer par ${m.job_label}. Un avis lui sera envoyé.`,{danger:!0,okLabel:"Appliquer"}))return;await r(()=>C("tax.admin.redress",{id:e,...g.a,level:A,reason:$}),"Redressement appliqué.")&&(a&&a(),n())};return t`<div class="col" style="gap:12px">
        <div class="alert">${m.job_label} · ${ke(m.week)} — impôt déjà établi : <b>${x(d.baseTax)}</b>. Recalcul ${d.terms.mode==="flat"?`au taux unique de ${Ae(d.terms.rate)}`:"au barème progressif"} appliqué à cette déclaration.
          ${d.recidive?t` <${k} tone="bad">Récidive : amende doublée</${k}>`:null}${d.grace?t` <${k} tone="warn">Période d'adaptation</${k}>`:null}</div>
        <${zn} value=${i} onChange=${o} associations=${d.associations} donationCap=${d.donationCap} />
        <div class="grid c2">
          <${f} label="Niveau de sanction"><${R} value=${c} onChange=${F=>u(F.currentTarget.value)}
            options=${[1,2,3,4].map(F=>({value:String(F),label:`Niveau ${F} — ${Ae(d.levels[F].rate,0)} de l'impôt éludé${d.levels[F].banWeeks?`, dons bloqués ${d.levels[F].banWeeks} sem.`:""}`}))} /></${f}>
          <${f} label="Motif (journalisé et communiqué à l'entreprise)"><${G} rows="2" maxlength="500" value=${$} onInput=${F=>l(F.currentTarget.value)} /></${f}>
        </div>
        ${y?t`<${b} title="Résultat">
          <div class="row between"><span>Impôt recalculé</span><b class="num">${x(y.tax)}</b></div>
          <div class="row between"><span>Impôt éludé</span><b class=${w>0?"num bad":"num"}>${x(w)}</b></div>
          <div class="row between"><span>Amende (${Ae(D,0)}${d.recidive?", doublée":""})</span><b class="num">${x(w>0?q:0)}</b></div>
          <div class="row between" style="font-size:15px;border-top:1px solid var(--line-strong);padding-top:6px"><b>À payer par l'entreprise</b><b class="num gold">${w>0?x(w+q):"Aucun impôt éludé"}</b></div>
        </${b}>`:t`<div class="faint">${g.error}</div>`}
        ${d.settlements.length?t`<${P} rows=${d.settlements} columns=${[{key:"created_at",label:"Date",render:F=>U(F.created_at)},{key:"agent_name",label:"Agent"},{key:"evaded",label:"Éludé",num:!0,render:F=>x(F.evaded)},{key:"level",label:"Niveau",render:F=>`N${F.level}${F.doubled?" ×2":""}`},{key:"penalty",label:"Amende",num:!0,render:F=>x(F.penalty)}]} />`:null}
        <div class="row end"><${p} onClick=${n}>Annuler</${p}><${p} kind="danger" busy=${v} disabled=${!y||w<=0||$.trim().length<10} onClick=${M}>Appliquer le redressement</${p}></div>
      </div>`}}</${_}>
  </${I}>`}function To({job:e,label:n,week:a,onClose:s,onDone:i}){let[o,c]=h(""),[u,$]=h(""),[l,r]=j(),v=Number(o)>=1&&u.trim().length>=10,d=async()=>{await l(()=>C("tax.admin.fine",{job:e,week:a,amount:Number(o),reason:u}),"Amende infligée.")&&(i&&i(),s())};return t`<${I} title=${`Infliger une amende — ${n}`} onClose=${s} footer=${t`<${p} onClick=${s}>Annuler</${p}>
    <${p} kind="danger" busy=${r} disabled=${!v} onClick=${d}>Infliger l'amende</${p}>`}>
    <div class="alert">${ke(a)} — l'amende s'ajoute à ce que l'entreprise doit payer depuis son espace Impôts. Les patrons sont prévenus.</div>
    <${f} label="Montant ($)"><${S} type="number" min="1" value=${o} onInput=${m=>c(m.currentTarget.value)} /></${f}>
    <${f} label="Motif (communiqué à l'entreprise, 10 caractères minimum)"><${G} rows="3" maxlength="500" value=${u} onInput=${m=>$(m.currentTarget.value)} /></${f}>
  </${I}>`}function Vs(e,n,a){return(s,i)=>{let o=async()=>{let u=Number(s.paid_total)||0,$=await O("Annuler la déclaration",`${ke(s.week)} — ${s.job_label} : impôt, majorations, amendes et redressement de la semaine sont effacés${u?`, ${x(u)} déjà payés sont remboursés depuis la trésorerie`:""}. L'entreprise pourra refaire sa déclaration.`,{danger:!0,okLabel:u?"Annuler et rembourser":"Annuler la déclaration",input:{label:"Justification (10 caractères minimum)",required:!0}});if($)try{let l=await C("tax.admin.reopen",{id:s.id,reason:$,refund:!0});ve(l.refunded?`Déclaration annulée, ${x(l.refunded)} remboursés.`:"Déclaration annulée.","ok"),i()}catch(l){ve(l.message,"bad")}},c=async()=>{let u=await O(s.missing?"Retirer l'amende":"Retirer la majoration",`${x(s.surcharge)} seront retirés. Elle ne reprendra plus ensuite.`,{okLabel:"Retirer",input:{label:"Justification (10 caractères minimum)",required:!0}});if(u)try{await C("tax.admin.waive",{id:s.id,reason:u}),ve("Majoration retirée.","ok"),i()}catch($){ve($.message,"bad")}};return t`
      ${e.waive&&s.status==="declared"&&!s.base_paid&&Number(s.surcharge)>0?t`<${p} onClick=${c}>Retirer la majoration</${p}>`:null}
      ${e.redress&&!s.missing&&(s.status==="declared"||s.status==="paid")?t`<${p} kind="danger" onClick=${()=>n(s.id)}>Redressement</${p}>`:null}
      ${e.waive&&a&&s.status!=="paying"?t`<${p} kind="danger" onClick=${()=>a({job:s.job,label:s.job_label,week:s.week})}>Amende</${p}>`:null}
      ${e.waive&&s.status!=="paying"&&!s.reopened?t`<${p} kind="danger" onClick=${o}>${Number(s.paid_total)?"Annuler et rembourser":"Annuler la déclaration"}</${p}>`:null}`}}function So({week:e,setWeek:n,onCompany:a}){let s=T("tax.admin.week",{week:e},[e]),[i,o]=h("all"),[c,u]=h(""),[$,l]=h(null),[r,v]=h(null),[d,m]=h(null),[g,y]=j();return t`<${_} state=${s}>${w=>{let A=M=>{if(c&&!`${M.label} ${M.job}`.toLowerCase().includes(c.toLowerCase()))return!1;let F=!M.decl||M.decl.missing?"none":M.decl.status==="paid"||M.decl.status==="reset"?"paid":"pending";return i==="all"||i===F},D=w.list.filter(A),q=async M=>{let F=await O(`Remettre à zéro — ${M.label}`,`La ${ke(w.selected)} sera réglée à 0 $, sans débit ni amende (entreprise sans patron, paiement bloqué...).`,{danger:!0,okLabel:"Remettre à zéro",input:{label:"Justification (10 caractères minimum)",required:!0}});F&&await g(()=>C("tax.admin.reset",{job:M.job,week:w.selected,reason:F}),"Semaine remise à zéro.")&&s.reload()};return t`<div class="col" style="gap:12px">
      <div class="row wrap between">
        <div class="row wrap">
          <${R} value=${w.selected} onChange=${M=>n(M.currentTarget.value)} options=${w.weeks.map(M=>({value:M,label:`${ke(M)}${M===w.week?" (à déclarer)":""}`}))} />
          <${ae} value=${c} onInput=${u} placeholder="Entreprise…" />
        </div>
        <span class="faint" style="font-size:12px">Échéance : ${N(w.deadline)} · déclaration chaque ${Le[w.day]}</span>
      </div>
      <div class="grid c4">
        <${L} label="Déclarées" value=${`${w.stats.declared} / ${w.stats.companies}`} />
        <${L} label="Non déclarées" value=${w.stats.missing} tone=${w.stats.missing?"bad":""} />
        <${L} label="Impôt établi" value=${x(w.stats.tax)} hint=${`dont ${x(w.stats.surcharge)} de majorations / amendes`} />
        <${L} label="Encaissé / reste dû" value=${x(w.stats.collected)} hint=${`${x(w.stats.due)} restent dus`} tone="gold" />
      </div>
      <${Q} value=${i} onChange=${o} tabs=${[{id:"all",label:"Toutes"},{id:"none",label:"Non déclarées"},{id:"pending",label:"À payer"},{id:"paid",label:"Réglées"}]} />
      <${b} flush><${P} rows=${D} rowKey="job" maxHeight=${460} empty="Aucune entreprise." onRow=${M=>M.decl?l(M.decl.id):a(M.job)} columns=${[{key:"label",label:"Entreprise",render:M=>t`<div>${M.label}</div><div class="faint mono" style="font-size:11px">${M.job}</div>`},{key:"st",label:"État",render:M=>t`<${bt} d=${M.decl} />`},{key:"revenue",label:"CA",num:!0,render:M=>M.decl&&!M.decl.missing?x(M.decl.revenue):"—"},{key:"taxable",label:"Imposable",num:!0,render:M=>M.decl&&!M.decl.missing?x(M.decl.taxable):"—"},{key:"tax",label:"Impôt",num:!0,render:M=>M.decl?t`${x(M.decl.tax)}${Number(M.decl.surcharge)?t`<div class="warn" style="font-size:11px">+ ${x(M.decl.surcharge)}</div>`:null}`:"—"},{key:"due",label:"Reste dû",num:!0,render:M=>M.decl&&M.decl.status==="declared"?x(M.decl.due):"—"},{key:"book",label:"Compta",render:M=>M.book?t`<${k} tone="ok">Oui</${k}>`:t`<${k}>Non</${k}>`},{key:"act",label:"",render:M=>t`<div class="row" style="gap:4px" onClick=${F=>F.stopPropagation()}>
          <${p} size="sm" kind="ghost" icon="building" title="Historique de l'entreprise" onClick=${()=>a(M.job)} />
          ${w.can.waive&&!(M.decl&&M.decl.status==="paying")?t`<${p} size="sm" kind="ghost" icon="gavel" title="Infliger une amende" onClick=${()=>m({job:M.job,label:M.label,week:w.selected})} />`:null}
          ${w.can.waive&&(!M.decl||M.decl.missing||M.decl.status==="declared")&&!(M.decl&&M.decl.redress_due)?t`<${p} size="sm" kind="ghost" icon="refresh" title="Remettre à zéro" busy=${y} onClick=${()=>q(M)} />`:null}
        </div>`}]} /></${b}>
      ${$?t`<${Ht} id=${$} onClose=${()=>l(null)} onChanged=${s.reload} footer=${Vs(w.can,M=>{l(null),v(M)},M=>{l(null),m(M)})} />`:null}
      ${r?t`<${Os} id=${r} onClose=${()=>v(null)} onDone=${s.reload} />`:null}
      ${d?t`<${To} ...${d} onClose=${()=>m(null)} onDone=${s.reload} />`:null}
    </div>`}}</${_}>`}function Mo({job:e,setJob:n}){let a=T("tax.admin.books",{},[]),s=T(e?"tax.admin.company":null,{job:e},[e]),i=se(),o={waive:ie(i.role,"mcca.taxWaive"),redress:ie(i.role,"mcca.redress")},[c,u]=h(null),[$,l]=h(null);return t`<div class="col" style="gap:12px">
    <${R} value=${e||""} placeholder="Choisir une entreprise…" onChange=${r=>n(r.currentTarget.value)}
      options=${(a.data&&a.data.list||[]).map(r=>({value:r.job,label:r.label}))} />
    ${e?t`<${_} state=${s}>${r=>{let v=r.history.slice().reverse();return t`<div class="col" style="gap:12px">
        <div class="grid c4">
          <${L} label="Impôt établi (52 sem.)" value=${x(r.totals.tax)} />
          <${L} label="Versé" value=${x(r.totals.paid)} tone="ok" />
          <${L} label="Reste dû" value=${x(r.totals.due)} tone=${r.totals.due?"warn":""} />
          <${L} label="Semaines non déclarées" value=${r.totals.missing} tone=${r.totals.missing?"bad":""} hint=${r.recidive?"Récidive en cours":r.donationBan?`Dons bloqués jusqu'au ${U(r.donationBan)}`:""} />
        </div>
        <${b} title="Chiffre d'affaires, bénéfice imposable et impôt"><${me} labels=${v.map(d=>vt(d.week))} format=${x} series=${[{label:"Chiffre d'affaires",values:v.map(d=>d.missing?null:Number(d.revenue))},{label:"Bénéfice imposable",values:v.map(d=>d.missing?null:Number(d.taxable))},{label:"Impôt",values:v.map(d=>Number(d.tax))}]} /></${b}>
        ${r.book?t`<${b} title="Comptabilité"><${te} items=${[["Lien",t`<${le} href=${r.book.url} />`],r.book.login?["Identifiant",t`<code class="mono">${r.book.login}</code>`]:null,r.book.login?["Mot de passe",t`<code class="mono">${r.book.password}</code>`]:null,["Déposé",`${U(r.book.set_at)} par ${r.book.set_name}`]]} /></${b}>`:null}
        <${b} flush><${P} rows=${r.history} onRow=${d=>u(d.id)} empty="Aucune déclaration." columns=${[{key:"week",label:"Semaine",render:d=>ke(d.week)},{key:"revenue",label:"CA",num:!0,render:d=>d.missing?"—":x(d.revenue)},{key:"charges",label:"Charges",num:!0,render:d=>d.missing?"—":x(d.charges)},{key:"margin",label:"Bénéfice / CA",num:!0,render:d=>!d.missing&&Number(d.revenue)?Ae(d.before_donation/d.revenue,1):"—"},{key:"tax",label:"Impôt",num:!0,render:d=>x(d.tax)},{key:"due",label:"Reste dû",num:!0,render:d=>d.status==="declared"?x(d.due):"—"},{key:"st",label:"État",render:d=>t`<${bt} d=${d} />`}]} /></${b}>
        ${r.settlements.length?t`<${b} title="Redressements"><${P} rows=${r.settlements} columns=${[{key:"created_at",label:"Date",render:d=>U(d.created_at)},{key:"week",label:"Semaine",render:d=>vt(d.week)},{key:"agent_name",label:"Agent"},{key:"evaded",label:"Éludé",num:!0,render:d=>x(d.evaded)},{key:"level",label:"Niveau",render:d=>`N${d.level}${d.doubled?" ×2":""}`},{key:"penalty",label:"Amende",num:!0,render:d=>x(d.penalty)},{key:"reason",label:"Motif"}]} /></${b}>`:null}
        ${c?t`<${Ht} id=${c} onClose=${()=>u(null)} onChanged=${s.reload} footer=${Vs(o,d=>{u(null),l(d)})} />`:null}
        ${$?t`<${Os} id=${$} onClose=${()=>l(null)} onDone=${s.reload} />`:null}
      </div>`}}</${_}>`:t`<${B} text="Sélectionnez une entreprise pour voir son historique fiscal." icon="building" />`}
  </div>`}function zo(){let e=T("tax.admin.books",{},[]),[n,a]=h("all"),s=i=>{try{navigator.clipboard.writeText(i),ve("Copié.","ok")}catch{ve(i)}};return t`<${_} state=${e}>${i=>t`<div class="col" style="gap:12px">
    <div class="grid c2"><${L} label="Comptabilités déposées" value=${`${i.deposited} / ${i.total}`} /><${L} label="Non déposées" value=${i.total-i.deposited} /></div>
    <${Q} value=${n} onChange=${a} tabs=${[{id:"all",label:"Toutes"},{id:"yes",label:"Déposées"},{id:"no",label:"Manquantes"}]} />
    <${b} flush><${P} rowKey="job" rows=${i.list.filter(o=>n==="all"||n==="yes"==!!o.book)} columns=${[{key:"label",label:"Entreprise"},{key:"by",label:"Déposée par",render:o=>o.book?t`${o.book.set_name}<div class="faint" style="font-size:11px">${U(o.book.set_at)}</div>`:t`<${k}>Non déposée</${k}>`},{key:"url",label:"Lien et identifiants",render:o=>o.book?t`<${le} href=${o.book.url} />${o.book.login?t`<div style="font-size:12px">Identifiant <code class="mono">${o.book.login}</code> <${p} size="sm" kind="ghost" onClick=${()=>s(o.book.login)}>Copier</${p}> · Mot de passe <code class="mono">${o.book.password}</code> <${p} size="sm" kind="ghost" onClick=${()=>s(o.book.password)}>Copier</${p}></div>`:t`<div class="faint" style="font-size:11px">Google Sheets</div>`}`:"—"}]} /></${b}>
  </div>`}</${_}>`}function Do(){let e=se(),n=T("fiscal.docs.sent",{},[]),[a,s]=h({job:"",kind:"reminder",title:"",url:"",body:""}),[i,o]=h(!1),[c,u]=j(),$=ie(e.role,"mcca.docs"),l=v=>d=>s({...a,[v]:d.currentTarget.value}),r=async()=>{if(a.job==="__all__"&&!await O("Envoyer à toutes les entreprises ?","Le document sera déposé dans la boîte de chaque entreprise imposable."))return;await c(()=>C("fiscal.docs.send",a),"Document envoyé.")&&(o(!1),s({job:"",kind:"reminder",title:"",url:"",body:""}),n.reload())};return t`<${_} state=${n}>${v=>t`<div class="col" style="gap:12px">
    <div class="row between"><span class="muted">${v.list.length} document(s) envoyé(s) · ${v.list.filter(d=>!d.read_at).length} non lu(s)</span>
      ${$?t`<${p} kind="primary" icon="send" onClick=${()=>o(!0)}>Nouveau document</${p}>`:null}</div>
    <${b} flush><${P} rows=${v.list} maxHeight=${480} columns=${[{key:"created_at",label:"Date",render:d=>N(d.created_at)},{key:"job_label",label:"Entreprise"},{key:"kind",label:"Type",render:d=>v.kinds[d.kind]||d.kind},{key:"title",label:"Titre"},{key:"sent_name",label:"Expéditeur",render:d=>t`${d.sent_name}<div class="faint" style="font-size:11px">${d.sent_service}</div>`},{key:"read",label:"Lu",render:d=>d.read_at?t`<${k} tone="ok">Lu ${U(d.read_at)}</${k}>`:t`<${k} tone="warn">Non lu</${k}>`}]} /></${b}>
    ${i?t`<${I} title="Envoyer un document à une entreprise" onClose=${()=>o(!1)} footer=${t`<${p} onClick=${()=>o(!1)}>Annuler</${p}><${p} kind="primary" busy=${u} onClick=${r}>Envoyer</${p}>`}>
      <div class="col" style="gap:10px">
        <div class="grid c2">
          <${f} label="Destinataire"><${R} value=${a.job} onChange=${l("job")} placeholder="Choisir…" options=${[{value:"__all__",label:"Toutes les entreprises"},...v.companies.map(d=>({value:d.job,label:d.label}))]} /></${f}>
          <${f} label="Type"><${R} value=${a.kind} onChange=${l("kind")} options=${Object.entries(v.kinds).filter(([d])=>d!=="warrant").map(([d,m])=>({value:d,label:m}))} /></${f}>
        </div>
        <${f} label="Titre"><${S} value=${a.title} maxlength="150" onInput=${l("title")} /></${f}>
        <${f} label="Lien PDF (https, facultatif)" hint=${v.allowedHosts?`Hébergeurs autorisés : ${v.allowedHosts.join(", ")}`:"Tout lien https."}><${S} value=${a.url} onInput=${l("url")} placeholder="https://…" /></${f}>
        <${f} label="Message"><${G} rows="6" value=${a.body} onInput=${l("body")} /></${f}>
      </div>
    </${I}>`:null}
  </div>`}</${_}>`}function Io(){let e=T("tax.rules",{},[]),[n,a]=h({title:"",url:"",body:"",notify:!1}),[s,i]=j(),o=async()=>{await s(()=>C("tax.rules.publish",n),"Règles publiées.")&&(a({title:"",url:"",body:"",notify:!1}),e.reload())},c=async()=>{await O("Retirer les règles publiées ?","",{danger:!0})&&await s(()=>C("tax.rules.withdraw"),"Règles retirées.")&&e.reload()};return t`<${_} state=${e}>${u=>t`<div class="grid c2" style="align-items:start">
    <${b} title="Publier une nouvelle version">
      <div class="col" style="gap:10px">
        <${f} label="Titre"><${S} value=${n.title} maxlength="150" onInput=${$=>a({...n,title:$.currentTarget.value})} /></${f}>
        <${f} label="Lien PDF (https)"><${S} value=${n.url} onInput=${$=>a({...n,url:$.currentTarget.value})} placeholder="https://…" /></${f}>
        <${f} label="Texte des règles"><${G} rows="8" value=${n.body} onInput=${$=>a({...n,body:$.currentTarget.value})} /></${f}>
        <${ee} label="Prévenir toutes les entreprises (courrier « Notification »)" checked=${n.notify} onChange=${$=>a({...n,notify:$})} />
        <div class="row end">${u.doc?t`<${p} kind="danger" onClick=${c}>Retirer la version en vigueur</${p}>`:null}<${p} kind="primary" busy=${i} onClick=${o}>Publier</${p}></div>
      </div>
    </${b}>
    <${b} title="Versions" flush><${P} rows=${u.versions} empty="Aucune version publiée." columns=${[{key:"version",label:"V."},{key:"title",label:"Titre",render:$=>t`${$.title}${$.url?t` · <${le} href=${$.url}>PDF</${le}>`:null}`},{key:"at",label:"Publiée",render:$=>t`${U($.at)}<div class="faint" style="font-size:11px">${$.published_name}</div>`},{key:"active",label:"",render:$=>$.active?t`<${k} tone="ok">En vigueur</${k}>`:t`<${k}>Archivée</${k}>`}]} /></${b}>
  </div>`}</${_}>`}function Us({params:e={}}){let n=se(),[a,s]=h(e.tab||"week"),[i,o]=h(e.week||null),[c,u]=h(e.job||null);V(()=>{e.tab&&s(e.tab),e.job&&(u(e.job),s("company"))},[e.tab,e.job]);let $=[{id:"week",label:"Par semaine"},{id:"company",label:"Par entreprise"},{id:"books",label:"Comptabilités"},ie(n.role,["mcca.docs","mcca.view"])&&{id:"docs",label:"Courriers"},ie(n.role,"mcca.docs")&&{id:"rules",label:"Règles en vigueur"},{id:"scale",label:"Barème"}].filter(Boolean);return t`<${z} title="Fiscalité" sub="Déclarations, paiements, majorations et redressements des entreprises">
    <${Q} tabs=${$} value=${a} onChange=${s} />
    <div style="height:12px"></div>
    ${a==="week"?t`<${So} week=${i} setWeek=${o} onCompany=${l=>{u(l),s("company")}} />`:null}
    ${a==="company"?t`<${Mo} job=${c} setJob=${u} />`:null}
    ${a==="books"?t`<${zo} />`:null}
    ${a==="docs"?t`<${Do} />`:null}
    ${a==="rules"?t`<${Io} />`:null}
    ${a==="scale"?t`<${fa} />`:null}
  </${z}>`}function Ro({a:e,roles:n,onClose:a,onDone:s}){let[i,o]=h(e?e.name:""),[c,u]=h(e?e.description:""),[$,l]=h(e?e.leaders||[]:[]),[r,v]=h(""),d=T(r.length>=2?"people.search":null,{q:r},[r]),[m,g]=j(),y=async()=>{await m(()=>C("fiscal.assoc.save",{id:e?e.id:void 0,name:i,description:c,leaders:$.map(w=>({identifier:w.identifier,role:w.role}))}),"Association enregistrée.")&&(s(),a())};return t`<${I} title=${e?`Modifier — ${e.name}`:"Nouvelle association"} onClose=${a} footer=${t`<${p} onClick=${a}>Annuler</${p}><${p} kind="primary" busy=${g} onClick=${y}>Enregistrer</${p}>`}>
    <div class="col" style="gap:10px">
      <${f} label="Nom"><${S} value=${i} maxlength="100" onInput=${w=>o(w.currentTarget.value)} /></${f}>
      <${f} label="Objet (facultatif)"><${G} rows="2" maxlength="500" value=${c} onInput=${w=>u(w.currentTarget.value)} /></${f}>
      <${f} label="Dirigeants" hint="Un don d'une entreprise dont la direction dirige l'association n'est pas déductible.">
        <div class="col" style="gap:6px">
          ${$.map((w,A)=>t`<div class="row"><span class="grow">${w.name}</span>
            <${R} value=${w.role} style="width:180px" onChange=${D=>l($.map((q,M)=>M===A?{...q,role:D.currentTarget.value}:q))} options=${n} />
            <${p} size="sm" kind="ghost" icon="trash" onClick=${()=>l($.filter((D,q)=>q!==A))} /></div>`)}
          <${ae} value=${r} onInput=${v} placeholder="Ajouter un citoyen (nom)…" />
          ${r.length>=2&&d.data?t`<div class="list">${d.data.filter(w=>!$.some(A=>A.identifier===w.identifier)).slice(0,6).map(w=>t`<div class="item" onClick=${()=>{l([...$,{identifier:w.identifier,name:w.name,role:n[0]}]),v("")}}>${w.name} <span class="faint">${w.dob||""}</span></div>`)}</div>`:null}
        </div>
      </${f}>
    </div>
  </${I}>`}function Hs(){let e=T("fiscal.assoc.list",{},[]),[n,a]=h(null),[s,i]=h(null),o=T(s?"fiscal.assoc.donations":null,{id:s},[s]),[c]=j();return t`<${z} title="Associations" sub="Bénéficiaires de dons déductibles et leurs dirigeants"
    actions=${e.data&&e.data.canEdit?t`<${p} kind="primary" icon="plus" onClick=${()=>a({})}>Nouvelle association</${p}>`:null}>
    <${_} state=${e}>${u=>t`<div class="col" style="gap:12px">
      <${b} flush><${P} rows=${u.list} selected=${s} onRow=${$=>i($.id)} empty="Aucune association." columns=${[{key:"name",label:"Association",render:$=>t`<b>${$.name}</b>${$.description?t`<div class="faint" style="font-size:11.5px">${$.description}</div>`:null}`},{key:"leaders",label:"Dirigeants",render:$=>($.leaders||[]).length?$.leaders.map(l=>`${l.name} (${l.role})`).join(", "):"—"},{key:"total",label:"Dons reçus",num:!0,render:$=>t`${x($.stats.total)}<div class="faint" style="font-size:11px">${$.stats.donors} entreprise(s)</div>`},{key:"kept",label:"Déduits",num:!0,render:$=>x($.stats.kept)},{key:"active",label:"État",render:$=>$.active?t`<${k} tone="ok">Active</${k}>`:t`<${k}>Inactive</${k}>`},{key:"act",label:"",render:$=>u.canEdit?t`<div class="row" style="gap:4px" onClick=${l=>l.stopPropagation()}>
          <${p} size="sm" kind="ghost" icon="pen" onClick=${()=>a($)} />
          <${p} size="sm" kind="ghost" onClick=${()=>c(()=>C("fiscal.assoc.setActive",{id:$.id,active:!$.active}),$.active?"Association désactivée.":"Association activée.").then(e.reload)}>${$.active?"Désactiver":"Activer"}</${p}>
          <${p} size="sm" kind="ghost" icon="trash" onClick=${async()=>{await O(`Supprimer « ${$.name} » ?`,"Les déclarations passées gardent le nom de l'association.",{danger:!0})&&c(()=>C("fiscal.assoc.remove",{id:$.id}),"Association supprimée.").then(e.reload)}} />
        </div>`:null}]} /></${b}>
      ${s?t`<${b} title="Dons reçus"><${_} state=${o} empty="Aucun don déclaré.">${$=>t`<${P} rows=${$} columns=${[{key:"week",label:"Semaine",render:l=>ke(l.week)},{key:"job_label",label:"Entreprise"},{key:"donation",label:"Don",num:!0,render:l=>x(l.donation)},{key:"kept",label:"Déduit",num:!0,render:l=>x(l.kept)},{key:"linked",label:"",render:l=>l.linked?t`<${k} tone="warn">Lié à la direction</${k}>`:null}]} />`}</${_}></${b}>`:null}
      ${n?t`<${Ro} a=${n.id?n:null} roles=${u.roles} onClose=${()=>a(null)} onDone=${e.reload} />`:null}
    </div>`}</${_}>
  </${z}>`}function Eo(){let e=T("fiscal.treasury.overview",{},[]);return t`<${_} state=${e}>${n=>t`<div class="col" style="gap:12px">
    <div class="grid c4">
      <${L} label="Solde de la trésorerie" value=${n.balance===null?"—":x(n.balance)} tone="gold" hint=${`Compte « ${n.treasury} »`} />
      <${L} label="Recettes fiscales (60 j)" value=${x(n.totals.taxIn)} tone="ok" />
      <${L} label="Impôts restant dus" value=${x(n.open.due)} hint=${`${n.open.count} déclaration(s)`} tone=${n.open.due?"warn":""} />
      <${L} label="Subventions versées (60 j)" value=${x(n.totals.subsidies)} hint=${`${n.subsidies.active} en cours · ${x(n.subsidies.weekly)}/sem.`} />
    </div>
    <${b} title="Flux par semaine"><${me} labels=${n.weeks.map(a=>vt(a.week))} format=${x} series=${[{label:"Impôts encaissés",values:n.weeks.map(a=>a.taxIn)},{label:"Amendes",values:n.weeks.map(a=>a.fines)},{label:"Subventions versées",values:n.weeks.map(a=>a.subsidies)},{label:"Recettes de la ville",values:n.weeks.map(a=>a.externalIn),dashed:!0}]} /></${b}>
    <div class="grid c2" style="align-items:start">
      <${b} title="Répartition (60 jours)"><${Qe} format=${x} items=${[{label:"Impôts",value:n.totals.taxIn},{label:"Amendes",value:n.totals.fines},{label:"Autres encaissements",value:n.totals.otherIn},{label:"Recettes de la ville",value:n.totals.externalIn},{label:"Subventions",value:-n.totals.subsidies},{label:"Autres décaissements",value:-(n.totals.otherOut+n.totals.externalOut)}]} /></${b}>
      <${b} title=${`Retards et procédures (${n.lateCount})`} flush><${P} rows=${n.late} empty="Aucun retard." columns=${[{key:"job_label",label:"Entreprise"},{key:"week",label:"Semaine",render:a=>vt(a.week)},{key:"due",label:"Dû",num:!0,render:a=>x(a.due)},{key:"f",label:"",render:a=>t`${a.missing?t`<${k} tone="bad">Non déclaré</${k}>`:null}${a.procedure?t` <${k} tone="bad">Procédure</${k}>`:null}${Number(a.redress)?t` <${k} tone="warn">Redressement</${k}>`:null}`}]} /></${b}>
    </div>
    <${b} title="Déclarations par semaine" flush><${P} rowKey="week" rows=${n.weeks.slice().reverse()} columns=${[{key:"week",label:"Semaine",render:a=>ke(a.week)},{key:"declared",label:"Déclarées",num:!0},{key:"missing",label:"Défauts",num:!0},{key:"paid",label:"Réglées",num:!0},{key:"taxDue",label:"Impôt établi",num:!0,render:a=>x(a.taxDue)},{key:"open",label:"Reste dû",num:!0,render:a=>x(a.open)},{key:"taxIn",label:"Encaissé",num:!0,render:a=>x(a.taxIn)}]} /></${b}>
  </div>`}</${_}>`}function jo(){let[e,n]=h("60"),[a,s]=h(""),i=T("fiscal.treasury.ledger",{days:Number(e)},[e]);return t`<${_} state=${i}>${o=>{let c=o.list.filter($=>!a||$.kind===a),u=[...new Map(o.list.map($=>[$.kind,$.kindLabel])).entries()];return t`<div class="col" style="gap:12px">
      <div class="row wrap">
        <${R} value=${e} onChange=${$=>n($.currentTarget.value)} options=${[{value:"7",label:"7 jours"},{value:"30",label:"30 jours"},{value:"60",label:"60 jours"},{value:"180",label:"180 jours"}]} />
        <${R} value=${a} onChange=${$=>s($.currentTarget.value)} placeholder="Tous les mouvements" options=${u.map(([$,l])=>({value:$,label:l}))} />
        <span class="muted">Entrées ${x(c.filter($=>$.amount>0).reduce(($,l)=>$+l.amount,0))} · Sorties ${x(c.filter($=>$.amount<0).reduce(($,l)=>$-l.amount,0))}</span>
      </div>
      <${b} flush><${P} rows=${c} maxHeight=${520} empty="Aucun mouvement sur la période." columns=${[{key:"at",label:"Date",render:$=>N($.at)},{key:"kindLabel",label:"Type",render:$=>t`<${k} tone=${$.amount>0?"ok":"warn"}>${$.kindLabel}</${k}>`},{key:"label",label:"Contrepartie"},{key:"detail",label:"Détail",render:$=>t`<span class="muted" style="font-size:12px">${$.detail}</span>`},{key:"amount",label:"Montant",num:!0,render:$=>t`<b class=${$.amount>0?"ok":"bad"}>${$.amount>0?"+":"−"} ${x(Math.abs($.amount))}</b>`}]} /></${b}>
    </div>`}}</${_}>`}function Lo(){let e=T("fiscal.subsidies.list",{},[]),[n,a]=j(),s=async o=>{let c=await O(`Arrêter la subvention ${o.number} ?`,`${o.job_label} ne recevra plus de versement.`,{danger:!0,okLabel:"Arrêter",input:{label:"Motif",required:!0}});c&&await n(()=>C("fiscal.subsidies.stop",{id:o.id,reason:c}),"Subvention arrêtée.")&&e.reload()},i={active:["En cours","ok"],done:["Terminée",""],stopped:["Arrêtée","bad"]};return t`<${_} state=${e}>${o=>t`<div class="col" style="gap:12px">
    <div class="alert">Les subventions sont instruites par le M.C.C.A et <b>validées par le Gouverneur</b> (application Subventions) ; elles sont ensuite versées ici chaque semaine depuis la trésorerie${o.balance!==null?` (solde actuel ${x(o.balance)})`:""}.</div>
    <${b} flush><${P} rows=${o.list} empty="Aucune subvention." columns=${[{key:"number",label:"N°"},{key:"job_label",label:"Entreprise"},{key:"amount",label:"Par semaine",num:!0,render:c=>x(c.amount)},{key:"paid",label:"Versements",render:c=>`${c.paid_weeks}${c.weeks?` / ${c.weeks}`:""}`},{key:"total_paid",label:"Total versé",num:!0,render:c=>x(c.total_paid)},{key:"next",label:"Prochain",render:c=>c.status==="active"?vt(c.next_week):"—"},{key:"status",label:"État",render:c=>t`<${k} tone=${(i[c.status]||[])[1]}>${(i[c.status]||[c.status])[0]}</${k}>${c.last_error&&c.status==="active"?t`<div class="bad" style="font-size:11px">${c.last_error}</div>`:null}`},{key:"act",label:"",render:c=>o.canAdmin&&c.status==="active"?t`<div class="row" style="gap:4px">
        ${c.last_error?t`<${p} size="sm" busy=${a} onClick=${()=>n(()=>C("fiscal.subsidies.retry",{id:c.id}),"Nouvelle tentative lancée.").then(e.reload)}>Relancer</${p}>`:null}
        <${p} size="sm" kind="danger" onClick=${()=>s(c)}>Arrêter</${p}></div>`:null}]} /></${b}>
    <${b} title="Derniers versements" flush><${P} rows=${o.payments} empty="Aucun versement." columns=${[{key:"created_at",label:"Date",render:c=>N(c.paid_at||c.created_at)},{key:"job_label",label:"Entreprise"},{key:"week",label:"Semaine",render:c=>vt(c.week)},{key:"amount",label:"Montant",num:!0,render:c=>x(c.amount)},{key:"status",label:"État",render:c=>t`<${k} tone=${c.status==="paid"?"ok":c.status==="failed"?"bad":"info"}>${c.status==="paid"?"Versé":c.status==="failed"?`Échec : ${c.error||""}`:"En cours"}</${k}>`}]} /></${b}>
  </div>`}</${_}>`}function Gs({params:e={}}){let[n,a]=h(e.tab||"overview");return V(()=>{e.tab&&a(e.tab)},[e.tab]),t`<${z} title="Trésorerie & mouvements" sub="Solde de l'État, recettes fiscales, amendes, subventions">
    <${Q} value=${n} onChange=${a} tabs=${[{id:"overview",label:"Vue d'ensemble"},{id:"ledger",label:"Registre des mouvements"},{id:"subsidies",label:"Subventions en cours"}]} />
    <div style="height:12px"></div>
    ${n==="overview"?t`<${Eo} />`:n==="ledger"?t`<${jo} />`:t`<${Lo} />`}
  </${z}>`}var ga=["pc","web"];K({id:"business.tax",title:"Impôts",icon:"receipt",group:"business",need:"boss",order:10,component:Ls,size:[1040,700]});K({id:"business.rules",title:"Règles en vigueur",icon:"scale",group:"business",need:"boss",order:30,component:Ns,size:[960,640]});K({id:"business.docs",title:"Courriers reçus",icon:"mail",group:"business",need:"boss",order:20,component:Ps,size:[1e3,660]});K({id:"mcca.taxation",title:"Fiscalité",icon:"coins",group:"mcca",need:"mcca.tax",devices:ga,order:20,component:Us,size:[1180,760]});K({id:"mcca.associations",title:"Associations",icon:"users",group:"mcca",need:["mcca.assoc","mcca.tax"],devices:ga,order:45,component:Hs,size:[1e3,660]});K({id:"mcca.treasury",title:"Trésorerie & mouvements",icon:"bank",group:"mcca",need:"mcca.tax",devices:ga,order:25,component:Gs,size:[1140,740]});K({id:"gov.taxsettings",title:"Barème fiscal",icon:"seal",group:"gov",need:"governor",order:30,component:Fs,size:[1040,700]});var Re={active:["En activité","ok"],suspended:["Suspendue","warn"],closed:["Fermée","bad"]},Ks={active:["Actif","ok"],expired:["Expiré",""],revoked:["Révoqué","bad"]},ha={pending:["En attente","warn"],accepted:["Accordée","ok"],refused:["Refusée","bad"],cancelled:["Retirée",""]},et={collecting:["Gel en cours","info"],active:["Sous séquestre","gold"],releasing:["Levée en cours","warn"],released:["Levé",""]},Js={pending:["À traiter","warn"],accepted:["Acceptée","ok"],refused:["Refusée","bad"],cancelled:["Retirée",""]},Ws={pending:["En file","warn"],done:["Envoyée","ok"],failed:["Échec","bad"]},Ue={person:"Particulier",business:"Entreprise"},ya=null;function tt(){let e=T(ya?null:"registry.config",{},[]);return e.data&&(ya=e.data),ya||{statuts:[],sectors:[],durations:[24,48,72,168,336],statusLabels:{},fieldLabels:{},proposable:[]}}var St=e=>e>=24&&e%24===0?`${e/24} jour${e/24>1?"s":""}`:`${e} h`;function He(e){if(!e||e<=0)return"—";let n=Math.floor(e/36e5);return n>=48?`${Math.floor(n/24)} j restants`:n>=1?`${n} h restantes`:`${Math.max(1,Math.round(e/6e4))} min restantes`}var Ne=({tx:e,fr:n})=>t`<span class="row wrap" style="gap:4px">
  ${e?t`<${k} tone="info">Transactions</${k}>`:null}${n?t`<${k} tone="gold">Gel des avoirs</${k}>`:null}</span>`,Mt=({w:e})=>t`<${H} status=${e.state} map=${Ks} />`,ft=({title:e,text:n="Visible uniquement avec un mandat DOJ actif."})=>t`<div class="alert warn row" style="gap:8px">
  <${ne} name="lock" size=${16} /><div><b>${e}</b><div class="muted" style="font-size:12.5px">${n}</div></div></div>`;function ka({rows:e,maxHeight:n=320}){return t`<${P} maxHeight=${n} rowKey="at" rows=${e} empty="Aucun mouvement sur 30 jours." columns=${[{key:"at",label:"Date",width:"125px",render:a=>N(a.at)},{key:"label",label:"Libellé",render:a=>t`<div>${a.label||"—"}</div>${a.counterparty?t`<div class="faint" style="font-size:11.5px">${a.counterparty}</div>`:null}`},{key:"amount",label:"Montant",num:!0,render:a=>t`<span style=${a.amount<0?"color:var(--bad)":"color:var(--ok)"}>${x(a.amount)}</span>`}]} />`}function xa({rows:e,onRow:n}){return t`<${P} rows=${e} onRow=${n} empty="Aucun mandat." columns=${[{key:"number",label:"N°",render:a=>t`<code class="mono">${a.number}</code>`},{key:"rights",label:"Droits",render:a=>t`<${Ne} tx=${a.can_transactions} fr=${a.can_freeze} />`},{key:"judge_name",label:"Juge"},{key:"expires_at",label:"Échéance",render:a=>a.state==="active"?He(a.remaining_ms):U(a.expires_at)},{key:"state",label:"État",render:a=>t`<${Mt} w=${a} />`}]} />`}var nt=({left:e,right:n})=>t`<div class="split" style="align-items:start">${e}${n}</div>`,Pe=({on:e,onClick:n,title:a,sub:s,right:i})=>t`<div class=${re("item",e&&"on")} onClick=${n}>
  <div class="row between" style="gap:8px"><div class="grow"><div class="ellipsis" style="font-weight:600">${a}</div>${s?t`<div class="faint ellipsis" style="font-size:12px">${s}</div>`:null}</div>${i||null}</div></div>`;function wa({value:e,onChange:n}){let a=e||{},s=(o,c)=>n({...a,[o]:c}),i=a.docMode||"none";return t`<${f} label="Document du mandat">
    <div class="col" style="gap:6px">
      <${R} value=${i} onChange=${o=>s("docMode",o.currentTarget.value)} options=${[{value:"none",label:"Aucun document"},{value:"text",label:"Rédiger le texte ici"},{value:"url",label:"Lien Google Docs"}]} />
      ${i==="url"?t`<${S} value=${a.docUrl||""} maxLength=${500} placeholder="https://docs.google.com/document/d/…" onInput=${o=>s("docUrl",o.currentTarget.value)} />`:null}
      ${i==="text"?t`<${G} rows=${10} value=${a.docBody||""} maxLength=${2e4} placeholder="Texte intégral du mandat…" onInput=${o=>s("docBody",o.currentTarget.value)} />`:null}
    </div>
  </${f}>`}var _a=e=>!!e&&(e.docMode==="url"&&!/^https:\/\/(docs|drive)\.google\.com\//i.test(e.docUrl||"")||e.docMode==="text"&&(e.docBody||"").trim().length<10);function Ca({w:e}){return e.doc_mode==="url"&&e.doc_url?t`<div style="margin-top:10px"><a class="btn sm" href=${e.doc_url} target="_blank" rel="noopener"><${ne} name="doc" /> Ouvrir le document (Google Docs)</a> <span class="faint mono" style="font-size:11px">${e.doc_url}</span></div>`:e.doc_mode==="text"&&e.doc_body?t`<div style="margin-top:10px"><h4 style="margin:0 0 4px">Texte du mandat</h4><div class="card" style="white-space:pre-wrap;padding:10px">${e.doc_body}</div></div>`:null}function Gt({mode:e,target:n,onClose:a,onDone:s}){let i=tt(),[o,c]=h(n?n.type:"business"),[u,$]=h(""),[l,r]=h(n||null),[v,d]=h(!1),[m,g]=h(!1),[y,w]=h(String((i.durations||[])[0]||24)),[A,D]=h(""),[q,M]=h(""),[F,J]=h(""),[X,ye]=h({docMode:"none"}),[ce,Z]=j(),fe=T(l?null:"warrants.targets",{type:o,q:u},[o,u,!!l]),dn=e==="request"?20:5,Xn=async()=>{let E=await ce(()=>C(e==="request"?"warrants.request":"warrants.create",{targetType:l.type||o,targetId:l.id,transactions:v,freeze:m,hours:Number(y),reason:A,reference:q,investigationId:F.trim()||void 0,...X}),e==="request"?"Demande transmise aux magistrats.":"Mandat délivré.");E&&(s&&s(E),a())};return t`<${I} wide title=${e==="request"?"Demande de mandat":"Délivrer un mandat"} onClose=${a} footer=${t`
    <${p} onClick=${a}>Annuler</${p}>
    <${p} kind="primary" icon=${e==="request"?"send":"gavel"} busy=${Z} disabled=${!l||!v&&!m||A.trim().length<dn||_a(X)} onClick=${Xn}>${e==="request"?"Envoyer la demande":"Délivrer le mandat"}</${p}>`}>
    <div class="grid c2">
      <${f} label="Cible">
        ${l?t`<div class="row between alert info"><span><b>${l.label}</b> <span class="faint">· ${Ue[l.type||o]}</span></span>
          ${n?null:t`<${p} size="sm" kind="ghost" icon="x" onClick=${()=>r(null)}>Changer</${p}>`}</div>`:t`<div class="col" style="gap:6px">
          <${R} value=${o} onChange=${E=>c(E.currentTarget.value)} options=${[{value:"business",label:"Entreprise"},{value:"person",label:"Particulier"}]} />
          <${ae} value=${u} onInput=${$} placeholder=${o==="person"?"Nom, prénom (2 lettres min.)…":"Nom de l'entreprise…"} />
          <div class="list card flush" style="max-height:170px;overflow:auto">
            ${(fe.data||[]).map(E=>t`<div class="item" onClick=${()=>r({...E,type:o})}><b>${E.label}</b> <span class="faint" style="font-size:12px">${E.sub}</span></div>`)}
            ${fe.data&&!fe.data.length?t`<div class="faint" style="padding:10px">Aucun résultat.</div>`:null}
          </div></div>`}
      </${f}>
      <div class="col">
        <${f} label="Droits ${e==="request"?"demandés":"accordés"}">
          <div class="col" style="gap:6px">
            <${ee} label="Consultation des mouvements bancaires" checked=${v} onChange=${d} />
            <${ee} label="Gel et mise sous séquestre des avoirs" checked=${m} onChange=${g} />
          </div>
        </${f}>
        <${f} label="Durée"><${R} value=${y} onChange=${E=>w(E.currentTarget.value)} options=${(i.durations||[]).map(E=>({value:String(E),label:St(E)}))} /></${f}>
      </div>
    </div>
    <${f} label=${e==="request"?"Exposé des motifs":"Motif"} hint=${`${A.trim().length} caractère(s) — ${dn} minimum.`}>
      <${G} value=${A} onInput=${E=>D(E.currentTarget.value)} placeholder=${e==="request"?"Faits constatés, éléments de l'enquête, nécessité de la mesure…":"Motif de la décision"} />
    </${f}>
    <div class="grid c2">
      <${f} label="Référence (facultatif)"><${S} value=${q} maxLength=${60} onInput=${E=>M(E.currentTarget.value)} placeholder="N° de procédure, PV…" /></${f}>
      <${f} label="Enquête liée (facultatif)" hint="Identifiant de l'enquête M.C.C.A."><${S} value=${F} maxLength=${26} onInput=${E=>J(E.currentTarget.value)} /></${f}>
    </div>
    <${wa} value=${X} onChange=${ye} />
  </${I}>`}var No={declared:["Déclarée","info"],paying:["Paiement en cours","warn"],paid:["Payée","ok"],reset:["Annulée",""]};function Qs({params:e={},session:n,open:a}){let[s,i]=h(e.tab||(e.identifier?"people":"companies")),o=T("registry.proposals",{status:"pending"},[]);return V(()=>{e.tab&&i(e.tab)},[e._t]),t`<${z} title="Registre des entreprises & fiches" sub="Registre officiel, fiches entreprises et particuliers. Toute consultation est journalisée.">
    <${Q} value=${s} onChange=${i} tabs=${[{id:"companies",label:"Entreprises"},{id:"people",label:"Particuliers"},{id:"proposals",label:"Corrections proposées",count:(o.data||[]).length}]} />
    ${s==="companies"?t`<${Po} initialJob=${e.job} session=${n} open=${a} />`:null}
    ${s==="people"?t`<${Vo} initial=${e.identifier} session=${n} open=${a} />`:null}
    ${s==="proposals"?t`<${Oo} session=${n} onChange=${o.reload} />`:null}
  </${z}>`}function Po({initialJob:e,session:n,open:a}){let s=tt(),[i,o]=h(""),[c,u]=h(""),[$,l]=h(""),[r,v]=h(""),[d,m]=h(e||null),g=T("registry.companies",{q:i,statut:c,sector:$,status:r},[i,c,$,r]);return t`<${nt}
    left=${t`<${b} flush>
      <div class="col" style="padding:10px;gap:6px">
        <${ae} value=${i} onInput=${o} placeholder="Nom, métier, avocat, téléphone…" />
        <div class="row" style="gap:6px">
          <${R} value=${c} onChange=${y=>u(y.currentTarget.value)} placeholder="Tous statuts" options=${s.statuts} />
          <${R} value=${$} onChange=${y=>l(y.currentTarget.value)} placeholder="Tous secteurs" options=${s.sectors.map(y=>({value:y.id,label:y.label}))} />
        </div>
        <${R} value=${r} onChange=${y=>v(y.currentTarget.value)} placeholder="Toutes situations" options=${Object.entries(Re).map(([y,w])=>({value:y,label:w[0]}))} />
      </div>
      <${_} state=${g}>${y=>y.length?t`<div class="list" style="max-height:520px;overflow:auto">${y.map(w=>t`<${Pe} key=${w.job} on=${w.job===d} onClick=${()=>m(w.job)}
        title=${w.label} sub=${`${w.statut||"—"} · ${w.sectorLabel}`}
        right=${t`<span class="row" style="gap:4px">${w.seized?t`<${k} tone="gold">Séquestre</${k}>`:null}${w.warrant?t`<${k} tone="info">Mandat</${k}>`:null}${w.proposals?t`<${k} tone="warn">${w.proposals}</${k}>`:null}${w.status!=="active"?t`<${H} status=${w.status} map=${Re} />`:null}</span>`} />`)}</div>`:t`<${B} text="Aucune entreprise." />`}</${_}>
    </${b}>`}
    right=${d?t`<${qo} key=${d} job=${d} session=${n} open=${a} onChanged=${g.reload} />`:t`<${b}><${B} icon="building" text="Sélectionnez une entreprise." /></${b}>`} />`}function qo({job:e,session:n,open:a,onChanged:s}){let i=T("registry.company",{job:e},[e]),[o,c]=h("fiche"),[u,$]=h(!1),[l,r]=h(!1);if(i.loading&&!i.data)return t`<${b}><${Me} /></${b}>`;if(i.error)return t`<${Ye} error=${i.error} onRetry=${i.reload} />`;let v=i.data,d=v.company,m=()=>{i.reload(),s&&s()};return t`<div class="col">
    <${b} title=${t`${d.label} <span class="faint mono" style="font-size:11px;text-transform:none">${d.job}</span>`} actions=${t`
      <${H} status=${d.status} map=${Re} />
      <${ze} kind="company_public" refId=${d.job} />
      ${v.canEdit?t`<${p} size="sm" icon="pen" onClick=${()=>$(!0)}>Modifier</${p}>`:null}`}>
      <div class="grid c4">
        <${L} label="Statut juridique" value=${t`<span style="font-size:15px">${d.statut||"—"}</span>`} />
        <${L} label="Secteur" value=${t`<span style="font-size:15px">${v.public.sectorLabel}</span>`} />
        <${L} label="Employés" value=${v.esx?v.esx.employees:"—"} />
        <${L} label="Compte société" value=${v.society!==void 0?x(v.society):"🔒"} tone=${v.seizure?"warn":""} hint=${v.seizure?"Sous séquestre":""} />
      </div>
    </${b}>
    ${v.warrant?t`<div class="alert info row" style="gap:8px"><b>Mandat actif</b><${Ne} tx=${v.warrant.transactions} fr=${v.warrant.freeze} /></div>`:null}
    <${Q} value=${o} onChange=${c} tabs=${[{id:"fiche",label:"Fiche"},{id:"staff",label:"Employés"},{id:"finance",label:"Finances"},{id:"legal",label:"Mandats & séquestre",count:v.warrants.filter(g=>g.state==="active").length},{id:"proposals",label:"Corrections",count:v.proposals.filter(g=>g.status==="pending").length}]} />
    ${o==="fiche"?t`<div class="grid c2">
      <${b} title="Identification">
        <${te} items=${[["Raison sociale",d.label],["Métier ESX",t`<code class="mono">${d.job}</code>`],["Statut juridique",d.statut||"—"],["Secteur",v.public.sectorLabel],["Date d'enregistrement",U(d.registered_at)],["Situation",t`<${H} status=${d.status} map=${Re} />`],d.meta&&d.meta.owner?["Dirigeant déclaré",d.meta.owner.name||d.meta.owner.identifier]:null,["Avocat désigné",d.lawyer||"—"],["Adresse",d.address||"—"],["Téléphone de l'entreprise",d.phone||"—"],["Téléphone du patron",d.boss_phone||"—"]]} />
      </${b}>
      <div class="col">
        <${b} title="Compte rendu public" actions=${t`<span class="faint" style="font-size:11.5px">Visible du public et projetable</span>`}>
          ${d.public_note?t`<div style="white-space:pre-wrap">${d.public_note}</div>`:t`<div class="faint">Aucun compte rendu public.</div>`}
        </${b}>
        <${b} title="Livre de comptes">
          <${te} items=${[["Lien",d.book_url?t`<${le} href=${d.book_url}>Ouvrir le livre</${le}>`:"—"],["Identifiant",d.book_login||"—"],["Mot de passe",d.book_password?t`<code class="mono">${d.book_password}</code>`:"—"]]} />
        </${b}>
        ${d.meta&&(d.meta.cases||d.meta.statusHistory||d.meta.legacy_notes)?t`<${b} title="Historique">
          <div class="timeline">
            ${(d.meta.cases||[]).map(g=>t`<div class="ev gold"><b>${g.type==="company_takeover"?"Reprise":"Création"}</b> — dossier ${g.number}<div class="faint" style="font-size:12px">${U(g.at)}</div></div>`)}
            ${(d.meta.statusHistory||[]).map(g=>t`<div class="ev ${g.to==="active"?"ok":"bad"}">${Re[g.to]?Re[g.to][0]:g.to} — ${g.by}<div class="faint" style="font-size:12px">${N(g.at)}${g.reason?" · "+g.reason:""}</div></div>`)}
            ${d.meta.legacy_notes?t`<div class="ev">Notes reprises de l'ancien registre (internes)<div class="muted" style="font-size:12px;white-space:pre-wrap">${d.meta.legacy_notes}</div></div>`:null}
          </div>
        </${b}>`:null}
      </div>
    </div>`:null}
    ${o==="staff"?t`<${b} flush>${v.employees?t`<${P} rowKey="identifier" rows=${v.employees} empty="Aucun employé." columns=${[{key:"name",label:"Nom",render:g=>t`${g.name} ${g.boss?t`<${k} tone="gold">Direction</${k}>`:null}`},{key:"gradeLabel",label:"Grade"},{key:"phone",label:"Téléphone",render:g=>g.phone||"—"}]} />`:t`<div style="padding:12px">${v.locks.employees?t`<${ft} title="Liste des employés" />`:t`<${B} text="Liste des employés non communiquée par Orion (contrôle sur place)." />`}</div>`}</${b}>`:null}
    ${o==="finance"?t`<div class="col">
      <${b} title="Déclarations récentes" flush>${v.declarations.length?t`<${P} rows=${v.declarations} columns=${[{key:"week",label:"Semaine",render:g=>U(g.week)},{key:"revenue",label:"Chiffre d'affaires",num:!0,render:g=>x(g.revenue)},{key:"charges",label:"Charges",num:!0,render:g=>x(g.charges)},{key:"tax",label:"Impôt",num:!0,render:g=>x(g.tax+(g.surcharge||0))},{key:"status",label:"État",render:g=>g.missing?t`<${k} tone="bad">Non déclarée</${k}>`:t`<${H} status=${g.status} map=${No} />`}]} />`:t`<${B} text="Aucune déclaration enregistrée." />`}</${b}>
      <${b} title="Mouvements bancaires (30 jours)" flush>
        ${v.transactions?t`<${ka} rows=${v.transactions} />`:t`<div style="padding:12px">${v.locks.transactions?t`<${ft} title="Mouvements bancaires" text="Mandat « transactions » requis." />`:t`<${B} text="Non disponible." />`}</div>`}
      </${b}>
      ${v.locks.vehicles?t`<${ft} title="Véhicules de l'entreprise" text="Sous mandat : consultation sur place ou via le registre du véhicule." />`:null}
    </div>`:null}
    ${o==="legal"?t`<div class="col">
      <${b} title="Mandats" flush actions=${ie(n.role,"mcca")?t`<${p} size="sm" icon="gavel" onClick=${()=>r(!0)}>Demander un mandat</${p}>`:null}>
        <${xa} rows=${v.warrants} onRow=${g=>a&&a("justice.warrants",{id:g.id})} />
      </${b}>
      <${b} title="Séquestre">${v.seizure?t`<div class="col">
        <div class="row between"><${H} status=${v.seizure.status} map=${et} /><b style="font-size:18px">${x(v.seizure.total)}</b></div>
        <div class="faint" style="font-size:12.5px">Posé par ${v.seizure.agent_name} le ${N(v.seizure.created_at)}</div>
        ${v.canFreeze&&n.device==="pc"?t`<div class="row end"><${p} size="sm" icon="lock" onClick=${()=>a("mcca.seizures",{id:v.seizure.id})}>Ouvrir le séquestre</${p}></div>`:null}
      </div>`:t`<div class="faint">Aucun séquestre en cours.</div>`}</${b}>
    </div>`:null}
    ${o==="proposals"?t`<${b} flush><${Aa} rows=${v.proposals} canDecide=${v.canEdit} onChange=${m} /></${b}>`:null}
    ${u?t`<${Fo} company=${d} onClose=${()=>$(!1)} onDone=${m} />`:null}
    ${l?t`<${Gt} mode="request" target=${{type:"business",id:d.job,label:d.label}} onClose=${()=>r(!1)} onDone=${m} />`:null}
  </div>`}var Bo=e=>{if(!e)return"";let n=new Date(Number(e));return`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,"0")}-${String(n.getDate()).padStart(2,"0")}`};function Fo({company:e,onClose:n,onDone:a}){let s=tt(),[i,o]=h({statut:e.statut||"",sector:e.sector||"",status:e.status,lawyer:e.lawyer||"",address:e.address||"",phone:e.phone||"",boss_phone:e.boss_phone||"",public_note:e.public_note||"",registered_at:Bo(e.registered_at),reason:""}),[c,u]=j(),$=r=>v=>o({...i,[r]:v.currentTarget.value}),l=async()=>{await c(()=>C("registry.update",{job:e.job,...i}),"Fiche mise à jour.")&&(a(),n())};return t`<${I} wide title=${`Modifier la fiche — ${e.label}`} onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}><${p} kind="primary" busy=${u} onClick=${l}>Enregistrer</${p}>`}>
    <div class="grid c3">
      <${f} label="Statut juridique"><${R} value=${i.statut} onChange=${$("statut")} placeholder="—" options=${s.statuts} /></${f}>
      <${f} label="Secteur d'activité"><${R} value=${i.sector} onChange=${$("sector")} options=${s.sectors.map(r=>({value:r.id,label:r.label}))} /></${f}>
      <${f} label="Situation"><${R} value=${i.status} onChange=${$("status")} options=${Object.entries(Re).map(([r,v])=>({value:r,label:v[0]}))} /></${f}>
    </div>
    ${i.status!==e.status&&i.status!=="active"?t`<${f} label="Motif (obligatoire)"><${S} value=${i.reason} onInput=${$("reason")} placeholder="Motif de la suspension / fermeture" /></${f}>`:null}
    <div class="grid c2">
      <${f} label="Avocat désigné"><${S} value=${i.lawyer} maxLength=${150} onInput=${$("lawyer")} /></${f}>
      <${f} label="Date d'enregistrement"><${S} type="date" value=${i.registered_at} onInput=${$("registered_at")} /></${f}>
      <${f} label="Adresse"><${S} value=${i.address} maxLength=${200} onInput=${$("address")} /></${f}>
      <div class="grid c2">
        <${f} label="Tél. entreprise"><${S} value=${i.phone} onInput=${$("phone")} /></${f}>
        <${f} label="Tél. patron"><${S} value=${i.boss_phone} onInput=${$("boss_phone")} /></${f}>
      </div>
    </div>
    <${f} label="Compte rendu public" hint="Visible de tous (annuaire, 2ᵉ écran). Aucune information d'enquête."><${G} value=${i.public_note} maxLength=${1e3} onInput=${$("public_note")} /></${f}>
  </${I}>`}function Aa({rows:e,canDecide:n,onChange:a,showCompany:s}){let i=tt(),[o,c]=j(),u=r=>(i.fieldLabels||{})[r]||r,$=(r,v)=>r==="sector"&&(i.sectors.find(d=>d.id===v)||{}).label||v,l=async(r,v)=>{let d=v?await O("Accepter la correction ?",`La fiche ${r.job_label} sera mise à jour.`,{okLabel:"Accepter",input:{label:"Commentaire (facultatif)"}}):await O("Refuser la correction","",{danger:!0,okLabel:"Refuser",input:{label:"Motif du refus",required:!0}});if(d===null||d===!1)return;await o(()=>C("registry.proposals.decide",{id:r.id,accept:v,decision:d||""}),v?"Correction appliquée.":"Correction refusée.")&&a&&a()};return e.length?t`<div class="list">${e.map(r=>t`<div class="item" style="cursor:default" key=${r.id}>
    <div class="row between"><div><b>${s?r.job_label+" — ":""}${r.proposer_name}</b> <span class="faint" style="font-size:12px">${$e(r.created_at)}</span></div><${H} status=${r.status} map=${Js} /></div>
    <table class="table" style="margin:6px 0"><tbody>${Object.entries(r.changes||{}).map(([v,d])=>t`<tr><td class="muted" style="width:34%">${u(v)}</td>
      <td><s class="faint">${$(v,(r.previous||{})[v])||"—"}</s> → <b>${$(v,d)||"—"}</b></td></tr>`)}</tbody></table>
    ${r.message?t`<div class="muted" style="font-size:12.5px;white-space:pre-wrap">« ${r.message} »</div>`:null}
    ${r.decision?t`<div class="faint" style="font-size:12px">Décision de ${r.decided_name||"—"} : ${r.decision}</div>`:null}
    ${n&&r.status==="pending"?t`<div class="row end" style="margin-top:6px"><${p} size="sm" kind="danger" busy=${c} onClick=${()=>l(r,!1)}>Refuser</${p}><${p} size="sm" kind="primary" icon="check" busy=${c} onClick=${()=>l(r,!0)}>Accepter</${p}></div>`:null}
  </div>`)}</div>`:t`<${B} text="Aucune proposition de correction." />`}function Oo({session:e,onChange:n}){let[a,s]=h("pending"),i=T("registry.proposals",{status:a},[a]);return t`<${b} flush title="Corrections proposées par les patrons" actions=${t`<${R} value=${a} onChange=${o=>s(o.currentTarget.value)} options=${[{value:"pending",label:"À traiter"},{value:"all",label:"Toutes"}]} />`}>
    <${_} state=${i}>${o=>t`<${Aa} rows=${o} showCompany canDecide=${ie(e.role,"mcca.tax")} onChange=${()=>{i.reload(),n&&n()}} />`}</${_}>
  </${b}>`}function Vo({initial:e,session:n,open:a}){let[s,i]=h(""),[o,c]=h(e||null),u=T(s.trim().length>=2?"registry.people":null,{q:s.trim()},[s]);return t`<${nt}
    left=${t`<${b} flush>
      <div style="padding:10px"><${ae} value=${s} onInput=${i} placeholder="Nom, prénom, identifiant (2 lettres min.)" /></div>
      ${s.trim().length<2?t`<${B} icon="user" text="Recherchez une personne." />`:t`<${_} state=${u}>${$=>$.length?t`<div class="list" style="max-height:520px;overflow:auto">${$.map(l=>t`<${Pe} key=${l.identifier} on=${l.identifier===o} onClick=${()=>c(l.identifier)} title=${l.name} sub=${`${l.jobLabel||"—"}${l.dob?" · né(e) le "+l.dob:""}`} />`)}</div>`:t`<${B} text="Aucun résultat." />`}</${_}>`}
    </${b}>`}
    right=${o?t`<${Uo} key=${o} identifier=${o} session=${n} open=${a} />`:t`<${b}><${B} icon="user" text="Sélectionnez une personne." /></${b}>`} />`}function Uo({identifier:e,session:n,open:a}){let s=T("registry.person",{identifier:e},[e]),[i,o]=h(!1);if(s.loading&&!s.data)return t`<${b}><${Me} /></${b}>`;if(s.error)return t`<${Ye} error=${s.error} onRetry=${s.reload} />`;let c=s.data,u=c.identity;return t`<div class="col">
    <${b} title=${c.name} actions=${t`${c.warrant?t`<${Ne} tx=${c.warrant.transactions} fr=${c.warrant.freeze} />`:t`<${k}>Sans mandat</${k}>`}
      <${p} size="sm" icon="gavel" onClick=${()=>o(!0)}>Demander un mandat</${p}>`}>
      ${u?t`<${te} items=${[["Nom",`${u.firstname} ${u.lastname}`],["Date de naissance",u.dob||"—"],["Sexe",u.sex==="m"?"Homme":u.sex==="f"?"Femme":u.sex||"—"],["Téléphone",u.phone||"—"],["Emploi",`${u.jobLabel||"—"}${u.grade?" — "+u.grade:""}`],["Identifiant",t`<code class="mono" style="font-size:11.5px">${c.identifier}</code>`]]} />`:t`<${ft} title="Identité" />`}
    </${b}>
    <div class="grid c2">
      <${b} title="Solde bancaire">${c.bank!==void 0?t`<div style="font-size:22px;font-weight:700">${x(c.bank)}</div>`:c.locks.balance?t`<${ft} title="Solde" />`:t`<div class="faint">Non communiqué.</div>`}</${b}>
      <${b} title="Séquestre">${c.seizure?t`<div class="row between"><${H} status=${c.seizure.status} map=${et} /><b>${x(c.seizure.total)}</b></div>`:t`<div class="faint">Aucun séquestre en cours.</div>`}</${b}>
    </div>
    <${b} title="Mouvements bancaires (30 jours)" flush>${c.transactions?t`<${ka} rows=${c.transactions} />`:t`<div style="padding:12px">${c.locks.transactions?t`<${ft} title="Mouvements bancaires" text="Mandat « transactions » requis." />`:t`<${B} text="Non disponible." />`}</div>`}</${b}>
    <${b} title="Mandats" flush><${xa} rows=${c.warrants} onRow=${$=>a&&a("justice.warrants",{id:$.id})} /></${b}>
    <div class="faint" style="font-size:12px">Véhicules : jamais communiqués par Orion (enquête de terrain).</div>
    ${i?t`<${Gt} mode="request" target=${{type:"person",id:c.identifier,label:c.name}} onClose=${()=>o(!1)} onDone=${s.reload} />`:null}
  </div>`}function Ys(){let[e,n]=h(""),[a,s]=h(null),i=T("registry.companies",{q:e},[e]),o=T(a?"registry.lookup":null,{job:a},[a]);return a?t`<${z} title="Business Lookup" actions=${t`<${p} icon="back" onClick=${()=>s(null)}>Retour</${p}>`}>
      <${_} state=${o}>${c=>t`<div class="col">
        <${b} title=${c.label} actions=${t`<${H} status=${c.status} map=${Re} />`}>
          <${te} items=${[["Statut juridique",c.statut||"—"],["Secteur",c.sectorLabel],["Adresse",c.address||"—"],["Avocat",c.lawyer||"—"],["Téléphone",c.phone||"—"],["Tél. patron",c.boss_phone||"—"],["Employés",c.employees??"—"],["Enregistrée le",U(c.registered_at)]]} />
        </${b}>
        <div class="grid c2">
          <${b} title="Direction">${c.bosses.length?t`<div class="list">${c.bosses.map(u=>t`<div class="item" style="cursor:default"><b>${u.name}</b> <span class="faint">· ${u.grade}</span><div class="faint" style="font-size:12px">${u.phone||"—"}</div></div>`)}</div>`:t`<div class="faint">Aucun dirigeant en poste.</div>`}</${b}>
          <${b} title="Situation judiciaire">
            <div class="col" style="gap:6px">
              ${c.warrant?t`<div class="row between"><span>Mandat actif</span><${Ne} tx=${c.warrant.transactions} fr=${c.warrant.freeze} /></div><div class="faint" style="font-size:12px">${He(c.warrant.expires_at-Date.now())}</div>`:t`<div class="faint">Aucun mandat actif.</div>`}
              ${c.seized?t`<${k} tone="gold">Avoirs sous séquestre</${k}>`:null}
            </div>
          </${b}>
        </div>
        ${c.public_note?t`<${b} title="Compte rendu public"><div style="white-space:pre-wrap">${c.public_note}</div></${b}>`:null}
        <div class="faint" style="font-size:12px">Fiche complète (finances, employés, mandats) : poste Orion OS ou site M.C.C.A.</div>
      </div>`}</${_}>
    </${z}>`:t`<${z} title="Business Lookup" sub="Recherche d'entreprise — lecture seule.">
    <${ae} value=${e} onInput=${n} placeholder="Nom de l'entreprise, téléphone…" />
    <${b} flush><${_} state=${i}>${c=>c.length?t`<div class="list">${c.map(u=>t`<${Pe} key=${u.job} onClick=${()=>s(u.job)} title=${u.label} sub=${`${u.statut||"—"} · ${u.sectorLabel}${u.phone?" · "+u.phone:""}`}
      right=${t`<span class="row" style="gap:4px">${u.warrant?t`<${k} tone="info">Mandat</${k}>`:null}<${H} status=${u.status} map=${Re} /></span>`} />`)}</div>`:t`<${B} text="Aucune entreprise." />`}</${_}></${b}>
  </${z}>`}function Xs({session:e}){let n=T("business.registry.mine",{},[]),[a,s]=h(!1),[i,o]=h(!1),[c,u]=j();return t`<${z} title="Ma fiche au registre" sub="Informations officielles de votre entreprise auprès du M.C.C.A.">
    <${_} state=${n}>${$=>{let l=$.company;return l?t`<div class="col">
        <${b} title=${l.label} actions=${t`<${H} status=${l.status} map=${Re} />${l.status!=="closed"?t`<${p} size="sm" kind="primary" icon="pen" disabled=${!!$.pending} onClick=${()=>s(!0)}>Proposer une correction</${p}>`:null}`}>
          <${te} items=${[["Statut juridique",l.statut||"—"],["Secteur d'activité",l.sectorLabel],["Date d'enregistrement",U(l.registered_at)],["Avocat désigné",l.lawyer||"—"],["Adresse",l.address||"—"],["Téléphone de l'entreprise",l.phone||"—"],["Téléphone du patron",l.boss_phone||"—"]]} />
          ${l.public_note?t`<div class="alert" style="margin-top:10px;white-space:pre-wrap"><b>Compte rendu public</b><br />${l.public_note}</div>`:null}
        </${b}>
        ${$.pending?t`<div class="alert warn row between"><span>Une correction est en attente de validation par le M.C.C.A (${$e($.pending.created_at)}).</span>
          <${p} size="sm" busy=${u} onClick=${async()=>{await c(()=>C("business.registry.cancel",{id:$.pending.id}),"Proposition retirée.")&&n.reload()}}>Retirer</${p}></div>`:null}
        <${b} title="Livre de comptes" actions=${t`<${p} size="sm" icon="link" onClick=${()=>o(!0)}>${l.book_url?"Modifier":"Renseigner"}</${p}>`}>
          <${te} items=${[["Lien",l.book_url?t`<${le} href=${l.book_url}>Ouvrir</${le}>`:"Non renseigné"],["Identifiant",l.book_login||"—"],["Mot de passe",l.hasBookPassword?"Enregistré":"—"]]} />
        </${b}>
        <${b} title="Historique des corrections" flush><${Aa} rows=${$.proposals} /></${b}>
        ${a?t`<${Ho} company=${l} onClose=${()=>s(!1)} onDone=${n.reload} />`:null}
        ${i?t`<${Go} company=${l} onClose=${()=>o(!1)} onDone=${n.reload} />`:null}
      </div>`:t`<${b}><${B} icon="building" text="La fiche de votre entreprise est en cours de création au registre." /></${b}>`}}</${_}>
  </${z}>`}function Ho({company:e,onClose:n,onDone:a}){let s=tt(),[i,o]=h({statut:e.statut||"",sector:e.sector||"",lawyer:e.lawyer||"",address:e.address||"",phone:e.phone||"",boss_phone:e.boss_phone||"",public_note:e.public_note||""}),[c,u]=h(""),[$,l]=j(),r=m=>g=>o({...i,[m]:g.currentTarget.value}),v=Object.fromEntries(Object.entries(i).filter(([m,g])=>String(g)!==String(e[m]??""))),d=async()=>{await $(()=>C("business.registry.propose",{changes:v,message:c}),"Proposition envoyée au M.C.C.A.")&&(a(),n())};return t`<${I} wide title="Proposer une correction" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" icon="send" busy=${l} disabled=${!Object.keys(v).length} onClick=${d}>Envoyer (${Object.keys(v).length} champ${Object.keys(v).length>1?"s":""})</${p}>`}>
    <div class="alert info">Modifiez les champs à corriger. Un agent du M.C.C.A validera votre proposition.</div>
    <div class="grid c2">
      <${f} label="Statut juridique"><${R} value=${i.statut} onChange=${r("statut")} placeholder="—" options=${s.statuts} /></${f}>
      <${f} label="Secteur d'activité"><${R} value=${i.sector} onChange=${r("sector")} options=${s.sectors.map(m=>({value:m.id,label:m.label}))} /></${f}>
      <${f} label="Avocat désigné"><${S} value=${i.lawyer} maxLength=${150} onInput=${r("lawyer")} /></${f}>
      <${f} label="Adresse"><${S} value=${i.address} maxLength=${200} onInput=${r("address")} /></${f}>
      <${f} label="Téléphone de l'entreprise"><${S} value=${i.phone} onInput=${r("phone")} /></${f}>
      <${f} label="Téléphone du patron"><${S} value=${i.boss_phone} onInput=${r("boss_phone")} /></${f}>
    </div>
    <${f} label="Compte rendu public"><${G} value=${i.public_note} maxLength=${1e3} onInput=${r("public_note")} /></${f}>
    <${f} label="Message au M.C.C.A (facultatif)"><${G} value=${c} maxLength=${1e3} onInput=${m=>u(m.currentTarget.value)} placeholder="Justification, pièces disponibles…" /></${f}>
  </${I}>`}function Go({company:e,onClose:n,onDone:a}){let[s,i]=h(e.book_url||""),[o,c]=h(e.book_login||""),[u,$]=h(""),[l,r]=j();return t`<${I} title="Livre de comptes" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}><${p} kind="primary" busy=${r} onClick=${async()=>{await l(()=>C("business.registry.setBook",{url:s,login:o,password:u}),"Livre de comptes enregistré.")&&(a(),n())}}>Enregistrer</${p}>`}>
    <${f} label="Lien Google Sheets" hint="https://docs.google.com/spreadsheets/… — laisser vide pour retirer."><${S} value=${s} onInput=${d=>i(d.currentTarget.value)} /></${f}>
    <${f} label="Identifiant (facultatif)"><${S} value=${o} maxLength=${100} onInput=${d=>c(d.currentTarget.value)} /></${f}>
    <${f} label="Mot de passe (facultatif)" hint=${e.hasBookPassword?"Laisser vide pour conserver le mot de passe actuel.":""}><${S} type="password" value=${u} maxLength=${200} onInput=${d=>$(d.currentTarget.value)} /></${f}>
  </${I}>`}function Zs({params:e={},session:n,open:a}){let s=ie(n.role,"judge"),i=ie(n.role,"mcca"),[o,c]=h(e.tab||"warrants"),[u,$]=h(null),[l,r]=h(0),v=T("warrants.requests",{status:"pending"},[l]);return V(()=>{e.tab?c(e.tab):e.id&&c("warrants")},[e._t]),t`<${z} title="Mandats DOJ" sub=${s?"Délivrance, décisions et révocations — Department of Justice.":"Demandes de mandat et suivi des mandats délivrés."}
    actions=${t`${i?t`<${p} icon="send" onClick=${()=>$("request")}>Demander un mandat</${p}>`:null}
      ${s?t`<${p} kind="primary" icon="gavel" onClick=${()=>$("create")}>Délivrer un mandat</${p}>`:null}`}>
    <${Q} value=${o} onChange=${c} tabs=${[{id:"warrants",label:"Mandats"},{id:"requests",label:"Demandes",count:(v.data||[]).length}]} />
    ${o==="warrants"?t`<${Ko} key=${"w"+l} initial=${e.tab?null:e.id} session=${n} open=${a} />`:t`<${Wo} key=${"r"+l} initial=${e.tab==="requests"?e.id:null} session=${n} onChange=${()=>r(l+1)} />`}
    ${u?t`<${Gt} mode=${u} onClose=${()=>$(null)} onDone=${()=>{r(l+1),c(u==="request"?"requests":"warrants")}} />`:null}
  </${z}>`}function Ko({initial:e,session:n,open:a}){let[s,i]=h(e?"all":"active"),[o,c]=h(""),[u,$]=h(e||null),l=T("warrants.list",{filter:s,q:o},[s,o]);return t`<${nt}
    left=${t`<${b} flush>
      <div class="col" style="padding:10px;gap:6px">
        <${ae} value=${o} onInput=${c} placeholder="Cible, n°, référence, juge…" />
        <${R} value=${s} onChange=${r=>i(r.currentTarget.value)} options=${[{value:"active",label:"Actifs"},{value:"expired",label:"Expirés"},{value:"revoked",label:"Révoqués"},{value:"all",label:"Tous"}]} />
      </div>
      <${_} state=${l}>${r=>r.length?t`<div class="list" style="max-height:520px;overflow:auto">${r.map(v=>t`<${Pe} key=${v.id} on=${v.id===u} onClick=${()=>$(v.id)}
        title=${v.target_label} sub=${`${v.number} · ${Ue[v.target_type]} · ${v.state==="active"?He(v.remaining_ms):N(v.expires_at)}`} right=${t`<${Mt} w=${v} />`} />`)}</div>`:t`<${B} icon="gavel" text="Aucun mandat." />`}</${_}>
    </${b}>`}
    right=${u?t`<${Jo} key=${u} id=${u} session=${n} open=${a} onChange=${l.reload} />`:t`<${b}><${B} icon="gavel" text="Sélectionnez un mandat." /></${b}>`} />`}function Jo({id:e,session:n,open:a,onChange:s}){let i=T("warrants.get",{id:e},[e]),[o,c]=j();if(i.loading&&!i.data)return t`<${b}><${Me} /></${b}>`;if(i.error)return t`<${Ye} error=${i.error} onRetry=${i.reload} />`;let{warrant:u,request:$,seizures:l,investigation:r,canRevoke:v,canTransmit:d}=i.data,m=()=>{i.reload(),s&&s()},g=async()=>{let A=await O(`Révoquer le mandat ${u.number} ?`,"Les séquestres liés seront levés automatiquement.",{danger:!0,okLabel:"Révoquer",input:{label:"Motif (facultatif)"}});A!==null&&await o(()=>C("warrants.revoke",{id:u.id,reason:A}),"Mandat révoqué.")&&m()},y=async()=>{await O("Transmettre le mandat à l'entreprise ?",`Une copie du mandat sera déposée dans l'Espace entreprise de ${u.target_label}.`,{okLabel:"Transmettre"})&&await o(()=>C("warrants.transmit",{id:u.id}),"Mandat transmis à l'entreprise.")&&m()},w=()=>a&&(u.target_type==="business"?a("mcca.registry",{tab:"companies",job:u.target_id}):a("mcca.registry",{tab:"people",identifier:u.target_id}));return t`<div class="col">
    <${b} title=${t`Mandat <span class="mono">${u.number}</span>`} actions=${t`<${Mt} w=${u} />`}>
      <${te} items=${[["Cible",t`<b>${u.target_label}</b> <span class="faint">· ${Ue[u.target_type]}</span>`],["Droits",t`<${Ne} tx=${u.can_transactions} fr=${u.can_freeze} />`],["Délivré par",`${u.judge_name} — ${N(u.created_at)}`],["Durée",u.hours?St(u.hours):"—"],["Échéance",t`${N(u.expires_at)}${u.state==="active"?t` <span class="faint">(${He(u.remaining_ms)})</span>`:""}`],u.reference?["Référence",u.reference]:null,r?["Enquête",`${r.number} — ${r.title}`]:u.investigation_id?["Enquête",t`<code class="mono">${u.investigation_id}</code>`]:null,u.revoked?["Révocation",`${u.revoked_name||"—"} — ${N(u.revoked_at)}${u.revoke_reason?" · "+u.revoke_reason:""}`]:null,u.target_type==="business"?["Transmission",u.transmitted_at?`Transmis le ${N(u.transmitted_at)}`:"Non transmis"]:null]} />
      <div style="margin-top:10px;white-space:pre-wrap" class="muted">${u.reason}</div>
      <${Ca} w=${u} />
      <div class="row end wrap" style="margin-top:12px">
        ${ie(n.role,"mcca.view")&&n.device!=="tablet"?t`<${p} size="sm" icon="doc" onClick=${w}>Ouvrir la fiche</${p}>`:null}
        ${d?t`<${p} size="sm" icon="send" busy=${c} onClick=${y}>Transmettre à l'entreprise</${p}>`:null}
        ${v?t`<${p} size="sm" kind="danger" busy=${c} onClick=${g}>Révoquer</${p}>`:null}
      </div>
    </${b}>
    ${$?t`<${b} title="Demande d'origine"><${te} items=${[["N°",$.number],["Agent",`${$.agent_name} — ${N($.created_at)}`],$.decision?["Décision",$.decision]:null]} /></${b}>`:null}
    ${l.length?t`<${b} title="Séquestres liés"><div class="list">${l.map(A=>t`<div class="item" style="cursor:default"><div class="row between"><span>${N(A.created_at)} — ${A.agent_name}</span><${H} status=${A.status} map=${et} /></div></div>`)}</div></${b}>`:null}
  </div>`}function Wo({initial:e,session:n,onChange:a}){let[s,i]=h(e?"all":"pending"),[o,c]=h(!1),[u,$]=h(e||null),l=T("warrants.requests",{status:s,mine:o},[s,o]);return t`<${nt}
    left=${t`<${b} flush>
      <div class="col" style="padding:10px;gap:6px">
        <${R} value=${s} onChange=${r=>i(r.currentTarget.value)} options=${[{value:"pending",label:"En attente"},{value:"accepted",label:"Accordées"},{value:"refused",label:"Refusées"},{value:"all",label:"Toutes"}]} />
        ${ie(n.role,"mcca")?t`<${ee} label="Mes demandes uniquement" checked=${o} onChange=${c} />`:null}
      </div>
      <${_} state=${l}>${r=>r.length?t`<div class="list" style="max-height:520px;overflow:auto">${r.map(v=>t`<${Pe} key=${v.id} on=${v.id===u} onClick=${()=>$(v.id)}
        title=${v.target_label} sub=${`${v.number} · ${v.agent_name} · ${$e(v.created_at)}`} right=${t`<${H} status=${v.status} map=${ha} />`} />`)}</div>`:t`<${B} text="Aucune demande." />`}</${_}>
    </${b}>`}
    right=${u&&l.data&&l.data.find(r=>r.id===u)?t`<${Qo} key=${u} r=${l.data.find(r=>r.id===u)} session=${n} onChange=${()=>{l.reload(),a&&a()}} />`:t`<${b}><${B} text="Sélectionnez une demande." /></${b}>`} />`}function Qo({r:e,session:n,onChange:a}){let s=tt(),[i,o]=h(String(e.hours)),[c,u]=h(!!e.want_transactions),[$,l]=h(!!e.want_freeze),[r,v]=j(),d=ie(n.role,"judge"),m=async y=>{let w=y?await O("Accorder le mandat ?",`${e.target_label} — ${St(Number(i))}`,{okLabel:"Délivrer",input:{label:"Observations (facultatif)"}}):await O("Refuser la demande","",{danger:!0,okLabel:"Refuser",input:{label:"Motif du refus",required:!0}});w!==null&&await r(()=>C("warrants.decide",{id:e.id,accept:y,decision:w,hours:Number(i),transactions:c,freeze:$}),y?"Mandat délivré.":"Demande refusée.")&&a()},g=async()=>{await O("Retirer cette demande ?","",{danger:!0,okLabel:"Retirer"})&&await r(()=>C("warrants.cancelRequest",{id:e.id}),"Demande retirée.")&&a()};return t`<div class="col">
    <${b} title=${t`Demande <span class="mono">${e.number}</span>`} actions=${t`<${H} status=${e.status} map=${ha} />`}>
      <${te} items=${[["Cible",t`<b>${e.target_label}</b> <span class="faint">· ${Ue[e.target_type]}</span>`],["Droits demandés",t`<${Ne} tx=${e.want_transactions} fr=${e.want_freeze} />`],["Durée demandée",St(e.hours)],["Rédigée par",`${e.agent_name} — ${N(e.created_at)}`],e.reference?["Référence",e.reference]:null,e.investigation_id?["Enquête",t`<code class="mono">${e.investigation_id}</code>`]:null,e.judge_name?["Magistrat",`${e.judge_name} — ${N(e.decided_at)}`]:null,e.decision?["Décision",e.decision]:null]} />
      <h4 style="margin:12px 0 4px">Exposé des motifs</h4>
      <div style="white-space:pre-wrap">${e.reason}</div>
      <${Ca} w=${e} />
    </${b}>
    ${d&&e.status==="pending"?t`<${b} title="Décision du magistrat">
      <div class="grid c2">
        <${f} label="Droits accordés"><div class="col" style="gap:6px">
          ${e.want_transactions?t`<${ee} label="Consultation des mouvements bancaires" checked=${c} onChange=${u} />`:null}
          ${e.want_freeze?t`<${ee} label="Gel et mise sous séquestre des avoirs" checked=${$} onChange=${l} />`:null}
        </div></${f}>
        <${f} label="Durée"><${R} value=${i} onChange=${y=>o(y.currentTarget.value)} options=${(s.durations||[]).map(y=>({value:String(y),label:St(y)}))} /></${f}>
      </div>
      <div class="row end" style="margin-top:10px">
        <${p} kind="danger" busy=${v} onClick=${()=>m(!1)}>Refuser</${p}>
        <${p} kind="primary" icon="gavel" busy=${v} disabled=${!c&&!$} onClick=${()=>m(!0)}>Accorder</${p}>
      </div>
    </${b}>`:null}
    ${!d&&e.status==="pending"&&(e.agent_identifier===n.role.identifier||ie(n.role,"mcca.manage"))?t`<div class="row end"><${p} kind="danger" busy=${v} onClick=${g}>Retirer la demande</${p}></div>`:null}
  </div>`}var Yo={pending:["En file","warn"],running:["En cours","info"],done:["Exécutée","ok"],failed:["Échec","bad"]},Xo={bank:"Compte bancaire",esx_bank:"Compte bancaire",society:"Compte société",fd:"Compte bancaire (FD)"};function ei({params:e={}}){let[n,a]=h(e.id?"all":"active"),[s,i]=h(e.id||null),[o,c]=h(!1),u=T("seizures.list",{filter:n},[n]),$=(u.data||[]).filter(l=>l.active).reduce((l,r)=>l+Number(r.total||0),0);return t`<${z} title="Séquestres" sub="Gel des avoirs sur mandat DOJ. L'argent entrant est repris automatiquement tant que le mandat est actif ; levée automatique à son expiration."
    actions=${t`<${p} kind="primary" icon="lock" onClick=${()=>c(!0)}>Nouveau séquestre</${p}>`}>
    <div class="grid c3">
      <${L} label="Séquestres actifs" value=${(u.data||[]).filter(l=>l.active).length} />
      <${L} label="Fonds sous séquestre" value=${x($)} tone="warn" />
      <${L} label="Levées en cours" value=${(u.data||[]).filter(l=>l.status==="releasing").length} />
    </div>
    <${nt}
      left=${t`<${b} flush>
        <div style="padding:10px"><${R} value=${n} onChange=${l=>a(l.currentTarget.value)} options=${[{value:"active",label:"En cours"},{value:"released",label:"Levés"},{value:"all",label:"Tous"}]} /></div>
        <${_} state=${u}>${l=>l.length?t`<div class="list" style="max-height:480px;overflow:auto">${l.map(r=>t`<${Pe} key=${r.id} on=${r.id===s} onClick=${()=>i(r.id)}
          title=${r.target_label} sub=${`${Ue[r.target_type]} · ${x(r.total)} · ${$e(r.created_at)}`} right=${t`<${H} status=${r.status} map=${et} />`} />`)}</div>`:t`<${B} icon="lock" text="Aucun séquestre." />`}</${_}>
      </${b}>`}
      right=${s?t`<${Zo} key=${s} id=${s} onChange=${u.reload} />`:t`<${b}><${B} icon="lock" text="Sélectionnez un séquestre." /></${b}>`} />
    ${o?t`<${er} onClose=${()=>c(!1)} onDone=${l=>{u.reload(),i(l.id)}} />`:null}
  </${z}>`}function Zo({id:e,onChange:n}){let a=T("seizures.get",{id:e},[e]),[s,i]=j();if(a.loading&&!a.data)return t`<${b}><${Me} /></${b}>`;if(a.error)return t`<${Ye} error=${a.error} onRetry=${a.reload} />`;let{seizure:o,warrant:c,funds:u,actions:$}=a.data,l=async()=>{let r=await O("Lever le séquestre ?",`${x(o.total)} seront restitués à ${o.target_label}.`,{danger:!0,okLabel:"Lever le séquestre",input:{label:"Motif de la levée",required:!0}});r&&await s(()=>C("seizures.release",{id:o.id,reason:r}),"Levée demandée : restitution en cours.")&&(a.reload(),n())};return t`<div class="col">
    <${b} title=${o.target_label} actions=${t`<${H} status=${o.status} map=${et} /><${p} size="sm" kind="ghost" icon="refresh" onClick=${a.reload} />`}>
      <div class="grid c2">
        <${L} label="Total saisi" value=${x(o.total)} tone="warn" />
        <${L} label=${o.status==="released"?"Restitué":"Mandat"} value=${o.status==="released"?x(o.returned):c?t`<span style="font-size:14px">${c.number} · ${c.state==="active"?He(c.expires_at-Date.now()):"inactif"}</span>`:"—"} />
      </div>
      <div style="height:10px"></div>
      <${te} items=${[["Cible",`${o.target_label} (${Ue[o.target_type]})`],["Posé par",`${o.agent_name} — ${N(o.created_at)}`],c?["Mandat",t`<span class="row" style="gap:6px"><code class="mono">${c.number}</code><${Mt} w=${c} /><${Ne} tx=${c.can_transactions} fr=${c.can_freeze} /></span>`]:null,o.last_sweep_at?["Dernier balayage",N(o.last_sweep_at)]:null,o.release_reason?["Levée",`${o.released_by||"—"} — ${o.release_reason}${o.released_at?" · "+N(o.released_at):""}`]:null]} />
      ${o.active&&o.status!=="releasing"?t`<div class="row end" style="margin-top:10px"><${p} kind="danger" icon="unlock" busy=${i} onClick=${l}>Lever le séquestre</${p}></div>`:null}
    </${b}>
    <${b} title="Fonds saisis" flush><${P} rows=${u} empty="Aucun fonds saisi pour l'instant." columns=${[{key:"created_at",label:"Date",render:r=>N(r.created_at)},{key:"source",label:"Origine",render:r=>t`${Xo[r.source]||r.source}${r.label?t` <span class="faint">· ${r.label}</span>`:""}`},{key:"amount",label:"Montant",num:!0,render:r=>x(r.amount)}]} /></${b}>
    <${b} title="Opérations en jeu" flush><${P} rows=${$} empty="Aucune opération." columns=${[{key:"created_at",label:"Date",render:r=>N(r.created_at)},{key:"kind",label:"Opération",render:r=>r.kind==="seizure.collect"?"Prélèvement":"Restitution"},{key:"status",label:"État",render:r=>t`<${H} status=${r.status} map=${Yo} />${r.error?t` <span class="faint" style="font-size:11.5px">${r.error}</span>`:""}`}]} /></${b}>
  </div>`}function er({onClose:e,onDone:n}){let a=T("seizures.candidates",{},[]),[s,i]=h(null),[o,c]=j();return t`<${I} title="Nouveau séquestre" onClose=${e} footer=${t`<${p} onClick=${e}>Annuler</${p}><${p} kind="primary" icon="lock" busy=${c} disabled=${!s} onClick=${async()=>{if(!await O("Poser le séquestre ?",`Tous les avoirs de ${s.target_label} seront gelés et placés sous séquestre.`,{danger:!0,okLabel:"Geler les avoirs"}))return;let $=await o(()=>C("seizures.start",{warrantId:s.id}),"Séquestre posé : prélèvement en cours.");$&&(n($),e())}}>Poser le séquestre</${p}>`}>
    <div class="alert info">Seules les cibles visées par un mandat de gel actif, sans séquestre en cours, sont proposées.</div>
    <${_} state=${a}>${$=>$.length?t`<div class="list card flush">${$.map(l=>t`<${Pe} key=${l.id} on=${s&&s.id===l.id} onClick=${()=>i(l)}
      title=${l.target_label} sub=${`${l.number} · ${Ue[l.target_type]} · ${He(l.expires_at-Date.now())}`} />`)}</div>`:t`<${B} text="Aucun mandat de gel disponible." />`}</${_}>
  </${I}>`}function ti(){let[e,n]=h("send"),a=T("comms.directory",{},[]);return t`<${z} title="Annonces aux entreprises" sub="SMS lb-phone envoyés depuis le numéro du pôle finance.">
    <${Q} value=${e} onChange=${n} tabs=${[{id:"send",label:"Nouvelle annonce"},{id:"directory",label:"Annuaire des numéros"},{id:"history",label:"Historique"}]} />
    <${_} state=${a}>${s=>e==="send"?t`<${tr} d=${s} onSent=${()=>n("history")} />`:e==="directory"?t`<${nr} d=${s} onChange=${a.reload} />`:t`<${sr} />`}</${_}>
  </${z}>`}function tr({d:e,onSent:n}){let[a,s]=h(""),[i,o]=h("all"),[c,u]=h([]),[$,l]=h([]),[r,v]=j(),d=mt(()=>{let y=e.companies.filter(D=>i==="all"?!0:i==="sector"?c.includes(D.sector):$.includes(D.job)),w=new Set,A=0;for(let D of y){let q=[D.phone,D.boss_phone].filter(Boolean);q.length&&A++,q.forEach(M=>w.add(M))}return{companies:A,numbers:w.size,missing:y.length-A}},[e,i,c,$]),m=(y,w,A)=>w(y.includes(A)?y.filter(D=>D!==A):[...y,A]),g=async()=>{if(!await O("Envoyer l'annonce ?",`${d.companies} entreprise(s), ${d.numbers} numéro(s).`,{okLabel:"Envoyer"}))return;await r(()=>C("comms.send",{message:a,scope:i,sectors:c,jobs:$}),"Annonce mise en file d'envoi.")&&(s(""),n())};return t`<div class="grid c2">
    <${b} title="Message">
      <${f} label="Texte" hint=${`${a.length} / 800 caractères — une mention « message automatique » est ajoutée.`}>
        <${G} style="min-height:160px" value=${a} maxLength=${800} onInput=${y=>s(y.currentTarget.value)} placeholder="Ex. : Rappel — les déclarations de la semaine sont attendues avant dimanche 23 h." />
      </${f}>
      <div class="alert">Expéditeur : <b>${e.sender.label}</b> (${e.sender.from})</div>
    </${b}>
    <${b} title="Destinataires">
      <div class="col">
        <${R} value=${i} onChange=${y=>o(y.currentTarget.value)} options=${[{value:"all",label:"Toutes les entreprises"},{value:"sector",label:"Par secteur d'activité"},{value:"select",label:"Sélection manuelle"}]} />
        ${i==="sector"?t`<div class="row wrap" style="gap:10px">${e.sectors.map(y=>t`<${ee} label=${y.label} checked=${c.includes(y.id)} onChange=${()=>m(c,u,y.id)} />`)}</div>`:null}
        ${i==="select"?t`<div class="list card flush" style="max-height:220px;overflow:auto">${e.companies.map(y=>t`<div class="item"><${ee} label=${t`${y.label} <span class="faint">${y.phone||y.boss_phone?"":"· sans numéro"}</span>`} checked=${$.includes(y.job)} onChange=${()=>m($,l,y.job)} /></div>`)}</div>`:null}
        <div class="grid c2"><${L} label="Entreprises jointes" value=${d.companies} /><${L} label="Numéros" value=${d.numbers} /></div>
        ${d.missing?t`<div class="alert warn">${d.missing} entreprise(s) sans numéro enregistré ne recevront pas l'annonce.</div>`:null}
        <div class="row end"><${p} kind="primary" icon="megaphone" busy=${v} disabled=${a.trim().length<5||!d.numbers} onClick=${g}>Envoyer</${p}></div>
      </div>
    </${b}>
  </div>`}function nr({d:e,onChange:n}){let[a,s]=h(""),[i,o]=h(null),c=e.companies.filter(u=>!a||`${u.label} ${u.phone} ${u.boss_phone}`.toLowerCase().includes(a.toLowerCase()));return t`<${b} flush>
    <div style="padding:10px"><${ae} value=${a} onInput=${s} placeholder="Entreprise, numéro…" /></div>
    <${P} rowKey="job" rows=${c} onRow=${o} columns=${[{key:"label",label:"Entreprise",render:u=>t`<div>${u.label}</div><div class="faint" style="font-size:11.5px">${u.sectorLabel}</div>`},{key:"phone",label:"Entreprise",render:u=>u.phone||t`<span class="faint">—</span>`},{key:"boss_phone",label:"Patron",render:u=>u.boss_phone||t`<span class="faint">—</span>`},{key:"s",label:"",render:u=>!u.phone&&!u.boss_phone?t`<${k} tone="warn">À renseigner</${k}>`:t`<${k} tone="ok">OK</${k}>`}]} />
    ${i?t`<${ar} c=${i} onClose=${()=>o(null)} onDone=${n} />`:null}
  </${b}>`}function ar({c:e,onClose:n,onDone:a}){let[s,i]=h(e.phone||""),[o,c]=h(e.boss_phone||""),[u,$]=j(),l=async()=>{await u(()=>C("comms.setPhones",{job:e.job,phone:s,boss_phone:o}),"Numéros enregistrés.")&&(a(),n())};return t`<${I} title=${`Numéros — ${e.label}`} onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}><${p} kind="primary" busy=${$} onClick=${l}>Enregistrer</${p}>`}>
    <${f} label="Téléphone de l'entreprise"><${S} value=${s} onInput=${r=>i(r.currentTarget.value)} /></${f}>
    <${f} label="Téléphone du patron" hint="Reçoit l'annonce en plus du numéro de l'entreprise."><${S} value=${o} onInput=${r=>c(r.currentTarget.value)} /></${f}>
    ${e.suggestions.length?t`<${f} label="Numéros détectés (direction en poste)" hint="Vérifiez avant d'enregistrer : un numéro n'est jamais utilisé sans validation.">
      <div class="list card flush">${e.suggestions.map(r=>t`<div class="item row between" style="cursor:default"><span>${r.name} <span class="faint">· ${r.grade} · ${r.phone}</span></span>
        <span class="row" style="gap:4px"><${p} size="sm" onClick=${()=>i(r.phone)}>Entreprise</${p}><${p} size="sm" onClick=${()=>c(r.phone)}>Patron</${p}></span></div>`)}</div>
    </${f}>`:null}
  </${I}>`}function sr(){let e=T("comms.history",{},[]);return t`<${b} flush><${_} state=${e}>${n=>t`<${P} rows=${n} empty="Aucune annonce envoyée." columns=${[{key:"created_at",label:"Date",width:"125px",render:a=>N(a.created_at)},{key:"message",label:"Message",render:a=>t`<div style="white-space:pre-wrap;font-size:12.5px;max-width:420px">${a.message.split(`

`)[0]}</div><div class="faint" style="font-size:11.5px">${a.target} · ${a.sent_name}</div>`},{key:"numbers",label:"Numéros",num:!0,render:a=>a.sent!==null&&a.sent!==void 0?`${a.sent} / ${a.numbers}`:a.numbers},{key:"status",label:"État",render:a=>t`<${H} status=${a.status} map=${Ws} />`}]} />`}</${_}></${b}>`}K({id:"mcca.registry",title:"Registre & fiches",icon:"building",group:"mcca",need:"mcca.view",devices:["pc","web"],order:20,component:Qs,size:[1120,720]});K({id:"mcca.lookup",title:"Business Lookup",icon:"magnifier",group:"mcca",need:"mcca.view",devices:["tablet"],order:20,component:Ys});K({id:"justice.warrants",title:"Mandats DOJ",icon:"gavel",group:"justice",need:"staff",devices:["pc","tablet","web"],order:30,component:Zs,size:[1060,680]});K({id:"mcca.seizures",title:"Séquestres",icon:"lock",group:"mcca",need:"mcca.freeze",devices:["pc"],order:60,component:ei,size:[1060,700]});K({id:"mcca.comms",title:"Annonces entreprises",icon:"megaphone",group:"mcca",need:"mcca.comms",devices:["pc","web"],order:70,component:ti,size:[1e3,660]});K({id:"business.registry",title:"Ma fiche au registre",icon:"briefcase",group:"business",need:"boss",devices:["pc","tablet","web"],order:30,component:Xs,size:[900,640]});var Kt={draft:["Brouillon",""],submitted:["Déposé","info"],review:["En instruction","gold"],missing:["Pièces manquantes","warn"],accepted:["Accepté","ok"],refused:["Refusé","bad"],closed:["Clos",""]},at={submitted:["Déposée","info"],review:["En instruction","gold"],missing:["Pièces manquantes","warn"],awaiting_gov:["En attente de validation financière","warn"],approved:["Approuvée","ok"],refused:["Refusée","bad"],active:["Versements en cours","ok"],done:["Versée",""]},zt={open:["En attente du M.C.C.A","info"],pending:["Réponse reçue","gold"],closed:["Clos",""]},Jt={open:["Libre","info"],booked:["Réservé","gold"],cancelled:["Annulé","bad"],done:["Tenu","ok"]},Dt=[["Normale",""],["Haute","warn"],["Urgente","bad"]];function ni({status:e}){let n=[["submitted","Déposé"],["review","En instruction"],["decided","Décision"],["closed","Clos"]],a={draft:-1,submitted:0,review:1,missing:1,accepted:2,refused:2,closed:3}[e]??0;return t`<div class="row" style="gap:6px;flex-wrap:wrap">${n.map(([s,i],o)=>t`
    <span class="row" style="gap:6px">
      <span class=${re("badge",o<a?"ok":o===a?e==="missing"?"warn":e==="refused"?"bad":"gold":"")}>
        ${o===1&&e==="missing"?"Pièces manquantes":o===2&&(e==="accepted"||e==="refused")?e==="accepted"?"Accepté":"Refusé":i}</span>
      ${o<n.length-1?t`<span class="faint">›</span>`:null}
    </span>`)}</div>`}function Ge({events:e}){if(!e||!e.length)return t`<div class="faint">Aucun événement.</div>`;let n=a=>["accepted","approved","done","active","paid"].includes(a)?"ok":["refused","withdrawn"].includes(a)?"bad":["decided","awaiting_gov","missing"].includes(a)?"gold":"";return t`<div class="timeline">${e.map(a=>t`<div key=${a.id} class=${re("ev",n(a.kind))}>
    <div style="font-size:13px">${a.label}${a.public===!1?t` <${k}>interne</${k}>`:null}</div>
    <div class="faint" style="font-size:11.5px">${N(a.created_at)}${a.actor_name?` · ${a.actor_name}`:""}</div></div>`)}</div>`}function qe({links:e}){return!e||!e.length?t`<span class="faint">Aucun lien.</span>`:t`<div class="col" style="gap:4px">${e.map((n,a)=>t`<div key=${a} class="row" style="gap:6px"><${ne} name="link" size=${14} />
    <span class="muted" style="font-size:12.5px">${n.label||"Lien"} :</span> <${le} href=${n.url} /></div>`)}</div>`}function st({defs:e=[],value:n=[],onChange:a,max:s=6,hosts:i}){let o=l=>(n.find(r=>r.key===l)||{}).url||"",c=n.filter(l=>!l.key||!e.some(r=>r.key===l.key)),u=(l,r)=>a([...n.filter(v=>v.key!==l.key),...r?[{key:l.key,label:l.label,url:r}]:[]]),$=l=>a([...n.filter(r=>r.key&&e.some(v=>v.key===r.key)),...l]);return t`<div class="col" style="gap:8px">
    ${e.map(l=>t`<${f} key=${l.key} label=${`${l.label}${l.required?" *":""}`}>
      <${S} placeholder="https://docs.google.com/…" value=${o(l.key)} onInput=${r=>u(l,r.currentTarget.value.trim())} /></${f}>`)}
    ${c.map((l,r)=>t`<div key=${"f"+r} class="row">
      <${S} style="max-width:160px" placeholder="Intitulé" value=${l.label||""} onInput=${v=>$(c.map((d,m)=>m===r?{...d,label:v.currentTarget.value}:d))} />
      <${S} placeholder="https://…" value=${l.url||""} onInput=${v=>$(c.map((d,m)=>m===r?{...d,url:v.currentTarget.value.trim()}:d))} />
      <${p} kind="ghost" size="sm" icon="trash" onClick=${()=>$(c.filter((v,d)=>d!==r))} /></div>`)}
    ${c.length<s?t`<div><${p} size="sm" icon="plus" onClick=${()=>$([...c,{label:"",url:""}])}>Ajouter un lien</${p}></div>`:null}
    ${i&&i.length?t`<div class="faint" style="font-size:11.5px">Liens https uniquement. Hébergeurs acceptés : ${i.slice(0,6).join(", ")}${i.length>6?"…":""}</div>`:null}
  </div>`}var it=e=>(e||[]).filter(n=>n&&n.url&&n.url.trim());function Ta({type:e,values:n,onChange:a,jobs:s=[],sectors:i=[],disabled:o}){let c=(u,$)=>a({...n,[u]:$});return t`<div class="grid c2">${e.fields.map(u=>{let $=n[u.key]??"",l=`${u.label}${u.required?" *":""}`,r={disabled:o,value:$,onInput:d=>c(u.key,d.currentTarget.value)},v;switch(u.type){case"textarea":v=t`<${G} ...${r} />`;break;case"money":v=t`<${S} type="number" min="0" step="1" ...${r} placeholder="$" />`;break;case"number":v=t`<${S} type="number" min="0" step="1" ...${r} />`;break;case"date":v=t`<${S} type="date" ...${r} />`;break;case"choice":case"statut":v=t`<${R} placeholder="— Choisir —" options=${u.options} ...${r} onChange=${r.onInput} />`;break;case"job":v=t`<${R} placeholder="— Choisir un métier —" options=${s.map(d=>({value:d.name,label:d.label}))} ...${r} onChange=${r.onInput} />`;break;case"sector":v=t`<${R} placeholder="— Secteur —" options=${i.map(d=>({value:d.id,label:d.label}))} ...${r} onChange=${r.onInput} />`;break;case"check":return t`<div key=${u.key} style="grid-column:1/-1"><${ee} label=${u.label} checked=${!!n[u.key]} onChange=${d=>c(u.key,d)} /></div>`;default:v=t`<${S} ...${r} />`}return t`<div key=${u.key} style=${u.type==="textarea"?"grid-column:1/-1":""}><${f} label=${l} hint=${u.hint}>${v}</${f}></div>`})}</div>`}function In({type:e,fields:n,jobs:a=[],sectors:s=[]}){if(!e)return t`<pre class="mono">${JSON.stringify(n,null,2)}</pre>`;let i=(o,c)=>c==null||c===""?t`<span class="faint">—</span>`:o.type==="money"?x(c):o.type==="date"?U(c):o.type==="check"?c?"Oui":"Non":o.type==="job"?(a.find(u=>u.name===c)||{}).label||c:o.type==="sector"?(s.find(u=>u.id===c)||{}).label||c:o.type==="textarea"?t`<div style="white-space:pre-wrap">${c}</div>`:String(c);return t`<dl class="kv">${e.fields.map(o=>t`<dt>${o.label}</dt><dd>${i(o,n[o.key])}</dd>`)}</dl>`}function Be({messages:e,meSide:n="citizen",empty:a="Aucun message pour le moment."}){return!e||!e.length?t`<${B} icon="chat" text=${a} />`:t`<div class="col" style="gap:8px">${e.map(s=>{let i=s.side===n;return t`<div key=${s.id} style=${`display:flex;justify-content:${i?"flex-end":"flex-start"}`}>
      <div style=${`max-width:82%;padding:8px 11px;border-radius:10px;border:1px solid var(--line-strong);background:${i?"var(--gold-dim)":"var(--panel-2)"}`}>
        <div class="faint" style="font-size:11px;margin-bottom:3px">${s.author_name}${s.side==="agent"?" · Administration":""} · ${$e(s.created_at)}</div>
        <div style="white-space:pre-wrap;font-size:13px">${s.body}</div>
        ${s.links&&s.links.length?t`<div style="margin-top:6px"><${qe} links=${s.links} /></div>`:null}
      </div></div>`})}</div>`}function Fe({onSend:e,busy:n,templates:a,vars:s={},placeholder:i="Votre message…",allowLinks:o=!0,extra:c}){let[u,$]=h(""),[l,r]=h([]),[v,d]=h(!1),m=y=>{let w=(a||[]).find(A=>A.id===y);w&&$(w.text.replace(/\{nom\}/g,s.nom||"").replace(/\{numero\}/g,s.numero||""))},g=async y=>{let w=await e(u.trim(),it(l),y);w!==void 0&&w!==!1&&($(""),r([]),d(!1))};return t`<div class="col" style="gap:8px">
    ${a&&a.length?t`<${R} placeholder="Réponses types…" options=${a.map(y=>({value:y.id,label:y.label}))} value="" onChange=${y=>m(y.currentTarget.value)} />`:null}
    <${G} value=${u} placeholder=${i} onInput=${y=>$(y.currentTarget.value)} style="min-height:70px" />
    ${v?t`<${st} value=${l} onChange=${r} max=${4} />`:null}
    <div class="row between">
      ${o?t`<${p} size="sm" kind="ghost" icon="link" onClick=${()=>d(!v)}>${v?"Masquer les liens":"Joindre un lien"}</${p}>`:t`<span></span>`}
      <div class="row">${c?c(u,g):null}<${p} kind="primary" size="sm" icon="send" busy=${n} disabled=${!u.trim()} onClick=${()=>g()}>Envoyer</${p}></div>
    </div></div>`}function Wt({notes:e,onAdd:n,busy:a}){let[s,i]=h("");return t`<div class="col" style="gap:8px">
    <div class="alert warn" style="font-size:12px">Notes internes : jamais visibles du demandeur.</div>
    <div class="row"><${S} value=${s} placeholder="Ajouter une note interne…" onInput=${o=>i(o.currentTarget.value)} />
      <${p} size="sm" icon="plus" busy=${a} disabled=${!s.trim()} onClick=${async()=>{await n(s.trim())&&i("")}}>Ajouter</${p}></div>
    ${e&&e.length?e.map(o=>t`<div key=${o.id} class="card" style="padding:8px 11px">
      <div class="faint" style="font-size:11px">${o.author_name} · ${N(o.created_at)}</div>
      <div style="white-space:pre-wrap;font-size:13px">${o.body}</div></div>`):t`<div class="faint">Aucune note.</div>`}
  </div>`}function Rn({html:e}){return t`<div class="paper" dangerouslySetInnerHTML=${{__html:e||""}}></div>`}function En(e){if(!e||!e.base64)return;let n=atob(e.base64),a=new Uint8Array(n.length);for(let o=0;o<n.length;o++)a[o]=n.charCodeAt(o);let s=URL.createObjectURL(new Blob([a],{type:"application/pdf"})),i=document.createElement("a");i.href=s,i.download=e.filename||"document.pdf",i.click(),setTimeout(()=>URL.revokeObjectURL(s),5e3)}function Ke({items:e,selected:n,onSelect:a,render:s,empty:i="Aucun élément."}){return!e||!e.length?t`<${B} text=${i} />`:t`<div class="list">${e.map(o=>t`<div key=${o.id} class=${re("item",n===o.id&&"on")} onClick=${()=>a(o.id)}>${s(o)}</div>`)}</div>`}function De(e){let[n,a]=h(e||null);return V(()=>{e&&a(e)},[e]),[n,a]}var Sa=e=>e.overdue?"bad":e.due_at&&e.due_at-Date.now()<864e5?"warn":"";function ir(){let e=T("cases.types"),n=T("jobs.list");return{types:e,jobs:n.data||[]}}function or({types:e,onPick:n}){return t`<div class="grid c2">${e.map(a=>t`<button key=${a.id} class="card" style="text-align:left;cursor:pointer" onClick=${()=>n(a)}>
    <div class="row" style="gap:8px"><${ne} name=${a.icon||"folder"} /><b>${a.label}</b></div>
    <div class="muted" style="font-size:12.5px;margin-top:6px">${a.description}</div>
    <div class="faint" style="font-size:11.5px;margin-top:6px">${a.serviceLabel} · délai indicatif ${a.delay} j</div></button>`)}</div>`}function rr({refs:e,draft:n,type:a,onDone:s,onCancel:i}){let[o,c]=h(n?n.title:""),[u,$]=h(n?n.fields||{}:{}),[l,r]=h(n?n.links||[]:[]),[v,d]=h(n?n.id:null),[m,g]=h(n?n.updated_at:null),[y,w]=j(),A=be(!1),D=be(null),q=()=>({id:v,type:a.id,title:o,fields:u,links:it(l)});V(()=>{if(!A.current){A.current=!0;return}return clearTimeout(D.current),D.current=setTimeout(async()=>{try{let X=await C("cases.saveDraft",q());d(X.id),g(X.updated_at)}catch{}},1500),()=>clearTimeout(D.current)},[o,JSON.stringify(u),JSON.stringify(l)]);let M=async()=>{if(clearTimeout(D.current),!await O("Envoyer le dossier ?",`Il sera transmis au service ${a.serviceLabel}. Vous ne pourrez plus le modifier, sauf demande de pièces.`,{okLabel:"Envoyer"}))return;let X=await y(()=>C("cases.submit",q()),"Dossier envoyé.");X&&s(X.id)},F=async()=>{clearTimeout(D.current);let X=await y(()=>C("cases.saveDraft",q()),"Brouillon enregistré.");X&&(d(X.id),g(X.updated_at))},J=e.types.data;return t`<div class="col">
    <div class="row between"><div><div class="classif">Nouveau dossier</div><h2 style="margin:2px 0 0;font:600 18px var(--font-serif)">${a.label}</h2>
      <div class="muted" style="font-size:12.5px">${a.description}</div></div>
      <div class="faint" style="font-size:11.5px">${m?`Brouillon enregistré ${$e(m)}`:"Brouillon non enregistré"}</div></div>
    <${b} title="Informations">
      <div class="col">
        <${f} label="Intitulé (facultatif)" hint="Généré automatiquement si vide."><${S} value=${o} onInput=${X=>c(X.currentTarget.value)} /></${f}>
        <${Ta} type=${a} values=${u} onChange=${$} jobs=${e.jobs} sectors=${J.sectors} />
      </div>
    </${b}>
    <${b} title="Pièces (liens)">
      <${st} defs=${a.links} value=${l} onChange=${r} max=${J.maxLinks} hosts=${J.allowedHosts} />
    </${b}>
    ${a.checklist.length?t`<${b} title="Pièces vérifiées par le service"><ul style="margin:0;padding-left:18px">${a.checklist.map(X=>t`<li class="muted">${X}</li>`)}</ul></${b}>`:null}
    <div class="row end">
      <${p} onClick=${i}>Fermer</${p}>
      <${p} icon="download" busy=${w} onClick=${F}>Enregistrer le brouillon</${p}>
      <${p} kind="primary" icon="send" busy=${w} onClick=${M}>Envoyer le dossier</${p}>
    </div>
  </div>`}function lr({refs:e,data:n,onDone:a}){let s=n.case,[i,o]=h(s.fields||{}),[c,u]=h(s.links||[]),[$,l]=h(""),[r,v]=j(),d=async()=>{await r(()=>C("cases.complete",{id:s.id,fields:i,links:it(c),message:$}),"Compléments envoyés.")&&a()};return t`<${b} title="Compléter mon dossier">
    <div class="col">
      <div class="alert warn"><b>Pièces demandées :</b>${s.missing_items&&s.missing_items.length?t`<ul style="margin:6px 0 0;padding-left:18px">${s.missing_items.map(m=>t`<li>${m}</li>`)}</ul>`:" voir le message de l'agent."}</div>
      ${n.type?t`<${Ta} type=${n.type} values=${i} onChange=${o} jobs=${e.jobs} sectors=${e.types.data.sectors} />`:null}
      <${st} defs=${n.type?n.type.links:[]} value=${c} onChange=${u} max=${e.types.data.maxLinks} hosts=${e.types.data.allowedHosts} />
      <${f} label="Message à l'agent (facultatif)"><${S} value=${$} onInput=${m=>l(m.currentTarget.value)} /></${f}>
      <div class="row end"><${p} kind="primary" icon="send" busy=${v} onClick=${d}>Renvoyer le dossier complété</${p}></div>
    </div></${b}>`}function cr({id:e,refs:n,onChanged:a,open:s}){let i=T("cases.get",{id:e},[e]),[o,c]=h("follow"),[u,$]=j();return t`<${_} state=${i}>${l=>{let r=l.case,v=async()=>{await O("Retirer ce dossier ?","Le dossier sera clos sans décision.",{danger:!0,okLabel:"Retirer"})&&await u(()=>C("cases.withdraw",{id:e}),"Dossier retiré.")&&(i.reload(),a())};return t`<div class="col">
      <div class="row between wrap"><div>
        <div class="classif">${r.number}</div>
        <h2 style="margin:2px 0 4px;font:600 18px var(--font-serif)">${r.title}</h2>
        <div class="muted" style="font-size:12.5px">${r.type_label} · déposé le ${U(r.submitted_at)}${r.assignee_name?` · suivi par ${r.assignee_name}`:""}</div></div>
        <div class="row">${["submitted","review","missing"].includes(r.status)?t`<${p} size="sm" kind="danger" busy=${$} onClick=${v}>Retirer</${p}>`:null}
          ${r.decision?t`<${p} size="sm" kind="primary" icon="doc" onClick=${()=>s("citizen.decisions",{id:r.id})}>Voir la décision</${p}>`:null}</div></div>
      <${ni} status=${r.status} />
      ${r.status==="missing"?t`<${lr} refs=${n} data=${l} onDone=${()=>{i.reload(),a()}} />`:null}
      ${r.decision?t`<div class=${r.decision==="accepted"?"alert ok":"alert bad"}><b>${r.decision==="accepted"?"Demande acceptée":"Demande refusée"}</b> le ${U(r.decided_at)} — ${r.decision_reason}</div>`:null}
      <${Q} value=${o} onChange=${c} tabs=${[{id:"follow",label:"Suivi"},{id:"msg",label:"Messages",count:l.messages.length},{id:"file",label:"Mon dossier"}]} />
      ${o==="follow"?t`<${b}><${Ge} events=${l.events} /></${b}>`:null}
      ${o==="msg"?t`<${b}><div class="col">
        <${Be} messages=${l.messages} meSide="citizen" />
        ${r.status!=="closed"?t`<${Fe} busy=${$} onSend=${(d,m)=>u(()=>C("cases.message",{id:e,body:d,links:m}),"Message envoyé.").then(g=>(g&&i.reload(),g))} />`:t`<div class="faint">Dossier clos : messagerie fermée.</div>`}
      </div></${b}>`:null}
      ${o==="file"?t`<div class="col"><${b} title="Informations"><${In} type=${l.type} fields=${r.fields} jobs=${n.jobs} sectors=${n.types.data.sectors} /></${b}>
        <${b} title="Pièces fournies"><${qe} links=${r.links} /></${b}></div>`:null}
    </div>`}}</${_}>`}function ai({params:e={},open:n}){let a=ir(),s=T("cases.mine"),[i,o]=De(e.id),[c,u]=h(null),[$,l]=h("active");if(a.types.loading&&!a.types.data)return t`<${z} title="Mes dossiers"><${_} state=${a.types}>${()=>null}</${_}></${z}>`;if(a.types.error)return t`<${z} title="Mes dossiers"><${_} state=${a.types}>${()=>null}</${_}></${z}>`;let r=a.types.data.types,v=(s.data||[]).filter(y=>$==="active"?!["closed"].includes(y.status):!0),d=(s.data||[]).find(y=>y.id===i),m=()=>{o(null),u({type:null,draft:null})},g=c||(d&&d.status==="draft"?{type:r.find(y=>y.id===d.type),draft:d}:null);return t`<${z} title="Mes dossiers" sub="Déposez et suivez vos démarches auprès du gouvernement." actions=${t`<${p} kind="primary" icon="plus" onClick=${m}>Nouveau dossier</${p}>`}>
    <div class="split">
      <${b} flush>
        <div style="padding:10px 12px 0"><${Q} value=${$} onChange=${l} tabs=${[{id:"active",label:"En cours"},{id:"all",label:"Tous"}]} /></div>
        <${_} state=${s}>${()=>t`<${Ke} items=${v} selected=${i} onSelect=${y=>{u(null),o(y)}} empty="Aucun dossier. Déposez votre première démarche."
          render=${y=>t`<div class="row between"><b style="font-size:13px" class="ellipsis">${y.title}</b>${y.citizen_unread?t`<${k} tone="gold">Nouveau</${k}>`:null}</div>
            <div class="row between" style="margin-top:4px"><span class="faint mono" style="font-size:11.5px">${y.number||"Brouillon"}</span><${H} status=${y.status} map=${Kt} /></div>`} />`}</${_}>
      </${b}>
      <div style="min-width:0">
        ${g&&!g.type&&!g.draft?t`<${b} title="Quelle démarche ?"><${or} types=${r} onPick=${y=>u({type:y,draft:null})} /></${b}>`:null}
        ${g&&g.type?t`<${rr} key=${g.draft&&g.draft.id||g.type.id} refs=${a} type=${g.type} draft=${g.draft}
          onCancel=${()=>{u(null),o(null),s.reload()}} onDone=${y=>{u(null),o(y),s.reload()}} />`:null}
        ${g&&g.draft&&!g.type?t`<div class="alert warn">Ce type de dossier n'est plus proposé.
          <${p} size="sm" kind="danger" onClick=${()=>C("cases.withdraw",{id:g.draft.id}).then(()=>{o(null),s.reload()}).catch(y=>ve(y.message,"bad"))}>Supprimer le brouillon</${p}></div>`:null}
        ${!g&&i?t`<${cr} id=${i} refs=${a} open=${n} onChanged=${s.reload} />`:null}
        ${!g&&!i?t`<${b}><${B} icon="folder" text="Sélectionnez un dossier ou déposez une nouvelle démarche." /></${b}>`:null}
      </div>
    </div>
  </${z}>`}function si({params:e={}}){let n=T("cases.decisions"),a=se(),[s,i]=De(e.id),[o,c]=j();return t`<${z} title="Mes décisions" sub="Courriers de décision relatifs à vos dossiers.">
    <${_} state=${n}>${u=>{let $=u.find(l=>l.id===s)||null;return t`<div class="split">
        <${b} flush><${Ke} items=${u} selected=${s} onSelect=${i} empty="Aucune décision pour le moment."
          render=${l=>t`<div class="row between"><b style="font-size:13px" class="ellipsis">${l.title}</b><${k} tone=${l.decision==="accepted"?"ok":"bad"}>${l.decision==="accepted"?"Acceptée":"Refusée"}</${k}></div>
            <div class="faint" style="font-size:11.5px;margin-top:3px">${l.number} · ${U(l.decided_at)}</div>`} /></${b}>
        <div style="min-width:0">${$?t`<div class="col">
          <div class="row end">
            ${a.device==="web"?t`<${p} size="sm" icon="download" busy=${c} onClick=${()=>o(()=>C("cases.letterPdf",{id:$.id})).then(En)}>Télécharger en PDF</${p}>`:null}
            <${p} size="sm" icon="print" onClick=${()=>window.print()}>Imprimer</${p}></div>
          <${Rn} html=${$.decision_letter} /></div>`:t`<${b}><${B} icon="doc" text="Sélectionnez une décision." /></${b}>`}</div>
      </div>`}}</${_}>
  </${z}>`}function ii(){let[e,n]=h("pubs"),[a,s]=h(""),i=T(e==="pubs"?"info.publications":null,{kind:a},[a,e]),o=T(e==="dir"?"info.directory":null,{},[e]),[c,u]=h(null);return t`<${z} title="Infos publiques" sub="Décrets, règles en vigueur, annonces et annuaire des services.">
    <${Q} value=${e} onChange=${n} tabs=${[{id:"pubs",label:"Publications"},{id:"dir",label:"Annuaire des services"}]} />
    ${e==="pubs"?t`<${_} state=${i}>${$=>t`<div class="col">
      <div class="row wrap">${[{id:"",label:"Tout"},...$.kinds].map(l=>t`<${p} size="sm" kind=${a===l.id?"primary":""} onClick=${()=>s(l.id)}>${l.label}</${p}>`)}</div>
      ${$.rows.length?$.rows.map(l=>t`<${b} key=${l.id}>
        <div class="row between wrap" style="cursor:pointer" onClick=${()=>u(c===l.id?null:l.id)}>
          <div><div class="row" style="gap:6px"><${k} tone="gold">${l.kindLabel}</${k}><span class="faint mono" style="font-size:11.5px">${l.number}${l.version>1?` · version ${l.version}`:""}</span></div>
            <h3 style="margin:6px 0 2px;font:600 16px var(--font-serif)">${l.title}</h3>${l.summary?t`<div class="muted" style="font-size:13px">${l.summary}</div>`:null}</div>
          <span class="faint" style="font-size:12px">${U(l.published_at)}</span></div>
        ${c===l.id?t`<div class="paper" style="margin-top:12px" dangerouslySetInnerHTML=${{__html:l.body}}></div>`:null}
      </${b}>`):t`<${B} icon="megaphone" text="Aucune publication." />`}</div>`}</${_}>`:null}
    ${e==="dir"?t`<${_} state=${o}>${$=>t`<div class="grid c2">${$.map(l=>t`<${b} key=${l.id} title=${l.label}>
      <${te} items=${[l.phone&&["Téléphone",l.phone],l.location&&["Adresse",l.location],l.hours&&["Horaires",l.hours]]} />
      ${l.caseTypes.length?t`<div style="margin-top:10px"><div class="faint" style="font-size:11.5px;margin-bottom:4px">DÉMARCHES TRAITÉES</div>
        <div class="row wrap" style="gap:5px">${l.caseTypes.map(r=>t`<${k}>${r.label}</${k}>`)}</div></div>`:null}
    </${b}>`)}</div>`}</${_}>`:null}
  </${z}>`}var ur=[{id:"active",label:"À traiter"},{id:"missing",label:"Pièces manquantes"},{id:"accepted",label:"Acceptés"},{id:"refused",label:"Refusés"},{id:"closed",label:"Clos"},{id:"all",label:"Tous"}];function dr({data:e,jobs:n,onClose:a,onDone:s,prefix:i}){let o=e.case,c=e.type&&e.type.registry,[u,$]=h("accepted"),[l,r]=h(""),[v,d]=h(o.business_job||""),[m,g]=j(),y=u==="accepted"&&(c==="create"||c==="takeover"),w=async()=>{await m(()=>C(`${i}.decide`,{id:o.id,decision:u,reason:l,job:v||void 0}),"Décision enregistrée, courrier envoyé.")&&s()};return t`<${I} title=${`Décision — ${o.number}`} onClose=${a} footer=${t`<${p} onClick=${a}>Annuler</${p}>
    <${p} kind=${u==="accepted"?"primary":"danger"} busy=${g} disabled=${!l.trim()||y&&!v} onClick=${w}>${u==="accepted"?"Accepter":"Refuser"} et générer le courrier</${p}>`}>
    <div class="row"><${p} kind=${u==="accepted"?"primary":""} onClick=${()=>$("accepted")}>Accepter</${p}>
      <${p} kind=${u==="refused"?"danger":""} onClick=${()=>$("refused")}>Refuser</${p}></div>
    <${f} label="Motivation *" hint="Reprise dans le courrier de décision adressé au demandeur."><${G} value=${l} onInput=${A=>r(A.currentTarget.value)} /></${f}>
    ${c==="create"||c==="takeover"?t`<${f} label=${`Métier en jeu de l'entreprise${y?" *":""}`} hint="Le registre des entreprises est mis à jour automatiquement à l'acceptation.">
      <${R} placeholder="— Métier —" value=${v} options=${n.map(A=>({value:A.name,label:`${A.label} (${A.name})`}))} onChange=${A=>d(A.currentTarget.value)} /></${f}>`:null}
  </${I}>`}function $r({c:e,onClose:n,onDone:a,prefix:s}){let[i,o]=h(""),[c,u]=h(""),[$,l]=j(),r=i.split(`
`).map(v=>v.trim()).filter(Boolean);return t`<${I} title="Demander des pièces" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" busy=${l} disabled=${!r.length&&!c.trim()} onClick=${async()=>{await $(()=>C(`${s}.requestMissing`,{id:e.id,items:r,body:c}),"Demande envoyée au citoyen.")&&a()}}>Envoyer la demande</${p}>`}>
    <${f} label="Pièces à fournir (une par ligne)"><${G} value=${i} onInput=${v=>o(v.currentTarget.value)} placeholder="Justificatif de domicile\nStatuts signés" /></${f}>
    <${f} label="Message"><${G} value=${c} onInput=${v=>u(v.currentTarget.value)} /></${f}>
    <div class="faint" style="font-size:12px">Le délai d'instruction est suspendu jusqu'au complément.</div>
  </${I}>`}function pr({id:e,mode:n,onBack:a,jobs:s,sectors:i}){let o=n==="desk"?"desk":"instruction",c=n!=="desk",u=T(`${o}.get`,{id:e},[e]),$=T(c?"instruction.colleagues":null),l=se(),[r,v]=h("file"),[d,m]=h(null),[g,y]=j(),w=(A,D)=>g(A,D).then(q=>(q&&u.reload(),q));return t`<${_} state=${u}>${A=>{let D=A.case,q=["submitted","review","missing"].includes(D.status),M=A.type&&A.type.checklist||[],F=D.checklist||[];return t`<div class="col">
      <div class="row between wrap">
        <div class="row"><${p} kind="ghost" size="sm" icon="back" onClick=${a}>Retour</${p}>
          <div><div class="classif">${D.number} · ${A.serviceLabel}</div><h2 style="margin:2px 0 0;font:600 18px var(--font-serif)">${D.title}</h2>
          <div class="muted" style="font-size:12.5px">${D.type_label} · ${D.applicant_name} · déposé le ${N(D.submitted_at)}</div></div></div>
        <div class="row wrap"><${H} status=${D.status} map=${Kt} />
          ${c?t`<${k} tone=${Dt[D.priority][1]}>Priorité ${Dt[D.priority][0].toLowerCase()}</${k}>`:null}
          ${D.due_at&&q?t`<${k} tone=${Sa(D)}>${D.overdue?"En retard":"Échéance"} : ${U(D.due_at)}</${k}>`:null}</div>
      </div>
      <${b}><div class="row wrap between">
        <div class="row wrap">
          <span class="muted" style="font-size:12.5px">Instructeur : <b>${D.assignee_name||"non assigné"}</b></span>
          ${q&&D.assignee_identifier!==l.role.identifier?t`<${p} size="sm" icon="hand" busy=${y} onClick=${()=>w(()=>C(`${o}.take`,{id:e}),"Dossier pris en charge.")}>Prendre en charge</${p}>`:null}
          ${c&&q&&$.data?t`<${R} style="max-width:200px" placeholder="Assigner à…" value="" options=${$.data.map(J=>({value:J.identifier,label:`${J.name} — ${J.grade}`}))}
            onChange=${J=>J.currentTarget.value&&w(()=>C("instruction.assign",{id:e,identifier:J.currentTarget.value}),"Dossier assigné.")} />`:null}
          ${c?t`<${R} style="max-width:150px" value=${String(D.priority)} options=${Dt.map((J,X)=>({value:String(X),label:`Priorité ${J[0].toLowerCase()}`}))}
            onChange=${J=>w(()=>C("instruction.priority",{id:e,priority:Number(J.currentTarget.value)}))} />`:null}
        </div>
        <div class="row wrap">
          ${["submitted","review"].includes(D.status)?t`<${p} size="sm" icon="alert" onClick=${()=>m("missing")}>Demander des pièces</${p}>`:null}
          ${q?t`<${p} size="sm" kind="primary" icon="gavel" onClick=${()=>m("decide")}>Décider</${p}>`:null}
          ${["accepted","refused"].includes(D.status)?t`<${p} size="sm" busy=${y} onClick=${async()=>{await O("Clore ce dossier ?")&&w(()=>C(`${o}.close`,{id:e}),"Dossier clos.")}}>Clore</${p}>`:null}
        </div></div></${b}>
      <${Q} value=${r} onChange=${v} tabs=${[{id:"file",label:"Dossier"},{id:"msg",label:"Messages",count:A.messages.length},{id:"tl",label:"Chronologie"},{id:"notes",label:"Notes internes",count:A.notes.length},D.decision_letter&&{id:"letter",label:"Courrier"}].filter(Boolean)} />
      ${r==="file"?t`<div class="grid c2">
        <${b} title="Informations"><${In} type=${A.type} fields=${D.fields||{}} jobs=${s} sectors=${i} /></${b}>
        <div class="col"><${b} title="Pièces (liens)"><${qe} links=${D.links} /></${b}>
          ${D.missing_items&&D.missing_items.length?t`<${b} title="Dernières pièces demandées"><ul style="margin:0;padding-left:18px">${D.missing_items.map(J=>t`<li>${J}</li>`)}</ul></${b}>`:null}
          ${M.length?t`<${b} title="Vérification des pièces"><div class="col" style="gap:6px">${M.map((J,X)=>t`<${ee} label=${J} checked=${!!F[X]}
            onChange=${ye=>c?w(()=>C("instruction.checklist",{id:e,checked:M.map((ce,Z)=>Z===X?ye:!!F[Z])})):null} />`)}</div>
            ${c?null:t`<div class="faint" style="font-size:11.5px;margin-top:6px">Lecture seule sur cet appareil.</div>`}</${b}>`:null}</div>
      </div>`:null}
      ${r==="msg"?t`<${b}><div class="col"><${Be} messages=${A.messages} meSide="agent" />
        ${D.status!=="closed"?t`<${Fe} busy=${y} templates=${A.templates} vars=${{nom:D.applicant_name,numero:D.number}}
          onSend=${(J,X)=>w(()=>C(`${o}.message`,{id:e,body:J,links:X}),"Message envoyé au demandeur.")} />`:null}</div></${b}>`:null}
      ${r==="tl"?t`<${b}><${Ge} events=${A.events} /></${b}>`:null}
      ${r==="notes"?t`<${b}><${Wt} notes=${A.notes} busy=${y} onAdd=${J=>w(()=>C(`${o}.note`,{id:e,body:J}),"Note ajoutée.")} /></${b}>`:null}
      ${r==="letter"?t`<div class="col"><div class="row end">${l.device==="web"?t`<${p} size="sm" icon="download" onClick=${()=>g(()=>C("cases.letterPdf",{id:e})).then(En)}>PDF</${p}>`:null}
        <${p} size="sm" icon="print" onClick=${()=>window.print()}>Imprimer</${p}></div><${Rn} html=${D.decision_letter} /></div>`:null}
      ${d==="decide"?t`<${dr} data=${A} jobs=${s} prefix=${o} onClose=${()=>m(null)} onDone=${()=>{m(null),u.reload()}} />`:null}
      ${d==="missing"?t`<${$r} c=${D} prefix=${o} onClose=${()=>m(null)} onDone=${()=>{m(null),u.reload()}} />`:null}
    </div>`}}</${_}>`}function Ma({params:e={},mode:n="instruction"}){let a=n==="desk"?"desk":"instruction",[s,i]=h("active"),[o,c]=h(""),[u,$]=h(""),[l,r]=h(""),[v,d]=h(""),[m,g]=h(!1),[y,w]=De(e.id),A={status:s,assignee:o,type:u,service:l,q:v,overdue:m},D=T(`${a}.list`,A,[y]),q=T("cases.types"),M=T("jobs.list"),F=q.data&&q.data.types||[],J=n==="desk"?"Dossiers de mon service":"Instruction des dossiers";if(y)return t`<${z} title=${J}><${pr} id=${y} mode=${n} jobs=${M.data||[]} sectors=${q.data&&q.data.sectors||[]} onBack=${()=>{w(null),D.reload()}} /></${z}>`;let X=D.data&&D.data.counts||{},ye=D.data&&D.data.services||[];return t`<${z} title=${J} sub=${n==="desk"?"Dossiers citoyens adressés à votre service.":"File des dossiers citoyens du M.C.C.A."}
    actions=${t`<${ae} value=${v} onInput=${d} placeholder="N°, intitulé, demandeur…" />`}>
    <div class="grid c4">
      <${L} label="Nouveaux" value=${X.submitted||0} />
      <${L} label="En instruction" value=${X.review||0} />
      <${L} label="Pièces manquantes" value=${X.missing||0} tone=${X.missing?"warn":""} />
      <${L} label="En retard" value=${X.overdue||0} tone=${X.overdue?"bad":""} hint=${`${X.mine||0} assigné(s) à moi`} />
    </div>
    <${Q} value=${s} onChange=${i} tabs=${ur} />
    <div class="row wrap">
      <${R} style="max-width:170px" value=${o} onChange=${ce=>c(ce.currentTarget.value)} options=${[{value:"",label:"Tous les instructeurs"},{value:"me",label:"Assignés à moi"},{value:"none",label:"Non assignés"}]} />
      <${R} style="max-width:220px" value=${u} onChange=${ce=>$(ce.currentTarget.value)} options=${[{value:"",label:"Tous les types"},...F.map(ce=>({value:ce.id,label:ce.label}))]} />
      ${ye.length>1?t`<${R} style="max-width:200px" value=${l} onChange=${ce=>r(ce.currentTarget.value)} options=${[{value:"",label:"Tous les services"},...ye.map(ce=>({value:ce.id,label:ce.label}))]} />`:null}
      <${ee} label="En retard uniquement" checked=${m} onChange=${g} />
    </div>
    <${b} flush><${_} state=${D}>${ce=>t`<${P} rows=${ce.rows} onRow=${Z=>w(Z.id)} empty="Aucun dossier." maxHeight=${520} columns=${[{key:"number",label:"N°",width:"120px",render:Z=>t`<span class="mono" style="font-size:12px">${Z.number}</span>${Z.agent_unread?t` <${k} tone="gold">•</${k}>`:null}`},{key:"title",label:"Dossier",render:Z=>t`<div class="ellipsis" style="max-width:260px"><b>${Z.title}</b></div><div class="faint" style="font-size:11.5px">${Z.applicant_name}</div>`},{key:"status",label:"Statut",render:Z=>t`<${H} status=${Z.status} map=${Kt} />`},n!=="desk"&&{key:"priority",label:"Priorité",render:Z=>Z.priority?t`<${k} tone=${Dt[Z.priority][1]}>${Dt[Z.priority][0]}</${k}>`:t`<span class="faint">—</span>`},{key:"assignee_name",label:"Instructeur",render:Z=>Z.assignee_name||t`<span class="faint">—</span>`},{key:"due_at",label:"Échéance",render:Z=>["submitted","review"].includes(Z.status)?t`<span class=${Sa(Z)}>${U(Z.due_at)}${Z.overdue?" · retard":""}</span>`:t`<span class="faint">—</span>`}].filter(Boolean)} />`}</${_}></${b}>
  </${z}>`}var oi=e=>t`<${Ma} ...${e} mode="desk" />`;function mr({onClose:e,onDone:n}){let a=T("subsidies.settings"),[s,i]=h({amount:"",weeks:"1",reason:"",usage:""}),[o,c]=h([]),[u,$]=j(),l=m=>g=>i({...s,[m]:g.currentTarget.value}),r=a.data||{},v=(Number(s.amount)||0)*(Number(s.weeks)||1),d=async()=>{let m=await u(()=>C("subsidies.create",{...s,amount:Number(s.amount),weeks:Number(s.weeks),links:it(o)}),"Demande transmise au M.C.C.A.");m&&n(m.id)};return t`<${I} wide title="Nouvelle demande de subvention" onClose=${e} footer=${t`<${p} onClick=${e}>Annuler</${p}>
    <${p} kind="primary" icon="send" busy=${$} disabled=${!s.amount||!s.reason.trim()||!s.usage.trim()} onClick=${d}>Déposer la demande</${p}>`}>
    <div class="alert info" style="font-size:12.5px">Circuit : le M.C.C.A instruit votre demande (pièces, montant, avis), puis le Gouverneur valide la transaction. Les versements sont ensuite automatiques chaque semaine.</div>
    <div class="grid c2">
      <${f} label="Montant par versement *" hint=${r.maxAmount?`Entre ${x(r.minAmount)} et ${x(r.maxAmount)}`:""}><${S} type="number" min="0" value=${s.amount} onInput=${l("amount")} /></${f}>
      <${f} label="Nombre de versements hebdomadaires *" hint="1 = versement unique."><${S} type="number" min="1" max=${r.maxWeeks||12} value=${s.weeks} onInput=${l("weeks")} /></${f}>
    </div>
    <div class="faint">Total demandé : <b class="gold">${x(v)}</b></div>
    <${f} label="Motif *"><${G} value=${s.reason} onInput=${l("reason")} /></${f}>
    <${f} label="Usage prévu des fonds *"><${G} value=${s.usage} onInput=${l("usage")} /></${f}>
    <${f} label=${`Justificatifs${r.requireLinks?` (au moins ${r.requireLinks})`:""}`}><${st} value=${o} onChange=${c} max=${6} hosts=${r.allowedHosts} /></${f}>
  </${I}>`}function vr({id:e,onChanged:n}){let a=T("subsidies.get",{id:e},[e]),[s,i]=h("follow"),[o,c]=h([]),[u,$]=h(""),[l,r]=j(),v=(d,m)=>l(d,m).then(g=>(g&&(a.reload(),n()),g));return t`<${_} state=${a}>${d=>{let m=d.request,g=m.amount_proposed??m.amount_requested;return t`<div class="col">
      <div class="row between wrap"><div><div class="classif">${m.number}</div>
        <h2 style="margin:2px 0 0;font:600 18px var(--font-serif)">Subvention — ${m.job_label}</h2>
        <div class="muted" style="font-size:12.5px">Déposée le ${U(m.created_at)} par ${m.requester_name}${m.created_by_mcca?" (M.C.C.A)":""}</div></div>
        <div class="row"><${H} status=${m.status} map=${at} /><${ze} kind="subsidy_notice" refId=${m.id} />
          ${["submitted","review","missing"].includes(m.status)?t`<${p} size="sm" kind="danger" busy=${r} onClick=${async()=>{await O("Retirer la demande ?","",{danger:!0})&&v(()=>C("subsidies.withdraw",{id:e}),"Demande retirée.")}}>Retirer</${p}>`:null}</div></div>
      <div class="grid c3">
        <${L} label="Montant demandé" value=${x(m.amount_requested)} hint=${`× ${m.weeks_requested} versement(s)`} />
        <${L} label=${m.amount_proposed!=null?"Montant retenu":"Total demandé"} value=${x(g*m.weeks)} hint=${`${x(g)} × ${m.weeks}`} tone=${m.amount_proposed!=null?"gold":""} />
        <${L} label="Déjà versé" value=${x(m.paid_total)} hint=${`${m.paid_weeks}/${m.weeks} versement(s)`} tone=${m.paid_total?"ok":""} />
      </div>
      ${m.status==="missing"?t`<${b} title="Pièces complémentaires demandées"><div class="col">
        <div class="alert warn" style="white-space:pre-wrap">${m.missing_note}</div>
        <${st} value=${o} onChange=${c} max=${6} />
        <${f} label="Message (facultatif)"><${S} value=${u} onInput=${y=>$(y.currentTarget.value)} /></${f}>
        <div class="row end"><${p} kind="primary" busy=${r} onClick=${()=>v(()=>C("subsidies.complete",{id:e,links:it(o),message:u}),"Compléments envoyés.")}>Envoyer les compléments</${p}></div>
      </div></${b}>`:null}
      ${m.status==="refused"&&m.gov_reason?t`<div class="alert bad"><b>Refus :</b> ${m.gov_reason}</div>`:null}
      <${Q} value=${s} onChange=${i} tabs=${[{id:"follow",label:"Suivi"},{id:"msg",label:"Messages",count:d.messages.length},{id:"file",label:"Demande"}]} />
      ${s==="follow"?t`<${b}><${Ge} events=${d.events} /></${b}>`:null}
      ${s==="msg"?t`<${b}><div class="col"><${Be} messages=${d.messages} meSide="citizen" />
        ${["done","refused"].includes(m.status)?null:t`<${Fe} busy=${r} onSend=${(y,w)=>v(()=>C("subsidies.message",{id:e,body:y,links:w}),"Message envoyé.")} />`}</div></${b}>`:null}
      ${s==="file"?t`<${b}><${te} items=${[["Motif",t`<div style="white-space:pre-wrap">${m.reason}</div>`],["Usage prévu",t`<div style="white-space:pre-wrap">${m.usage_plan}</div>`],["Justificatifs",t`<${qe} links=${m.links} />`]]} /></${b}>`:null}
    </div>`}}</${_}>`}function ri({params:e={}}){let n=T("subsidies.mine"),[a,s]=De(e.id),[i,o]=h(!1);return t`<${z} title="Subventions" sub="Demandez une aide de l'État et suivez son versement." actions=${t`<${p} kind="primary" icon="plus" onClick=${()=>o(!0)}>Nouvelle demande</${p}>`}>
    <div class="split">
      <${b} flush><${_} state=${n}>${c=>t`<${Ke} items=${c} selected=${a} onSelect=${s} empty="Aucune demande de subvention."
        render=${u=>t`<div class="row between"><b style="font-size:13px">${x((u.amount_proposed??u.amount_requested)*u.weeks)}</b>${u.boss_unread?t`<${k} tone="gold">Nouveau</${k}>`:null}</div>
          <div class="row between" style="margin-top:4px"><span class="faint mono" style="font-size:11.5px">${u.number}</span><${H} status=${u.status} map=${at} /></div>`} />`}</${_}></${b}>
      <div style="min-width:0">${a?t`<${vr} id=${a} onChanged=${n.reload} />`:t`<${b}><${B} icon="coins" text="Sélectionnez une demande ou déposez-en une nouvelle." /></${b}>`}</div>
    </div>
    ${i?t`<${mr} onClose=${()=>o(!1)} onDone=${c=>{o(!1),s(c),n.reload()}} />`:null}
  </${z}>`}function br({onClose:e,onDone:n}){let a=T("tickets.subjects"),[s,i]=h({subject:"",title:"",body:""}),[o,c]=h([]),[u,$]=j(),l=r=>v=>i({...s,[r]:v.currentTarget.value});return t`<${I} title="Écrire au M.C.C.A" onClose=${e} footer=${t`<${p} onClick=${e}>Annuler</${p}>
    <${p} kind="primary" icon="send" busy=${$} disabled=${!s.subject||!s.title.trim()||!s.body.trim()} onClick=${async()=>{let r=await u(()=>C("tickets.open",{...s,links:it(o)}),"Message envoyé.");r&&n(r.id)}}>Envoyer</${p}>`}>
    <${f} label="Sujet *"><${R} placeholder="— Sujet —" value=${s.subject} options=${(a.data||[]).map(r=>({value:r.id,label:r.label}))} onChange=${l("subject")} /></${f}>
    <${f} label="Objet *"><${S} value=${s.title} onInput=${l("title")} /></${f}>
    <${f} label="Message *"><${G} value=${s.body} onInput=${l("body")} /></${f}>
    <${f} label="Pièces (liens)"><${st} value=${o} onChange=${c} max=${4} /></${f}>
  </${I}>`}function fr({id:e,onChanged:n}){let a=T("tickets.get",{id:e},[e]),[s,i]=j(),o=(c,u)=>s(c,u).then($=>($&&(a.reload(),n()),$));return t`<${_} state=${a}>${c=>t`<div class="col">
    <div class="row between wrap"><div><div class="classif">${c.ticket.number} · ${c.ticket.subjectLabel}</div><h2 style="margin:2px 0 0;font:600 17px var(--font-serif)">${c.ticket.title}</h2></div>
      <div class="row"><${H} status=${c.ticket.status} map=${zt} />
        ${c.ticket.status!=="closed"?t`<${p} size="sm" busy=${i} onClick=${()=>o(()=>C("tickets.close",{id:e}),"Conversation close.")}>Clore</${p}>`:null}</div></div>
    <${b}><div class="col"><${Be} messages=${c.messages} meSide="citizen" />
      ${c.ticket.status!=="closed"?t`<${Fe} busy=${i} onSend=${(u,$)=>o(()=>C("tickets.reply",{id:e,body:u,links:$}),"Message envoyé.")} />`:t`<div class="faint">Conversation close.</div>`}</div></${b}>
  </div>`}</${_}>`}function gr(){let e=T("appointments.available"),n=T("appointments.mine"),a=T("tickets.mine"),[s,i]=h(null),[o,c]=h(""),[u,$]=h(""),[l,r]=j(),v=()=>{e.reload(),n.reload()};return t`<div class="col">
    <${b} title="Mes rendez-vous"><${_} state=${n}>${d=>t`<${P} rows=${d} empty="Aucun rendez-vous." columns=${[{key:"starts_at",label:"Date",render:m=>N(m.starts_at)},{key:"agent_name",label:"Agent"},{key:"location",label:"Lieu"},{key:"subject",label:"Objet"},{key:"status",label:"Statut",render:m=>t`<${H} status=${m.status} map=${Jt} />${m.cancel_reason?t`<div class="faint" style="font-size:11px">${m.cancel_reason}</div>`:null}`},{key:"x",label:"",render:m=>m.status==="booked"&&m.starts_at>Date.now()?t`<${p} size="sm" kind="danger" busy=${r} onClick=${async()=>{await O("Annuler ce rendez-vous ?","",{danger:!0})&&await l(()=>C("appointments.cancel",{id:m.id}),"Rendez-vous annulé.")&&v()}}>Annuler</${p}>`:null}]} />`}</${_}></${b}>
    <${b} title="Créneaux disponibles"><${_} state=${e}>${d=>t`<${P} rows=${d} empty="Aucun créneau publié pour le moment." maxHeight=${300} columns=${[{key:"starts_at",label:"Date",render:m=>N(m.starts_at)},{key:"d",label:"Durée",render:m=>`${Math.round((m.ends_at-m.starts_at)/6e4)} min`},{key:"agent_name",label:"Agent"},{key:"location",label:"Lieu"},{key:"x",label:"",render:m=>t`<${p} size="sm" kind="primary" onClick=${()=>{i(m),c(""),$("")}}>Réserver</${p}>`}]} />`}</${_}></${b}>
    ${s?t`<${I} title=${`Réserver — ${N(s.starts_at)}`} onClose=${()=>i(null)} footer=${t`<${p} onClick=${()=>i(null)}>Annuler</${p}>
      <${p} kind="primary" busy=${r} disabled=${!o.trim()} onClick=${async()=>{await l(()=>C("appointments.book",{slotId:s.id,subject:o,ticketId:u||void 0}),"Rendez-vous réservé.")&&(i(null),v())}}>Confirmer</${p}>`}>
      <${f} label="Objet du rendez-vous *"><${S} value=${o} onInput=${d=>c(d.currentTarget.value)} /></${f}>
      <${f} label="Rattacher à une conversation (facultatif)"><${R} placeholder="— Aucune —" value=${u} onChange=${d=>$(d.currentTarget.value)}
        options=${(a.data||[]).filter(d=>d.status!=="closed").map(d=>({value:d.id,label:`${d.number} — ${d.title}`}))} /></${f}>
    </${I}>`:null}
  </div>`}function li({params:e={}}){let[n,a]=h(e.tab==="rdv"?"rdv":"msg"),s=T("tickets.mine"),[i,o]=De(e.ticket),[c,u]=h(!1);return t`<${z} title="Contacter le M.C.C.A" sub="Questions, contestations, signalements et rendez-vous (facultatif)."
    actions=${n==="msg"?t`<${p} kind="primary" icon="plus" onClick=${()=>u(!0)}>Nouveau message</${p}>`:null}>
    <${Q} value=${n} onChange=${a} tabs=${[{id:"msg",label:"Messages"},{id:"rdv",label:"Rendez-vous"}]} />
    ${n==="msg"?t`<div class="split">
      <${b} flush><${_} state=${s}>${$=>t`<${Ke} items=${$} selected=${i} onSelect=${o} empty="Aucune conversation."
        render=${l=>t`<div class="row between"><b class="ellipsis" style="font-size:13px">${l.title}</b>${l.boss_unread?t`<${k} tone="gold">Réponse</${k}>`:null}</div>
          <div class="row between" style="margin-top:4px"><span class="faint" style="font-size:11.5px">${l.subjectLabel}</span><${H} status=${l.status} map=${zt} /></div>`} />`}</${_}></${b}>
      <div style="min-width:0">${i?t`<${fr} id=${i} onChanged=${s.reload} />`:t`<${b}><${B} icon="chat" text="Sélectionnez une conversation." /><div class="faint" style="text-align:center;font-size:12px">Hotline en jeu : 999-9999</div></${b}>`}</div>
    </div>`:t`<${gr} />`}
    ${c?t`<${br} onClose=${()=>u(!1)} onDone=${$=>{u(!1),o($),s.reload()}} />`:null}
  </${z}>`}function yr({r:e,onClose:n,onDone:a}){let[s,i]=h(String(e.amount_proposed??e.amount_requested)),[o,c]=h(String(e.weeks)),[u,$]=h(e.opinion||""),[l,r]=j();return t`<${I} title=${`Avis favorable — ${e.number}`} onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" busy=${r} disabled=${!u.trim()} onClick=${async()=>{await l(()=>C("subsidies.propose",{id:e.id,amount:Number(s),weeks:Number(o),opinion:u}),"Transmise au Gouverneur.")&&a()}}>Transmettre au Gouverneur</${p}>`}>
    <div class="grid c2">
      <${f} label="Montant par versement" hint=${`Demandé : ${x(e.amount_requested)}`}><${S} type="number" min="0" value=${s} onInput=${v=>i(v.currentTarget.value)} /></${f}>
      <${f} label="Versements hebdomadaires" hint=${`Demandés : ${e.weeks_requested}`}><${S} type="number" min="1" value=${o} onInput=${v=>c(v.currentTarget.value)} /></${f}>
    </div>
    <div class="faint">Total : <b class="gold">${x((Number(s)||0)*(Number(o)||0))}</b></div>
    <${f} label="Avis motivé du M.C.C.A *" hint="Visible du Gouverneur, pas de l'entreprise."><${G} value=${u} onInput=${v=>$(v.currentTarget.value)} /></${f}>
  </${I}>`}function hr({onClose:e,onDone:n}){let a=T("jobs.list"),[s,i]=h({job:"",amount:"",weeks:"1",reason:"",usage:""}),[o,c]=j(),u=$=>l=>i({...s,[$]:l.currentTarget.value});return t`<${I} title="Demande au nom d'une entreprise" onClose=${e} footer=${t`<${p} onClick=${e}>Annuler</${p}>
    <${p} kind="primary" busy=${c} disabled=${!s.job||!s.amount||!s.reason.trim()||!s.usage.trim()} onClick=${async()=>{let $=await o(()=>C("subsidies.createFor",{...s,amount:Number(s.amount),weeks:Number(s.weeks)}),"Demande créée.");$&&n($.id)}}>Créer</${p}>`}>
    <${f} label="Entreprise *"><${R} placeholder="— Entreprise —" value=${s.job} options=${(a.data||[]).map($=>({value:$.name,label:$.label}))} onChange=${u("job")} /></${f}>
    <div class="grid c2"><${f} label="Montant par versement *"><${S} type="number" value=${s.amount} onInput=${u("amount")} /></${f}>
      <${f} label="Versements *"><${S} type="number" min="1" value=${s.weeks} onInput=${u("weeks")} /></${f}></div>
    <${f} label="Motif *"><${G} value=${s.reason} onInput=${u("reason")} /></${f}>
    <${f} label="Usage prévu *"><${G} value=${s.usage} onInput=${u("usage")} /></${f}>
  </${I}>`}function kr({id:e,onBack:n}){let a=T("subsidies.detail",{id:e},[e]),s=T("subsidies.colleagues"),[i,o]=h("file"),[c,u]=h(null),[$,l]=j(),r=(v,d)=>$(v,d).then(m=>(m&&a.reload(),m));return t`<${_} state=${a}>${v=>{let d=v.request,m=["submitted","review","missing"].includes(d.status);return t`<div class="col">
      <div class="row between wrap">
        <div class="row"><${p} kind="ghost" size="sm" icon="back" onClick=${n}>Retour</${p}>
          <div><div class="classif">${d.number}</div><h2 style="margin:2px 0 0;font:600 18px var(--font-serif)">${d.job_label}</h2>
            <div class="muted" style="font-size:12.5px">Déposée le ${N(d.created_at)} par ${d.requester_name}${d.created_by_mcca?" (M.C.C.A)":""}</div></div></div>
        <div class="row"><${H} status=${d.status} map=${at} /><${ze} kind="subsidy_notice" refId=${d.id} /></div>
      </div>
      <div class="grid c3">
        <${L} label="Demandé" value=${x(d.amount_requested*d.weeks_requested)} hint=${`${x(d.amount_requested)} × ${d.weeks_requested}`} />
        <${L} label="Proposé" value=${d.amount_proposed!=null?x(d.amount_proposed*d.weeks):"—"} hint=${d.amount_proposed!=null?`${x(d.amount_proposed)} × ${d.weeks}`:""} tone="gold" />
        <${L} label="Versé" value=${x(d.paid_total)} hint=${`${d.paid_weeks}/${d.weeks}`} />
      </div>
      <${b}><div class="row wrap between">
        <div class="row wrap"><span class="muted" style="font-size:12.5px">Instructeur : <b>${d.assignee_name||"non assigné"}</b></span>
          ${m&&s.data?t`<${R} style="max-width:210px" placeholder="Assigner à…" value="" options=${s.data.map(g=>({value:g.identifier,label:g.name}))}
            onChange=${g=>g.currentTarget.value&&r(()=>C("subsidies.assign",{id:e,identifier:g.currentTarget.value}),"Demande assignée.")} />`:null}
          ${m?t`<${p} size="sm" icon="hand" onClick=${()=>r(()=>C("subsidies.assign",{id:e}),"Prise en charge.")}>Prendre</${p}>`:null}</div>
        <div class="row wrap">
          ${["submitted","review"].includes(d.status)?t`<${p} size="sm" icon="alert" busy=${l} onClick=${async()=>{let g=await O("Demander des pièces","",{okLabel:"Envoyer",input:{label:"Pièces demandées",required:!0}});g&&r(()=>C("subsidies.requestMissing",{id:e,body:g}),"Demande envoyée.")}}>Pièces</${p}>`:null}
          ${["submitted","review"].includes(d.status)?t`<${p} size="sm" kind="primary" icon="check" onClick=${()=>u("propose")}>Avis favorable</${p}>`:null}
          ${m?t`<${p} size="sm" kind="danger" busy=${l} onClick=${async()=>{let g=await O("Refuser la demande","La demande sera refusée sans passer par le Gouverneur.",{danger:!0,okLabel:"Refuser",input:{label:"Motif",required:!0}});g&&r(()=>C("subsidies.reject",{id:e,reason:g}),"Demande refusée.")}}>Refuser</${p}>`:null}
          ${d.status==="awaiting_gov"?t`<${p} size="sm" busy=${l} onClick=${()=>r(()=>C("subsidies.recall",{id:e}),"Demande rappelée en instruction.")}>Rappeler en instruction</${p}>`:null}
        </div></div></${b}>
      ${d.opinion?t`<div class="alert info"><b>Avis du M.C.C.A</b>${d.proposed_by_name?` (${d.proposed_by_name})`:""} : ${d.opinion}</div>`:null}
      ${d.gov_name?t`<div class=${d.status==="refused"?"alert bad":"alert ok"}>Gouverneur : ${d.gov_name} — ${N(d.decided_at)}${d.gov_reason?` — ${d.gov_reason}`:""}</div>`:null}
      <${Q} value=${i} onChange=${o} tabs=${[{id:"file",label:"Demande"},{id:"msg",label:"Messages",count:v.messages.length},{id:"tl",label:"Chronologie"},{id:"notes",label:"Notes internes",count:v.notes.length},{id:"hist",label:"Historique entreprise"}]} />
      ${i==="file"?t`<${b}><${te} items=${[["Motif",t`<div style="white-space:pre-wrap">${d.reason}</div>`],["Usage prévu",t`<div style="white-space:pre-wrap">${d.usage_plan}</div>`],["Justificatifs",t`<${qe} links=${d.links} />`]]} /></${b}>`:null}
      ${i==="msg"?t`<${b}><div class="col"><${Be} messages=${v.messages} meSide="agent" />
        <${Fe} busy=${l} onSend=${(g,y)=>r(()=>C("subsidies.reply",{id:e,body:g,links:y}),"Message envoyé.")} /></div></${b}>`:null}
      ${i==="tl"?t`<${b}><${Ge} events=${v.events} /></${b}>`:null}
      ${i==="notes"?t`<${b}><${Wt} notes=${v.notes} busy=${l} onAdd=${g=>r(()=>C("subsidies.note",{id:e,body:g}),"Note ajoutée.")} /></${b}>`:null}
      ${i==="hist"?t`<${b}><${P} rows=${v.history} empty="Aucune autre demande." columns=${[{key:"number",label:"N°"},{key:"created_at",label:"Date",render:g=>U(g.created_at)},{key:"amount",label:"Montant",num:!0,render:g=>`${x(g.amount)} × ${g.weeks}`},{key:"status",label:"Statut",render:g=>t`<${H} status=${g.status} map=${at} />`}]} /></${b}>`:null}
      ${c==="propose"?t`<${yr} r=${d} onClose=${()=>u(null)} onDone=${()=>{u(null),a.reload()}} />`:null}
    </div>`}}</${_}>`}function ci({params:e={}}){let[n,a]=h("open"),[s,i]=h(""),[o,c]=h(""),[u,$]=De(e.id),[l,r]=h(!1),v=T("subsidies.queue",{status:n,assignee:s,q:o},[u]);if(u)return t`<${z} title="Subventions"><${kr} id=${u} onBack=${()=>{$(null),v.reload()}} /></${z}>`;let d=v.data&&v.data.counts||{};return t`<${z} title="Subventions" sub="Instruction des demandes ; le Gouverneur valide ensuite la transaction."
    actions=${t`<${ae} value=${o} onInput=${c} /><${p} icon="plus" onClick=${()=>r(!0)}>Au nom d'une entreprise</${p}>`}>
    <div class="grid c4">
      <${L} label="À instruire" value=${(d.submitted||0)+(d.review||0)} />
      <${L} label="Pièces manquantes" value=${d.missing||0} tone=${d.missing?"warn":""} />
      <${L} label="Chez le Gouverneur" value=${d.awaiting_gov||0} tone="gold" />
      <${L} label="Versements en cours" value=${(d.active||0)+(d.approved||0)} tone="ok" />
    </div>
    <${Q} value=${n} onChange=${a} tabs=${[{id:"open",label:"En instruction"},{id:"awaiting_gov",label:"En attente du Gouverneur"},{id:"active",label:"Actives"},{id:"done",label:"Versées"},{id:"refused",label:"Refusées"},{id:"all",label:"Toutes"}]} />
    <div class="row"><${R} style="max-width:200px" value=${s} onChange=${m=>i(m.currentTarget.value)} options=${[{value:"",label:"Tous les instructeurs"},{value:"me",label:"Assignées à moi"},{value:"none",label:"Non assignées"}]} /></div>
    <${b} flush><${_} state=${v}>${m=>t`<${P} rows=${m.rows} onRow=${g=>$(g.id)} maxHeight=${480} empty="Aucune demande." columns=${[{key:"number",label:"N°",render:g=>t`<span class="mono" style="font-size:12px">${g.number}</span>${g.agent_unread?t` <${k} tone="gold">•</${k}>`:null}`},{key:"job_label",label:"Entreprise"},{key:"amount",label:"Montant",num:!0,render:g=>`${x(g.amount_proposed??g.amount_requested)} × ${g.weeks}`},{key:"status",label:"Statut",render:g=>t`<${H} status=${g.status} map=${at} />`},{key:"assignee_name",label:"Instructeur",render:g=>g.assignee_name||t`<span class="faint">—</span>`},{key:"created_at",label:"Dépôt",render:g=>U(g.created_at)}]} />`}</${_}></${b}>
    ${l?t`<${hr} onClose=${()=>r(!1)} onDone=${m=>{r(!1),$(m)}} />`:null}
  </${z}>`}function xr({id:e,onChanged:n}){let a=T("inbox.get",{id:e},[e]),s=T("inbox.colleagues"),[i,o]=h("msg"),[c,u]=j(),$=(l,r)=>c(l,r).then(v=>(v&&(a.reload(),n()),v));return t`<${_} state=${a}>${l=>{let r=l.ticket;return t`<div class="col">
      <div class="row between wrap"><div><div class="classif">${r.number} · ${r.subjectLabel}</div><h2 style="margin:2px 0 0;font:600 17px var(--font-serif)">${r.title}</h2>
        <div class="muted" style="font-size:12.5px">${r.job_label} · ${r.opened_by_name}</div></div>
        <div class="row wrap"><${H} status=${r.status} map=${zt} />
          ${s.data?t`<${R} style="max-width:180px" placeholder=${r.assignee_name?`Suivi : ${r.assignee_name}`:"Attribuer…"} value="" options=${s.data.map(v=>({value:v.identifier,label:v.name}))}
            onChange=${v=>v.currentTarget.value&&$(()=>C("inbox.assign",{id:e,identifier:v.currentTarget.value}),"Conversation attribuée.")} />`:null}
          <${p} size="sm" busy=${u} onClick=${()=>$(()=>C("inbox.setStatus",{id:e,status:r.status==="closed"?"open":"closed"}),r.status==="closed"?"Conversation rouverte.":"Conversation close.")}>${r.status==="closed"?"Rouvrir":"Clore"}</${p}></div></div>
      <${Q} value=${i} onChange=${o} tabs=${[{id:"msg",label:"Messages",count:l.messages.length},{id:"notes",label:"Notes internes",count:l.notes.length},{id:"tl",label:"Chronologie"}]} />
      ${i==="msg"?t`<${b}><div class="col"><${Be} messages=${l.messages} meSide="agent" />
        ${l.appointments.length?t`<div class="alert info">Rendez-vous : ${l.appointments.map(v=>`${N(v.starts_at)} (${(Jt[v.status]||[v.status])[0]})`).join(" · ")}</div>`:null}
        <${Fe} busy=${u} templates=${l.templates} vars=${{nom:r.opened_by_name,numero:r.number}}
          onSend=${(v,d,m)=>$(()=>C("inbox.reply",{id:e,body:v,links:d,close:!!(m&&m.close)}),"Réponse envoyée.")}
          extra=${(v,d)=>t`<${p} size="sm" disabled=${!v.trim()} onClick=${()=>d({close:!0})}>Répondre et clore</${p}>`} /></div></${b}>`:null}
      ${i==="notes"?t`<${b}><${Wt} notes=${l.notes} busy=${u} onAdd=${v=>$(()=>C("inbox.note",{id:e,body:v}),"Note ajoutée.")} /></${b}>`:null}
      ${i==="tl"?t`<${b}><${Ge} events=${l.events} /></${b}>`:null}
    </div>`}}</${_}>`}function wr(){let[e,n]=h("mine"),a=T("appointments.agenda",{scope:e},[e]),[s,i]=h({date:"",time:"14:00",duration:"30",count:"4",location:""}),[o,c]=j(),u=r=>v=>i({...s,[r]:v.currentTarget.value}),$=async()=>{let r=new Date(`${s.date}T${s.time}:00`).getTime();Number.isFinite(r)&&await o(()=>C("appointments.createSlots",{start:r,duration:Number(s.duration),count:Number(s.count),location:s.location}),"Créneaux publiés.")&&a.reload()},l=async r=>{let v=await O("Annuler ce créneau ?",r.status==="booked"?`L'entreprise ${r.job_label} sera prévenue.`:"",{danger:!0,okLabel:"Annuler le créneau",input:{label:"Motif (facultatif)"}});v!==null&&v!==!1&&await o(()=>C("appointments.cancelSlot",{id:r.id,reason:v}),"Créneau annulé.")&&a.reload()};return t`<div class="col">
    <${b} title="Publier des créneaux"><div class="row wrap" style="align-items:flex-end">
      <${f} label="Date"><${S} type="date" value=${s.date} onInput=${u("date")} /></${f}>
      <${f} label="Début"><${S} type="time" value=${s.time} onInput=${u("time")} /></${f}>
      <${f} label="Durée (min)"><${S} type="number" style="width:90px" value=${s.duration} onInput=${u("duration")} /></${f}>
      <${f} label="Nombre"><${S} type="number" style="width:80px" value=${s.count} onInput=${u("count")} /></${f}>
      <${f} label="Lieu"><${S} value=${s.location} placeholder="Bureau du M.C.C.A" onInput=${u("location")} /></${f}>
      <${p} kind="primary" icon="plus" busy=${c} disabled=${!s.date||!s.time} onClick=${$}>Publier</${p}>
    </div></${b}>
    <${b} title="Agenda" actions=${t`<${R} value=${e} onChange=${r=>n(r.currentTarget.value)} options=${[{value:"mine",label:"Mes créneaux"},{value:"all",label:"Tout le service"}]} />`}>
      <${_} state=${a}>${r=>t`<${P} rows=${r} maxHeight=${360} empty="Aucun créneau." columns=${[{key:"starts_at",label:"Date",render:v=>N(v.starts_at)},{key:"d",label:"Durée",render:v=>`${Math.round((v.ends_at-v.starts_at)/6e4)} min`},e==="all"&&{key:"agent_name",label:"Agent"},{key:"job_label",label:"Entreprise",render:v=>v.job_label?t`<b>${v.job_label}</b><div class="faint" style="font-size:11.5px">${v.subject||""}</div>`:t`<span class="faint">—</span>`},{key:"status",label:"Statut",render:v=>t`<${H} status=${v.status} map=${Jt} />`},{key:"x",label:"",render:v=>t`<div class="row">${v.status==="booked"?t`<${p} size="sm" onClick=${()=>o(()=>C("appointments.markDone",{id:v.id}),"Rendez-vous tenu.").then(d=>d&&a.reload())}>Tenu</${p}>`:null}
          ${["open","booked"].includes(v.status)?t`<${p} size="sm" kind="danger" onClick=${()=>l(v)}>Annuler</${p}>`:null}</div>`}].filter(Boolean)} />`}</${_}></${b}>
  </div>`}function ui({params:e={}}){let[n,a]=h(e.tab==="rdv"?"rdv":"msg"),[s,i]=h("active"),[o,c]=h(""),[u,$]=h(""),[l,r]=De(e.ticket),v=T(n==="msg"?"inbox.list":null,{status:s,assignee:o,q:u},[n]),d=v.data&&v.data.counts||{};return t`<${z} title="Messages entreprises & RDV" sub="Boîte de réception du M.C.C.A et créneaux de rendez-vous.">
    <${Q} value=${n} onChange=${a} tabs=${[{id:"msg",label:"Messages",count:d.unread},{id:"rdv",label:"Rendez-vous"}]} />
    ${n==="msg"?t`<div class="split">
      <${b} flush>
        <div class="col" style="padding:10px 12px;gap:8px">
          <${ae} value=${u} onInput=${$} />
          <div class="row"><${R} value=${s} onChange=${m=>i(m.currentTarget.value)} options=${[{value:"active",label:"En cours"},{value:"open",label:"À répondre"},{value:"pending",label:"En attente entreprise"},{value:"closed",label:"Closes"},{value:"all",label:"Toutes"}]} />
            <${R} value=${o} onChange=${m=>c(m.currentTarget.value)} options=${[{value:"",label:"Tous"},{value:"me",label:"Les miennes"},{value:"none",label:"Non attribuées"}]} /></div>
        </div>
        <${_} state=${v}>${m=>t`<${Ke} items=${m.rows} selected=${l} onSelect=${r} empty="Aucune conversation."
          render=${g=>t`<div class="row between"><b class="ellipsis" style="font-size:13px">${g.job_label}</b>${g.agent_unread?t`<${k} tone="gold">Nouveau</${k}>`:null}</div>
            <div class="ellipsis muted" style="font-size:12.5px">${g.title}</div>
            <div class="row between" style="margin-top:3px"><span class="faint" style="font-size:11px">${g.subjectLabel} · ${N(g.last_message_at)}</span><${H} status=${g.status} map=${zt} /></div>`} />`}</${_}>
      </${b}>
      <div style="min-width:0">${l?t`<${xr} id=${l} onChanged=${v.reload} />`:t`<${b}><${B} icon="mail" text="Sélectionnez une conversation." /></${b}>`}</div>
    </div>`:t`<${wr} />`}
  </${z}>`}function di({params:e={}}){let n=T("gov.validations.list"),[a,s]=h("pending"),[i,o]=De(e.id),[c,u]=j(),$=async(l,r)=>{let v="";if(r){if(!await O("Approuver la transaction ?",`${l.job_label} : ${x(l.amount_proposed)} × ${l.weeks} versement(s) = ${x(l.total)}.`,{okLabel:"Approuver"}))return}else if(v=await O("Refuser la transaction ?","",{danger:!0,okLabel:"Refuser",input:{label:"Motif du refus",required:!0}}),!v)return;await c(()=>C("gov.validations.decide",{id:l.id,approve:r,reason:v}),r?"Transaction approuvée.":"Transaction refusée.")&&(o(null),n.reload())};return t`<${z} title="Validations financières" sub="Subventions instruites par le M.C.C.A : approuvez ou refusez la transaction.">
    <${_} state=${n}>${l=>{let r=a==="pending"?l.pending:l.history,v=r.find(d=>d.id===i);return t`<div class="col">
        <div class="grid c3">
          <${L} label="En attente" value=${l.stats.pending} tone=${l.stats.pending?"warn":""} hint=${x(l.stats.pendingTotal)} />
          <${L} label="Subventions actives" value=${l.stats.active} tone="ok" />
          <${L} label="Total versé" value=${x(l.stats.paidTotal)} />
        </div>
        <${Q} value=${a} onChange=${d=>{s(d),o(null)}} tabs=${[{id:"pending",label:"À valider",count:l.pending.length},{id:"history",label:"Historique"}]} />
        <div class="split">
          <${b} flush><${Ke} items=${r} selected=${i} onSelect=${o} empty=${a==="pending"?"Aucune transaction à valider.":"Aucune décision."}
            render=${d=>t`<div class="row between"><b style="font-size:13px">${d.job_label}</b><span class="gold">${x(d.total)}</span></div>
              <div class="row between" style="margin-top:3px"><span class="faint mono" style="font-size:11.5px">${d.number}</span><${H} status=${d.status} map=${at} /></div>`} /></${b}>
          <div style="min-width:0">${v?t`<${b} title=${`${v.number} — ${v.job_label}`} actions=${t`<${ze} kind="subsidy_notice" refId=${v.id} />`}>
            <div class="col">
              <${te} items=${[["Montant retenu",t`<b class="gold">${x(v.amount_proposed)}</b> × ${v.weeks} versement(s) hebdomadaire(s)`],["Total",x(v.total)],["Demandé initialement",`${x(v.amount_requested)} × ${v.weeks_requested}`],["Motif",t`<div style="white-space:pre-wrap">${v.reason}</div>`],["Usage",t`<div style="white-space:pre-wrap">${v.usage_plan}</div>`],["Justificatifs",t`<${qe} links=${v.links} />`],["Avis du M.C.C.A",t`<div style="white-space:pre-wrap">${v.opinion||"—"}</div><div class="faint" style="font-size:11.5px">${v.proposed_by_name||""} · ${N(v.proposed_at)}</div>`],v.gov_name&&["Décision",`${v.gov_name} — ${N(v.decided_at)}${v.gov_reason?` — ${v.gov_reason}`:""}`],v.paid_weeks?["Versements",`${v.paid_weeks}/${v.weeks} — ${x(v.paid_total)}`]:null]} />
              ${v.status==="awaiting_gov"?t`<div class="row end"><${p} kind="danger" busy=${u} onClick=${()=>$(v,!1)}>Refuser</${p}>
                <${p} kind="primary" icon="check" busy=${u} onClick=${()=>$(v,!0)}>Approuver la transaction</${p}></div>`:null}
            </div></${b}>`:t`<${b}><${B} icon="seal" text="Sélectionnez une demande." /></${b}>`}</div>
        </div></div>`}}</${_}>
  </${z}>`}function _r({pub:e,kinds:n,onClose:a,onDone:s}){let[i,o]=h({kind:e?e.kind:(n[0]||{}).id,title:e?e.title:"",summary:e?e.summary:"",body:e?e.body:""}),[c,u]=h(!1),[$,l]=j(),r=d=>m=>o({...i,[d]:m.currentTarget.value}),v=async d=>{await $(()=>C("gov.publications.save",{...i,groupId:e?e.group_id:void 0,publish:d,sms:c}),d?"Publication en ligne.":"Brouillon enregistré.")&&s()};return t`<${I} wide title=${e?`Nouvelle version — ${e.number}`:"Nouvelle publication"} onClose=${a} footer=${t`
    <${ee} label="Envoyer une alerte lb-phone" checked=${c} onChange=${u} /><span style="flex:1"></span>
    <${p} onClick=${a}>Annuler</${p}><${p} busy=${l} onClick=${()=>v(!1)}>Brouillon</${p}>
    <${p} kind="primary" icon="megaphone" busy=${l} disabled=${!i.title.trim()||!i.body.trim()} onClick=${()=>v(!0)}>Publier</${p}>`}>
    <div class="grid c2"><${f} label="Type"><${R} value=${i.kind} options=${n.map(d=>({value:d.id,label:d.label}))} onChange=${r("kind")} /></${f}>
      <${f} label="Titre *"><${S} value=${i.title} onInput=${r("title")} /></${f}></div>
    <${f} label="Résumé"><${S} value=${i.summary} onInput=${r("summary")} /></${f}>
    <${f} label="Texte *" hint="HTML simple accepté (p, h2, h3, ul, li, b, i, table). Tout le reste est retiré."><${G} style="min-height:220px;font-family:var(--font-mono)" value=${i.body} onInput=${r("body")} /></${f}>
    ${i.body?t`<div class="paper"><div class="faint" style="font-size:11px">Aperçu (texte)</div><h2>${i.title}</h2><div style="white-space:pre-wrap">${i.body.replace(/<[^>]*>/g,"")}</div></div>`:null}
  </${I}>`}function $i(){let e=T("gov.publications.list"),[n,a]=h(null),[s,i]=h(null),o=T(s?"gov.publications.history":null,{groupId:s},[s]),[c]=j(),u={draft:["Brouillon",""],published:["En ligne","ok"],replaced:["Remplacée",""],archived:["Archivée","bad"]};return t`<${z} title="Publications" sub="Décrets, règles en vigueur et annonces publiques (visibles dans l'espace citoyen)."
    actions=${t`<${p} kind="primary" icon="plus" onClick=${()=>a({pub:null})}>Nouvelle publication</${p}>`}>
    <${b} flush><${_} state=${e}>${$=>t`<${P} rows=${$.rows} empty="Aucune publication." columns=${[{key:"number",label:"N°",render:l=>t`<span class="mono" style="font-size:12px">${l.number}</span><div class="faint" style="font-size:11px">v${l.version}</div>`},{key:"kind",label:"Type",render:l=>t`<${k} tone="gold">${l.kindLabel}</${k}>`},{key:"title",label:"Titre",render:l=>t`<b>${l.title}</b><div class="faint" style="font-size:11.5px">${l.author_name}</div>`},{key:"status",label:"Statut",render:l=>t`<${H} status=${l.status} map=${u} />`},{key:"published_at",label:"Publiée",render:l=>U(l.published_at)},{key:"x",label:"",render:l=>t`<div class="row">
        <${p} size="sm" onClick=${()=>a({pub:l})}>Modifier</${p}>
        <${p} size="sm" kind="ghost" icon="clock" onClick=${()=>i(l.group_id)} />
        ${l.status!=="archived"?t`<${p} size="sm" kind="danger" onClick=${async()=>{await O("Archiver cette publication ?","Elle ne sera plus visible du public.",{danger:!0})&&await c(()=>C("gov.publications.archive",{groupId:l.group_id}),"Publication archivée.")&&e.reload()}}>Archiver</${p}>`:null}</div>`}]} />`}</${_}></${b}>
    ${n&&e.data?t`<${_r} pub=${n.pub} kinds=${e.data.kinds} onClose=${()=>a(null)} onDone=${()=>{a(null),e.reload()}} />`:null}
    ${s?t`<${I} wide title="Historique des versions" onClose=${()=>i(null)}><${_} state=${o}>${$=>t`<div class="col">${$.map(l=>t`<${b} key=${l.id}
      title=${`Version ${l.version} — ${l.title}`} actions=${t`<${H} status=${l.status} map=${u} />`}>
      <div class="faint" style="font-size:11.5px;margin-bottom:6px">${l.author_name} · ${N(l.published_at||l.created_at)}</div>
      <div class="paper" dangerouslySetInnerHTML=${{__html:l.body}}></div></${b}>`)}</div>`}</${_}></${I}>`:null}
  </${z}>`}var ot=["pc","tablet","web"],pi=["pc","web"];K({id:"citizen.cases",title:"Mes dossiers",icon:"folder",group:"citizen",need:"any",devices:ot,order:10,component:ai,size:[1080,700]});K({id:"citizen.decisions",title:"Mes décisions",icon:"seal",group:"citizen",need:"any",devices:ot,order:20,component:si,size:[1e3,700]});K({id:"citizen.info",title:"Infos publiques",icon:"megaphone",group:"citizen",need:"any",devices:ot,order:30,component:ii,size:[960,680]});K({id:"business.subsidies",title:"Subventions",icon:"coins",group:"business",need:"boss",devices:ot,order:40,component:ri,size:[1040,700]});K({id:"business.contact",title:"Contacter le M.C.C.A",icon:"chat",group:"business",need:"boss",devices:ot,order:50,component:li,size:[1040,700]});K({id:"service.desk",title:"Dossiers du service",icon:"inbox",group:"service",need:"service.cases",devices:["tablet","web"],order:10,component:oi,size:[1080,700]});K({id:"mcca.instruction",title:"Instruction des dossiers",icon:"folder",group:"mcca",need:"mcca.cases",devices:pi,order:30,component:Ma,size:[1120,720]});K({id:"mcca.subsidies",title:"Subventions",icon:"coins",group:"mcca",need:"mcca.subsidies",devices:pi,order:31,component:ci,size:[1100,720]});K({id:"mcca.inbox",title:"Messages entreprises & RDV",icon:"mail",group:"mcca",need:"mcca",devices:ot,order:32,component:ui,size:[1100,720]});K({id:"gov.validations",title:"Validations financières",icon:"seal",group:"gov",need:"governor",devices:ot,order:10,component:di,size:[1080,700]});K({id:"gov.publications",title:"Publications",icon:"megaphone",group:"gov",need:["governor","mcca.comms"],devices:ot,order:20,component:$i,size:[1080,700]});var za={critical:["Critique","bad"],high:["Élevé","warn"],medium:["Moyen","gold"],low:["Faible","info"]},jn={new:["Nouvelle","info"],reviewed:["Examinée","gold"],dismissed:["Écartée",""],transmitted:["Transmise","bad"]},Da={jump:"Saut brutal",internal:"Incohérence interne",sector:"Marge hors secteur",charges:"Charges gonflées",payroll:"CA sans masse salariale",donation:"Dons répétés / sous seuil",round:"Chiffres ronds",status:"Statut juridique"},Cr={A:"ok",B:"info",C:"warn",D:"bad"},Ar=[{value:"4",label:"4 semaines"},{value:"12",label:"12 semaines"},{value:"26",label:"26 semaines"}],Ln=({level:e})=>{let n=za[e]||[e,""];return t`<${k} tone=${n[1]}>${n[0]}</${k}>`},Nn=({status:e})=>{let n=jn[e]||[e,""];return t`<${k} tone=${n[1]}>${n[0]}</${k}>`};function mi({score:e}){if(e==null)return t`<span class="faint">—</span>`;let n=e>=75?"bad":e>=50?"warn":e>=25?"gold":"ok";return t`<${k} tone=${n}><span class="num">${e}</span></${k}>`}var Pn=({grade:e,label:n})=>t`<${k} tone=${Cr[e]||""}>${e}${n?` · ${n}`:""}</${k}>`,xe=e=>e?`${e.slice(8,10)}/${e.slice(5,7)}`:"—";var vi=e=>e==null?"—":`${e>0?"+":""}${Ie(e*100,1)} %`;async function qn({filename:e,csv:n}){try{let a=new Blob([n],{type:"text/csv;charset=utf-8"}),s=document.createElement("a");s.href=URL.createObjectURL(a),s.download=e,document.body.appendChild(s),s.click(),s.remove(),setTimeout(()=>URL.revokeObjectURL(s.href),2e3),typeof window.invokeNative=="function"&&navigator.clipboard&&(await navigator.clipboard.writeText(n),ve("CSV copié dans le presse-papiers.","ok"))}catch{try{await navigator.clipboard.writeText(n),ve("CSV copié dans le presse-papiers.","ok")}catch{ve("Export impossible sur cet appareil.","bad")}}}var Qt=({value:e,onChange:n})=>t`<${R} value=${String(e)} options=${Ar} onChange=${a=>n(Number(a.currentTarget.value))} style="width:auto" />`;var rt={target:["Cible","var(--gold)"],boss:["Dirigeant","var(--c2)"],employee:["Employé","var(--c1)"],person:["Particulier","var(--c3)"],company:["Société","var(--c4)"],association:["Association","var(--c5)"],external:["Tiers","var(--slate-400)"]};function Tr(e,n,a,s){let i=new Map,o=e.length;e.forEach((u,$)=>{let l=$/Math.max(1,o)*Math.PI*2,r=u.type==="target"?0:Math.min(a,s)*.35;i.set(u.id,{x:a/2+r*Math.cos(l),y:s/2+r*Math.sin(l),vx:0,vy:0,fixed:u.type==="target"})});let c=Math.sqrt(a*s/Math.max(1,o))*.6;for(let u=0;u<220;u++){let $=18*(1-u/220)+.5;for(let l of e){let r=i.get(l.id);r.vx=0,r.vy=0;for(let v of e){if(l===v)continue;let d=i.get(v.id),m=r.x-d.x,g=r.y-d.y,y=Math.max(1,Math.hypot(m,g)),w=c*c/y;r.vx+=m/y*w,r.vy+=g/y*w}}for(let l of n){let r=i.get(l.from),v=i.get(l.to);if(!r||!v)continue;let d=r.x-v.x,m=r.y-v.y,g=Math.max(1,Math.hypot(d,m)),y=g*g/c;r.vx-=d/g*y,r.vy-=m/g*y,v.vx+=d/g*y,v.vy+=m/g*y}for(let l of e){let r=i.get(l.id);if(r.fixed)continue;r.vx+=(a/2-r.x)*.02,r.vy+=(s/2-r.y)*.02;let v=Math.hypot(r.vx,r.vy)||1;r.x+=r.vx/v*Math.min(v,$),r.y+=r.vy/v*Math.min(v,$),r.x=Math.max(40,Math.min(a-40,r.x)),r.y=Math.max(24,Math.min(s-24,r.y))}}return i}function bi({graph:e,height:n=460}){let s=n,[i,o]=h(null),c=e?e.nodes:[],u=e?e.edges:[],$=mt(()=>Tr(c,u,900,s),[e]);if(!c.length)return t`<div class="empty">Aucune relation à afficher.</div>`;let l=Math.max(1,...u.map(m=>m.amount||0)),r=m=>m.kind==="role"?1:1.5+5*Math.sqrt((m.amount||0)/l),v=m=>i&&(i===m||u.some(g=>g.from===i&&g.to===m||g.to===i&&g.from===m)),d=[...new Set(c.map(m=>m.type))];return t`<div>
    <svg viewBox=${`0 0 900 ${s}`} width="100%" style="display:block;background:var(--bg-2);border-radius:var(--radius)">
      <defs><marker id="orion-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="var(--slate-400)" /></marker></defs>
      ${u.map(m=>{let g=$.get(m.from),y=$.get(m.to);if(!g||!y)return null;let w=i&&!(m.from===i||m.to===i),A=y.x-g.x,D=y.y-g.y,q=Math.max(1,Math.hypot(A,D)),M=y.x-A/q*16,F=y.y-D/q*16;return t`<g opacity=${w?.15:.9}>
          <line x1=${g.x} y1=${g.y} x2=${M} y2=${F} stroke=${m.kind==="donation"?"var(--c5)":m.kind==="role"?"var(--line-strong)":"var(--slate-400)"}
            stroke-width=${r(m)} stroke-dasharray=${m.kind==="role"?"4 4":""} marker-end=${m.kind==="role"?"":"url(#orion-arrow)"}>
            <title>${m.kind==="role"?m.label:`${x(m.amount)}${m.count?` · ${m.count} mouvement(s)`:""}${m.label?` · ${m.label}`:""}`}</title></line>
          ${m.kind!=="role"&&(!i||!w)&&m.amount?t`<text x=${(g.x+y.x)/2} y=${(g.y+y.y)/2-4} text-anchor="middle" font-size="10.5" fill="var(--muted)">${x(m.amount)}</text>`:null}
        </g>`})}
      ${c.map(m=>{let g=$.get(m.id),[,y]=rt[m.type]||rt.external,w=m.type==="target"?14:9,A=i&&!v(m.id);return t`<g opacity=${A?.25:1} onMouseEnter=${()=>o(m.id)} onMouseLeave=${()=>o(null)} style="cursor:default">
          <circle cx=${g.x} cy=${g.y} r=${w+6} fill="transparent" />
          <circle cx=${g.x} cy=${g.y} r=${w} fill=${y} stroke="var(--bg-2)" stroke-width="2" />
          <text x=${g.x} y=${g.y+w+13} text-anchor="middle" font-size="11" fill="var(--text)">${String(m.label).slice(0,26)}</text>
          <title>${(rt[m.type]||rt.external)[0]} — ${m.label}${m.volume?` · volume ${x(m.volume)}`:""}</title>
        </g>`})}
    </svg>
    <div class="row wrap" style="gap:14px;font-size:12px;margin-top:6px">
      ${d.map(m=>t`<span class="row" style="gap:6px"><i style=${`width:10px;height:10px;border-radius:50%;display:inline-block;background:${(rt[m]||rt.external)[1]}`}></i>${(rt[m]||rt.external)[0]}</span>`)}
      <span class="faint">Flèche = sens des fonds · épaisseur = montant · pointillés = lien de structure</span>
    </div>
  </div>`}function Sr({onCompany:e}){let[n,a]=h(""),[s,i]=h(4),o=T("analyzer.overview",n?{week:n}:{},[n]),[c,u]=j(),$=async()=>{await c(()=>C("analyzer.run",{weeks:s}),"Analyse terminée.")&&o.reload()};return t`<${_} state=${o}>${l=>{let r=l.counts.filter(d=>d.status==="new").reduce((d,m)=>d+m.n,0),v=l.counts.filter(d=>d.status==="new"&&d.level==="critical").reduce((d,m)=>d+m.n,0);return t`<div class="col" style="gap:12px">
      <div class="row wrap between">
        <div class="row wrap">
          <${f} label="Semaine déclarée"><${R} value=${l.week} options=${(l.weeks.length?l.weeks:[l.week]).map(d=>({value:d,label:`Semaine du ${U(d)}`}))} onChange=${d=>a(d.currentTarget.value)} /></${f}>
        </div>
        <div class="row wrap">
          <${Qt} value=${s} onChange=${i} />
          <${p} icon="refresh" busy=${u} onClick=${$}>Relancer l'analyse</${p}>
        </div>
      </div>
      <div class="grid c4">
        <${L} label="Déclarations à vérifier" value=${l.toReview} tone=${l.toReview?"warn":""} hint=${`score ≥ ${l.review}`} />
        <${L} label="Score moyen" value=${l.average??"—"} hint=${`${l.queue.length} entreprises analysées`} />
        <${L} label="Anomalies nouvelles (4 sem.)" value=${r} />
        <${L} label="dont critiques" value=${v} tone=${v?"bad":""} hint=${l.lastRun?`Dernière analyse ${N(l.lastRun.at)}`:""} />
      </div>
      <${b} title=${`Classement de la semaine du ${U(l.week)}`} flush>
        <${P} rows=${l.queue} rowKey="job" maxHeight=${430} onRow=${d=>e(d.job)} empty="Aucune déclaration analysée pour cette semaine." columns=${[{key:"score",label:"Score",render:d=>t`<${mi} score=${d.score} />`,width:"64px"},{key:"label",label:"Entreprise",render:d=>t`<div><b>${d.label}</b>${d.toReview?t` <${k} tone="warn">À vérifier</${k}>`:null}</div><div class="faint" style="font-size:11.5px">${[d.sector,d.statut].filter(Boolean).join(" · ")||d.job}</div>`},{key:"previous",label:"Évol.",num:!0,render:d=>d.previous===null?"—":t`<span class=${d.score>d.previous?"bad":d.score<d.previous?"ok":"faint"}>${d.score-d.previous>0?"+":""}${d.score-d.previous}</span>`},{key:"revenue",label:"CA",num:!0,render:d=>d.missing?t`<${k} tone="bad">Manquante</${k}>`:x(d.revenue)},{key:"before",label:"Bénéfice",num:!0,render:d=>x(d.before)},{key:"anomalies",label:"Anom.",num:!0},{key:"factors",label:"Facteurs principaux",render:d=>t`<div style="font-size:12px">${d.factors.slice(0,2).map(m=>t`<div><span class="num faint">+${m.points}</span> ${m.label}</div>`)}</div>`}]} />
      </${b}>
    </div>`}}</${_}>`}function Mr({a:e,onClose:n,onDone:a}){let[s,i]=h(e.status==="new"?"reviewed":e.status),[o,c]=h(e.comment||""),[u,$]=j(),l=async()=>{await u(()=>C("analyzer.anomalies.review",{id:e.id,status:s,comment:o}),"Anomalie mise à jour.")&&a()};return t`<${I} title=${e.title} onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}><${p} kind="primary" busy=${$} onClick=${l}>Enregistrer</${p}>`}>
    <${te} items=${[["Entreprise",e.job_label||e.job],["Semaine",`du ${U(e.week)}`],["Règle",Da[e.rule]||e.rule],["Niveau",t`<${Ln} level=${e.level} />`],["Détail",e.details],["Statut actuel",t`<${Nn} status=${e.status} />`],e.agent_name?["Examinée par",`${e.agent_name} · ${N(e.reviewed_at)}`]:null]} />
    <div style="height:10px"></div>
    <${f} label="Nouveau statut"><${R} value=${s} options=${Object.entries(jn).map(([r,[v]])=>({value:r,label:v}))} onChange=${r=>i(r.currentTarget.value)} /></${f}>
    <${f} label="Commentaire de l'agent" hint="Obligatoire pour écarter ou transmettre."><${G} rows="3" value=${o} onInput=${r=>c(r.currentTarget.value)} /></${f}>
  </${I}>`}function zr({job:e,onCompany:n}){let[a,s]=h({status:"new",level:"",rule:"",q:""}),i={...a,job:e||void 0};for(let l of Object.keys(i))i[l]||delete i[l];let o=T("analyzer.anomalies.list",i,[]),[c,u]=h(null),$=l=>r=>s({...a,[l]:r.currentTarget.value});return t`<div class="col" style="gap:10px">
    <div class="row wrap">
      <${R} value=${a.status} placeholder="Tous statuts" options=${Object.entries(jn).map(([l,[r]])=>({value:l,label:r}))} onChange=${$("status")} style="width:auto" />
      <${R} value=${a.level} placeholder="Tous niveaux" options=${Object.entries(za).map(([l,[r]])=>({value:l,label:r}))} onChange=${$("level")} style="width:auto" />
      <${R} value=${a.rule} placeholder="Toutes règles" options=${Object.entries(Da).map(([l,r])=>({value:l,label:r}))} onChange=${$("rule")} style="width:auto" />
      <${ae} value=${a.q} onInput=${l=>s({...a,q:l})} placeholder="Entreprise, intitulé…" />
    </div>
    <${b} flush><${_} state=${o}>${l=>t`<${P} rows=${l} maxHeight=${470} onRow=${u} empty="Aucune anomalie pour ces filtres." columns=${[{key:"week",label:"Semaine",render:r=>xe(r.week),width:"64px"},{key:"job_label",label:"Entreprise",render:r=>t`<a href="#" onClick=${v=>{v.preventDefault(),v.stopPropagation(),n(r.job)}}>${r.job_label||r.job}</a>`},{key:"level",label:"Niveau",render:r=>t`<${Ln} level=${r.level} />`},{key:"title",label:"Anomalie",render:r=>t`<div>${r.title}</div><div class="faint" style="font-size:11.5px">${r.details}</div>`},{key:"status",label:"Statut",render:r=>t`<${Nn} status=${r.status} />`}]} />`}</${_}></${b}>
    ${c?t`<${Mr} a=${c} onClose=${()=>u(null)} onDone=${()=>{u(null),o.reload()}} />`:null}
  </div>`}function Dr({job:e,setJob:n}){let[a,s]=h(12),i=T("analyzer.companies",{},[]),o=T(e?"analyzer.company":null,{job:e,weeks:a},[e,a]),c=(i.data||[]).map(u=>({value:u.job,label:`${u.label}${u.score!==null?` (score ${u.score})`:""}`}));return t`<div class="col" style="gap:12px">
    <div class="row wrap">
      <${R} value=${e||""} placeholder="Choisir une entreprise…" options=${c} onChange=${u=>n(u.currentTarget.value)} style="min-width:260px;width:auto" />
      <${Qt} value=${a} onChange=${s} />
    </div>
    ${e?t`<${_} state=${o}>${u=>{let $=u.weeks.map(v=>xe(v.week)),l=v=>u.weeks.map(d=>d[v]===null||d[v]===void 0?NaN:d[v]),r=v=>`${Ie(v*100,1)} %`;return t`<div class="col" style="gap:12px">
        <div class="grid c3">
          <${b} title="Score de risque">
            ${u.latest?t`<div class="row" style="gap:16px"><${Ut} value=${u.latest.score} invert label=${`semaine du ${xe(u.latest.week)}`} />
              <div class="col" style="gap:4px;font-size:12.5px">${u.latest.factors.length?u.latest.factors.map(v=>t`<div><span class="num gold">+${v.points}</span> ${v.label}</div>`):t`<span class="faint">Aucun facteur de risque.</span>`}</div></div>`:t`<${B} text="Pas encore analysée." />`}
          </${b}>
          <${b} title="Entreprise"><${te} items=${[["Nom",u.label],["Secteur",u.sector||"—"],["Statut",u.statut||"—"],["Anomalies (période)",u.anomalies.length]]} /></${b}>
          <${b} title="Évolution du score"><${me} labels=${u.scores.map(v=>xe(v.week))} series=${[{label:"Score",values:u.scores.map(v=>v.score)}]} height=${140} format=${v=>Ie(v)} /></${b}>
        </div>
        <${b} title="Montants déclarés">
          <${me} labels=${$} format=${x} series=${[{label:"Chiffre d'affaires",values:l("revenue")},{label:"Charges",values:l("charges")},{label:"Bénéfice avant don",values:l("before")}]} />
        </${b}>
        <div class="grid c2">
          <${b} title="Marge vs médiane du secteur">
            <${me} labels=${$} format=${r} zero=${!1} series=${[{label:"Marge",values:l("margin")},{label:"Médiane du secteur",values:l("sectorMargin"),dashed:!0}]} height=${190} />
          </${b}>
          <${b} title="Ratios">
            <${me} labels=${$} format=${r} series=${[{label:"Charges / CA",values:l("chargesRatio")},{label:"Non déductibles / charges",values:l("nondeductibleRatio")}]} height=${190} />
          </${b}>
        </div>
        <${b} title="Anomalies de la période" flush>
          <${P} rows=${u.anomalies} maxHeight=${260} empty="Aucune anomalie." columns=${[{key:"week",label:"Semaine",render:v=>xe(v.week),width:"64px"},{key:"level",label:"Niveau",render:v=>t`<${Ln} level=${v.level} />`},{key:"title",label:"Anomalie",render:v=>t`<div>${v.title}</div><div class="faint" style="font-size:11.5px">${v.details}</div>`},{key:"status",label:"Statut",render:v=>t`<${Nn} status=${v.status} />`}]} />
        </${b}>
      </div>`}}</${_}>`:t`<${B} text="Sélectionnez une entreprise pour afficher ses courbes et son score." icon="chart" />`}
  </div>`}function Ia({investigationId:e,onClose:n}){let a=T("analyzer.grants.investigations",{},[]),[s,i]=h({investigationId:e||"",targetType:"business",targetId:"",hours:"72",reason:""}),[o,c]=h(""),u=T("analyzer.grants.targets",{type:s.targetType,q:o},[s.targetType,o]),[$,l]=j(),r=d=>m=>i({...s,[d]:m.currentTarget.value}),v=async()=>{await $(()=>C("analyzer.grants.request",{...s,hours:Number(s.hours)}),"Demande transmise aux juges.")&&n()};return t`<${I} title="Demander une autorisation d'accès bancaire" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}><${p} kind="primary" busy=${l} disabled=${!s.investigationId||!s.targetId||!s.reason.trim()} onClick=${v}>Envoyer au juge</${p}>`}>
    <${f} label="Dossier d'enquête"><${R} value=${s.investigationId} placeholder="Choisir…" options=${(a.data||[]).map(d=>({value:d.id,label:`${d.number} — ${d.title}`}))} onChange=${r("investigationId")} /></${f}>
    <div class="grid c2">
      <${f} label="Type de cible"><${R} value=${s.targetType} options=${[{value:"business",label:"Entreprise"},{value:"person",label:"Personne"}]} onChange=${d=>i({...s,targetType:d.currentTarget.value,targetId:""})} /></${f}>
      <${f} label="Durée demandée (heures)"><${S} type="number" min="1" value=${s.hours} onInput=${r("hours")} /></${f}>
    </div>
    <${f} label="Cible">
      <${ae} value=${o} onInput=${c} placeholder=${s.targetType==="person"?"Nom (2 lettres min.)…":"Entreprise…"} />
      <${R} value=${s.targetId} placeholder="Choisir…" options=${(u.data||[]).map(d=>({value:d.id,label:d.label}))} onChange=${r("targetId")} />
    </${f}>
    <${f} label="Motif (soupçons, éléments du dossier)"><${G} rows="3" value=${s.reason} onInput=${r("reason")} /></${f}>
  </${I}>`}function fi({sel:e,setSel:n}){let a=T("analyzer.grants.investigations",{},[]),s=T(e.investigationId?"analyzer.bank.targets":null,{investigationId:e.investigationId},[e.investigationId]),[i,o]=h(!1),c=s.data&&s.data.grants||[];return t`<div class="row wrap" style="align-items:flex-end">
    <${f} label="Dossier d'enquête"><${R} value=${e.investigationId||""} placeholder="Choisir…" style="min-width:240px" options=${(a.data||[]).map(u=>({value:u.id,label:`${u.number} — ${u.title}`}))}
      onChange=${u=>n({investigationId:u.currentTarget.value,targetType:"",targetId:"",days:e.days})} /></${f}>
    <${f} label="Cible autorisée"><${R} value=${e.targetType&&e.targetId?`${e.targetType}|${e.targetId}`:""} style="min-width:220px"
      placeholder=${e.investigationId?c.length?"Choisir…":"Aucune autorisation active":"—"}
      options=${c.map(u=>({value:`${u.target_type}|${u.target_id}`,label:`${u.target_label} · ${u.number} (jusqu'au ${N(u.expires_at)})`}))}
      onChange=${u=>{let[$,...l]=u.currentTarget.value.split("|");n({...e,targetType:$,targetId:l.join("|")})}} /></${f}>
    <${f} label="Période"><${R} value=${String(e.days)} style="width:auto" options=${[7,14,30,60,90].map(u=>({value:String(u),label:`${u} jours`}))} onChange=${u=>n({...e,days:Number(u.currentTarget.value)})} /></${f}>
    <${p} icon="gavel" onClick=${()=>o(!0)}>Demander une autorisation</${p}>
    ${i?t`<${Ia} investigationId=${e.investigationId} onClose=${()=>o(!1)} />`:null}
  </div>`}var Fn=e=>e.investigationId&&e.targetType&&e.targetId,Yt=e=>({investigationId:e.investigationId,targetType:e.targetType,targetId:e.targetId,days:e.days});function Bn({title:e,items:n,render:a,empty:s}){return t`<${b} title=${t`${e} ${n.length?t`<${k} tone="bad">${n.length}</${k}>`:t`<${k} tone="ok">0</${k}>`}`}>
    ${n.length?t`<div class="col" style="gap:6px;font-size:12.5px;max-height:180px;overflow:auto">${n.map(a)}</div>`:t`<span class="faint">${s}</span>`}
  </${b}>`}function Ir({sel:e,setSel:n}){let a=se(),[s,i]=h({q:"",minAmount:""}),[o,c]=h({q:"",minAmount:""}),u=T(Fn(e)?"analyzer.bank.view":null,{...Yt(e),...o},[e.investigationId,e.targetId,e.days,o.q,o.minAmount]),[$,l]=j(),r=async()=>await $(()=>C("analyzer.snapshots.attach",{...Yt(e)}),"Instantané figé joint au dossier d'enquête."),v=async()=>{let m=await $(()=>C("analyzer.bank.report",Yt(e)));m&&a.openApp("mcca.reports",{template:"audit",prefill:{title:m.title,html:m.html,refType:m.refType,refId:m.refId}})},d=async m=>{let g=await $(()=>C("analyzer.bank.csv",{...Yt(e),kind:m}));g&&qn(g)};return t`<div class="col" style="gap:12px">
    <${fi} sel=${e} setSel=${n} />
    <div class="alert info">Accès verrouillé : poste Orion OS ou site M.C.C.A, autorisation active d'un juge pour la cible ET le dossier d'enquête. Chaque ouverture, recherche et export est journalisé.</div>
    ${Fn(e)?t`<${_} state=${u}>${m=>{let g=m.detections;return t`<div class="col" style="gap:12px">
          <div class="row wrap between">
            <div class="faint" style="font-size:12.5px">Autorisation ${m.grant.number} — ${m.grant.judge_name}, valable jusqu'au ${N(m.grant.expires_at)}</div>
            <div class="row wrap">
              <${p} icon="pin" busy=${l} onClick=${r}>Joindre au dossier d'enquête</${p}>
              <${p} icon="doc" busy=${l} kind="primary" onClick=${v}>Générer un rapport d'audit</${p}>
              <${p} icon="download" busy=${l} onClick=${()=>d("tx")}>CSV mouvements</${p}>
              <${p} icon="download" busy=${l} onClick=${()=>d("weekly")}>CSV réel / déclaré</${p}>
            </div>
          </div>
          <div class="grid c4">
            <${L} label="Entrées" value=${x(m.totals.in)} hint=${`${m.totals.count} mouvements`} />
            <${L} label="Sorties" value=${x(m.totals.out)} />
            <${L} label="Signaux détectés" value=${m.flags} tone=${m.flags?"bad":"ok"} />
            <${L} label="Écart réel − déclaré" value=${m.gap?x(m.gap.real-m.gap.declared):"—"} tone=${m.gap&&m.gap.real>m.gap.declared?"warn":""} hint=${m.gap&&m.gap.declared?`${Ie((m.gap.real-m.gap.declared)/m.gap.declared*100,1)} %`:m.target.type==="person"?"sans objet (personne)":""} />
          </div>
          ${m.target.type==="business"?t`<${b} title="Déclaré vs réel (entrées bancaires) par semaine">
            <${me} labels=${m.weekly.map(y=>xe(y.week))} format=${x} series=${[{label:"Entrées réelles",values:m.weekly.map(y=>y.real)},{label:"CA déclaré",values:m.weekly.map(y=>y.declared===null?NaN:y.declared),dashed:!0}]} height=${200} />
            <${P} rows=${m.weekly} rowKey="week" columns=${[{key:"week",label:"Semaine",render:y=>`du ${U(y.week)}`},{key:"real",label:"Réel",num:!0,render:y=>x(y.real)},{key:"declared",label:"Déclaré",num:!0,render:y=>x(y.declared)},{key:"delta",label:"Δ $",num:!0,render:y=>y.delta===null?"—":t`<span class=${y.delta>0?"bad":""}>${x(y.delta)}</span>`},{key:"deltaPct",label:"Δ %",num:!0,render:y=>y.deltaPct===null?"—":`${Ie(y.deltaPct,1)} %`}]} />
          </${b}>`:t`<${b} title="Flux hebdomadaires"><${me} labels=${m.weekly.map(y=>xe(y.week))} format=${x} series=${[{label:"Entrées",values:m.weekly.map(y=>y.real)},{label:"Sorties",values:m.weekly.map(y=>y.outflow)}]} height=${200} /></${b}>`}
          <div class="grid c2">
            <${Bn} title="Fractionnement" items=${g.structuring} empty="Aucun fractionnement détecté."
              render=${y=>t`<div>${y.count} ${y.direction==="in"?"entrées":"sorties"} sous le seuil (${x(y.threshold)}) entre le ${N(y.from)} et le ${N(y.to)} — total <b class="num">${x(y.total)}</b></div>`} />
            <${Bn} title="Allers-retours" items=${g.roundTrips} empty="Aucun aller-retour détecté."
              render=${y=>t`<div>${x(y.amount)} ${y.direction==="out-in"?"envoyés à":"reçus de"} <b>${y.counterparty}</b> le ${N(y.first.at)}, ${x(y.returned)} en retour sous ${Ie(y.hours,1)} h</div>`} />
            <${Bn} title="Espèces vs CA déclaré" items=${g.cash} empty="Aucun pic d'espèces."
              render=${y=>t`<div>Semaine du ${U(y.week)} : dépôts ${x(y.deposits)}, retraits ${x(y.withdrawals)} — CA déclaré ${x(y.declared)}</div>`} />
            <${Bn} title="Opérations nocturnes répétées" items=${g.night} empty="Aucune série nocturne."
              render=${y=>t`<div>Semaine du ${U(y.week)} : ${y.count} opérations nocturnes, ${x(y.total)}</div>`} />
          </div>
          <${b} title="Mouvements" flush actions=${t`
            <${S} placeholder="Libellé, contrepartie…" value=${s.q} onInput=${y=>i({...s,q:y.currentTarget.value})} style="width:180px" />
            <${S} type="number" placeholder="Montant min." value=${s.minAmount} onInput=${y=>i({...s,minAmount:y.currentTarget.value})} style="width:120px" />
            <${p} size="sm" icon="search" onClick=${()=>c(s)}>Rechercher</${p}>`}>
            <${P} rows=${m.tx} rowKey="at" maxHeight=${380} empty="Aucun mouvement." columns=${[{key:"at",label:"Date",render:y=>N(y.at),width:"130px"},{key:"amount",label:"Montant",num:!0,render:y=>t`<span class=${y.amount<0?"bad":"ok"}>${x(y.amount)}</span>`},{key:"kind",label:"Type"},{key:"label",label:"Libellé"},{key:"counterparty",label:"Contrepartie"}]} />
            ${m.truncated?t`<div class="faint" style="padding:8px 14px">Affichage limité aux 2 000 derniers mouvements (export CSV complet).</div>`:null}
          </${b}>
        </div>`}}</${_}>`:t`<${B} text="Choisissez un dossier d'enquête et une cible autorisée par un juge. Sans autorisation, les transactions restent masquées." icon="lock" />`}
  </div>`}function Rr({sel:e,setSel:n}){let a=T(Fn(e)?"analyzer.bank.graph":null,Yt(e),[e.investigationId,e.targetId,e.days]);return t`<div class="col" style="gap:12px">
    <${fi} sel=${e} setSel=${n} />
    ${Fn(e)?t`<${_} state=${a}>${s=>t`<${b} title=${`Liens financiers — ${s.target.label}`}>
          <${bi} graph=${s} />
          <div style="height:10px"></div>
          <${P} rows=${s.edges.filter(i=>i.kind!=="role").sort((i,o)=>o.amount-i.amount)} rowKey="from" maxHeight=${220} columns=${[{key:"from",label:"De",render:i=>(s.nodes.find(o=>o.id===i.from)||{}).label||i.from},{key:"to",label:"Vers",render:i=>(s.nodes.find(o=>o.id===i.to)||{}).label||i.to},{key:"amount",label:"Montant",num:!0,render:i=>x(i.amount)},{key:"count",label:"Mouvements",num:!0,render:i=>i.kind==="donation"?"dons déclarés":i.count}]} />
        </${b}>`}</${_}>`:t`<${B} text="Le graphe des liens nécessite une autorisation active d'un juge pour la cible." icon="lock" />`}
  </div>`}function gi({params:e={}}){let n=se(),a=ie(n.role,"mcca.bank"),[s,i]=h(e.tab&&(e.tab!=="bank"&&e.tab!=="graph"||a)?e.tab:"queue"),[o,c]=h(e.job||""),[u,$]=h({investigationId:e.investigationId||"",targetType:e.targetType||"",targetId:e.targetId||"",days:30}),l=v=>{c(v),i("company")},r=[{id:"queue",label:"Déclarations à vérifier"},{id:"anomalies",label:"Anomalies"},{id:"company",label:"Entreprise"},a&&{id:"bank",label:"Mouvements sous mandat"},a&&{id:"graph",label:"Graphe des liens"}].filter(Boolean);return t`<${z} title="Financial Analyzer" sub="Analyse des déclarations de toutes les entreprises et des mouvements bancaires sous autorisation judiciaire — usage interne M.C.C.A.">
    <${Q} tabs=${r} value=${s} onChange=${i} />
    <div style="height:12px"></div>
    ${s==="queue"?t`<${Sr} onCompany=${l} />`:null}
    ${s==="anomalies"?t`<${zr} onCompany=${l} />`:null}
    ${s==="company"?t`<${Dr} job=${o} setJob=${c} />`:null}
    ${s==="bank"?t`<${Ir} sel=${u} setSel=${$} />`:null}
    ${s==="graph"?t`<${Rr} sel=${u} setSel=${$} />`:null}
  </${z}>`}var yi=e=>`${Ie(e*100,1)} %`,On=e=>e??NaN;function Er({n:e,onCompany:n}){let a=T("analyzer.stats.global",{weeks:e},[e]);return t`<${_} state=${a}>${s=>t`<div class="col" style="gap:12px">
    <div class="grid c4">
      <${L} label="Recettes fiscales encaissées" value=${x(s.totals.collected)} hint=${`${e} semaines`} />
      <${L} label="CA total déclaré" value=${x(s.totals.revenue)} hint=${`${s.totals.companies} entreprises`} />
      <${L} label="Bénéfice total" value=${x(s.totals.before)} hint=${`marge ${ge(s.totals.margin)}`} />
      <${L} label="Déclarations à l'heure" value=${ge(s.totals.onTimeRate)} hint=${`${s.totals.declarations} déclarations`} />
      <${L} label="Impayés (échus)" value=${x(s.unpaid.total)} tone=${s.unpaid.total?"bad":""} />
      <${L} label="Subventions versées" value=${x(s.subsidies.paid)} hint=${`${s.subsidies.active} actives · ${x(s.subsidies.weekly)} / sem.`} />
      <${L} label="Trésorerie de l'État" value=${x(s.treasury.balance)} hint=${s.treasury.job} />
      <${L} label="Conformité moyenne" value=${s.complianceAverage??"—"} hint=${s.grades.map(i=>`${i.grade} : ${i.count}`).join(" · ")} />
    </div>
    <div class="grid c2">
      <${b} title="Recettes fiscales par semaine (encaissées)"><${me} labels=${s.weeks.map(i=>xe(i.week))} format=${x} series=${[{label:"Impôts encaissés",values:s.weeks.map(i=>i.collected)}]} height=${200} /></${b}>
      <${b} title="CA et bénéfice déclarés"><${me} labels=${s.weeks.map(i=>xe(i.week))} format=${x} series=${[{label:"CA",values:s.weeks.map(i=>i.revenue)},{label:"Bénéfice",values:s.weeks.map(i=>i.before)}]} height=${200} /></${b}>
      <${b} title="Taux de déclaration à l'heure"><${me} labels=${s.weeks.map(i=>xe(i.week))} format=${yi} series=${[{label:"À l'heure",values:s.weeks.map(i=>On(i.onTimeRate))}]} height=${180} /></${b}>
      <${b} title="Solde de la trésorerie"><${me} labels=${s.treasury.history.map(i=>xe(i.week))} format=${x} zero=${!1} series=${[{label:"Solde",values:s.treasury.history.map(i=>On(i.balance))}]} height=${180} /></${b}>
      <${b} title="Répartition du CA par secteur"><${Vt} items=${s.bySector.slice(0,6).map(i=>({label:i.key,value:i.revenue}))} format=${x} /></${b}>
      <${b} title="Répartition du CA par statut"><${Vt} items=${s.byStatut.slice(0,6).map(i=>({label:i.key,value:i.revenue}))} format=${x} /></${b}>
      <${b} title="Subventions versées vs impôts encaissés"><${Qe} format=${x} items=${[{label:"Impôts encaissés (période)",value:s.subsidies.taxesCollected},{label:"Subventions versées (cumul)",value:s.subsidies.paid}]} /></${b}>
      <${b} title="Principaux impayés"><${Qe} format=${x} items=${s.unpaid.debtors.map(i=>({label:i.label,value:i.amount,color:"var(--bad)"}))} /></${b}>
    </div>
    <div class="grid c2">
      ${[["Classement CA",s.rankings.revenue,i=>x(i.revenue)],["Classement marge",s.rankings.margin,i=>ge(i.margin)],["Classement impôt",s.rankings.tax,i=>x(i.tax)]].map(([i,o,c])=>t`
        <${b} title=${i} flush><${P} rows=${o} rowKey="job" onRow=${u=>n(u.job)} columns=${[{key:"label",label:"Entreprise"},{key:"v",label:"Valeur",num:!0,render:c}]} /></${b}>`)}
      <${b} title="Conformité — entreprises prioritaires" flush><${P} rows=${s.rankings.compliance} rowKey="job" onRow=${i=>n(i.job)} columns=${[{key:"label",label:"Entreprise"},{key:"score",label:"Indice",num:!0},{key:"grade",label:"Note",render:i=>t`<${Pn} grade=${i.grade} />`}]} /></${b}>
    </div>
    <${b} title="Détail par secteur" flush><${P} rows=${s.bySector} rowKey="key" columns=${[{key:"key",label:"Secteur"},{key:"companies",label:"Entreprises",num:!0},{key:"revenue",label:"CA",num:!0,render:i=>x(i.revenue)},{key:"before",label:"Bénéfice",num:!0,render:i=>x(i.before)},{key:"margin",label:"Marge",num:!0,render:i=>ge(i.margin)},{key:"tax",label:"Impôt",num:!0,render:i=>x(i.tax)}]} /></${b}>
  </div>`}</${_}>`}function jr({job:e,setJob:n,n:a}){let s=T("analyzer.companies",{},[]),i=T(e?"analyzer.stats.company":null,{job:e,weeks:a},[e,a]);return t`<div class="col" style="gap:12px">
    <${R} value=${e||""} placeholder="Choisir une entreprise…" style="min-width:260px;width:auto" options=${(s.data||[]).map(o=>({value:o.job,label:o.label}))} onChange=${o=>n(o.currentTarget.value)} />
    ${e?t`<${_} state=${i}>${o=>t`<${hi} s=${o} full />`}</${_}>`:t`<${B} text="Sélectionnez une entreprise." icon="chart" />`}
  </div>`}function hi({s:e,full:n=!1}){let a=e.weeks.map(c=>xe(c.week)),s=c=>e.weeks.map(u=>On(u[c])),i=e.totals,o=e.evolution||{};return t`<div class="col" style="gap:12px">
    <div class="grid c4">
      <${L} label="Chiffre d'affaires" value=${x(i.revenue)} delta=${o.revenue!==void 0&&o.revenue!==null?{text:`${vi(o.revenue)} sur 1 sem.`,tone:o.revenue>=0?"ok":"bad"}:null} />
      <${L} label="Bénéfice avant don" value=${x(i.before)} hint=${`marge ${ge(i.margin)}`} />
      <${L} label="Impôt" value=${x(i.tax)} hint=${`taux effectif ${ge(i.effectiveRate)}`} />
      <${L} label="Charges / CA" value=${ge(i.chargesRatio)} hint=${`non déductibles ${x(i.nondeductible)}`} />
    </div>
    <${b} title="Évolution hebdomadaire"><${me} labels=${a} format=${x} series=${[{label:"CA",values:s("revenue")},{label:"Charges",values:s("charges")},{label:"Bénéfice",values:s("before")},{label:"Impôt",values:s("tax")}]} /></${b}>
    <div class="grid c2">
      <${b} title="Ratios"><${me} labels=${a} format=${yi} zero=${!1} series=${[{label:"Marge",values:s("margin")},{label:"Charges / CA",values:s("chargesRatio")},{label:"Taux effectif",values:s("effectiveRate")}]} height=${190} /></${b}>
      <${b} title="Synthèse"><${te} items=${[["Dons",x(i.donation)],["Bénéfice imposable",x(i.taxable)],["Majorations",x(i.surcharge)],["CA moyen / sem.",`${x(e.averages.revenue)} (σ ${x(e.averages.revenueSd)})`],["Bénéfice moyen / sem.",`${x(e.averages.before)} (σ ${x(e.averages.beforeSd)})`],["Employés",e.employees??"—"],["CA / employé / sem.",x(e.revenuePerEmployee)],["Solde du compte société",x(e.balance)],["Déclarations à l'heure",ge(e.punctuality.declaredOnTime)],["Paiements à l'heure",ge(e.punctuality.paidOnTime)],["Semaines majorées",e.punctuality.surcharges],["Déclarations",`${e.punctuality.declared} / ${e.punctuality.expected}`]]} /></${b}>
    </div>
    ${n&&e.sectorCompare?t`<${b} title=${`Comparaison au secteur « ${e.sectorCompare.sector} » (${e.sectorCompare.companies} entreprises)`}>
      <${te} items=${[["Rang CA dans le secteur",`${e.sectorCompare.rankRevenue} / ${e.sectorCompare.companies}`],["Rang marge dans le secteur",e.sectorCompare.rankMargin?`${e.sectorCompare.rankMargin} / ${e.sectorCompare.companies}`:"—"],["Rang CA global",`${e.rankRevenueGlobal} / ${e.companiesGlobal}`],["Marge : médiane (Q1 – Q3)",`${ge(e.sectorCompare.marginMedian)} (${ge(e.sectorCompare.marginQ1)} – ${ge(e.sectorCompare.marginQ3)})`],["CA : médiane (Q1 – Q3)",`${x(e.sectorCompare.revenueMedian)} (${x(e.sectorCompare.revenueQ1)} – ${x(e.sectorCompare.revenueQ3)})`]]} />
    </${b}>`:null}
    ${e.compliance?t`<${Lr} c=${e.compliance} />`:null}
    <${b} title="Détail par semaine" flush><${P} rows=${e.weeks} rowKey="week" maxHeight=${320} columns=${[{key:"week",label:"Semaine",render:c=>`du ${U(c.week)}`},{key:"revenue",label:"CA",num:!0,render:c=>c.declared?c.missing?t`<${k} tone="bad">Non déclarée</${k}>`:x(c.revenue):"—"},{key:"charges",label:"Charges",num:!0,render:c=>x(c.charges)},{key:"before",label:"Bénéfice",num:!0,render:c=>x(c.before)},{key:"margin",label:"Marge",num:!0,render:c=>ge(c.margin)},{key:"tax",label:"Impôt",num:!0,render:c=>x(c.tax)},{key:"p",label:"Ponctualité",render:c=>c.declared?t`<span class="row" style="gap:4px"><${k} tone=${c.declaredOnTime?"ok":"warn"}>${c.declaredOnTime?"Déclarée à temps":"En retard"}</${k}>${c.status==="paid"?t`<${k} tone=${c.paidOnTime?"ok":"warn"}>${c.paidOnTime?"Payée":"Payée en retard"}</${k}>`:t`<${k}>Non payée</${k}>`}</span>`:"—"}]} /></${b}>
  </div>`}function Lr({c:e}){return t`<${b} title="Indice de conformité">
    <div class="row wrap" style="gap:18px;align-items:flex-start">
      <div class="col" style="align-items:center;gap:4px"><${Ut} value=${e.score} /><${Pn} grade=${e.grade} label=${e.label} /></div>
      <div class="col grow" style="gap:4px;font-size:12.5px;min-width:220px">
        ${e.why&&e.why.length?e.why.map(n=>t`<div><span class="num bad">${n.pts}</span> ${n.text}</div>`):t`<span class="ok">Aucun manquement relevé.</span>`}
      </div>
    </div>
  </${b}>`}function Nr({onCompany:e}){let n=T("analyzer.compliance.list",{},[]);return t`<${b} flush><${_} state=${n}>${a=>t`<${P} rows=${a} rowKey="job" maxHeight=${520} onRow=${s=>e(s.job)} columns=${[{key:"label",label:"Entreprise"},{key:"score",label:"Indice",num:!0},{key:"grade",label:"Note",render:s=>t`<${Pn} grade=${s.grade} label=${s.gradeLabel} />`},{key:"issues",label:"Manquements",num:!0},{key:"openNotices",label:"Mises en demeure",num:!0},{key:"unpaidFines",label:"Amendes impayées",num:!0,render:s=>x(s.unpaidFines)},{key:"book",label:"Comptabilité",render:s=>s.book?t`<${k} tone="ok">Transmise</${k}>`:t`<${k} tone="warn">Absente</${k}>`}]} />`}</${_}></${b}>`}function ki({params:e={}}){let[n,a]=h(e.job?"company":"global"),[s,i]=h(e.job||""),[o,c]=h(12),[u,$]=j(),l=v=>{i(v),a("company")};return t`<${z} title="Statistiques" sub="Chiffres déclarés, fiscalité, ponctualité et conformité des entreprises."
    actions=${t`<${Qt} value=${o} onChange=${c} /><${p} icon="download" busy=${$} onClick=${async()=>{let v=await u(()=>C("analyzer.stats.csv",n==="company"&&s?{scope:"company",job:s,weeks:o}:{scope:"global",weeks:o}));v&&qn(v)}}>Export CSV</${p}>`}>
    <${Q} tabs=${[{id:"global",label:"Vue globale"},{id:"company",label:"Par entreprise"},{id:"compliance",label:"Conformité"}]} value=${n} onChange=${a} />
    <div style="height:12px"></div>
    ${n==="global"?t`<${Er} n=${o} onCompany=${l} />`:null}
    ${n==="company"?t`<${jr} job=${s} setJob=${i} n=${o} />`:null}
    ${n==="compliance"?t`<${Nr} onCompany=${l} />`:null}
  </${z}>`}function xi(){let e=T("analyzer.business.dashboard",{},[]);return t`<${_} state=${e}>${n=>t`<${z} title=${`Tableau de bord — ${n.label}`} sub="Vos chiffres déclarés sur les 12 dernières semaines et votre indice de conformité.">
    <${hi} s=${n} />
  </${z}>`}</${_}>`}function wi({open:e}){let n=T("analyzer.gov.dashboard",{},[]);return t`<${_} state=${n}>${a=>t`<${z} title="Tableau de bord du Gouvernement" sub="Finances publiques et santé des entreprises (12 semaines).">
    <div class="col" style="gap:12px">
      <div class="grid c4">
        <${L} label="Trésorerie de l'État" value=${x(a.treasury.balance)} />
        <${L} label="Recettes fiscales" value=${x(a.totals.collected)} hint="encaissées sur la période" />
        <${L} label="Impayés" value=${x(a.unpaid.total)} tone=${a.unpaid.total?"bad":""} />
        <${L} label="Subventions versées" value=${x(a.subsidies.paid)} hint=${`${x(a.subsidies.weekly)} / semaine en cours`} />
        <${L} label="CA des entreprises" value=${x(a.totals.revenue)} hint=${`${a.totals.companies} entreprises`} />
        <${L} label="Déclarations à l'heure" value=${ge(a.totals.onTimeRate)} />
        <${L} label="Conformité moyenne" value=${a.complianceAverage??"—"} hint=${a.grades.map(s=>`${s.grade} : ${s.count}`).join(" · ")} />
        <${L} label="Marge moyenne" value=${ge(a.totals.margin)} />
      </div>
      <${b} title="Recettes fiscales encaissées par semaine"><${me} labels=${a.weeks.map(s=>xe(s.week))} format=${x} series=${[{label:"Impôts encaissés",values:a.weeks.map(s=>s.collected)}]} height=${190} /></${b}>
      ${a.summary?t`<div class="faint">Version résumée : détail complet sur le poste Orion OS ou le site.</div>`:t`<div class="grid c2">
        <${b} title="Solde de la trésorerie"><${me} labels=${a.treasury.history.map(s=>xe(s.week))} format=${x} zero=${!1} series=${[{label:"Solde",values:a.treasury.history.map(s=>On(s.balance))}]} height=${180} /></${b}>
        <${b} title="CA par secteur"><${Vt} items=${a.bySector.slice(0,6).map(s=>({label:s.key,value:s.revenue}))} format=${x} /></${b}>
        <${b} title="Principaux contributeurs (impôt)"><${Qe} format=${x} items=${a.rankings.tax.slice(0,8).map(s=>({label:s.label,value:s.tax}))} /></${b}>
        <${b} title="Principaux impayés"><${Qe} format=${x} items=${a.unpaid.debtors.slice(0,8).map(s=>({label:s.label,value:s.amount,color:"var(--bad)"}))} /></${b}>
      </div>`}
    </div>
  </${z}>`}</${_}>`}var Pr={active:["Active","ok"],expired:["Expirée",""],revoked:["Révoquée","bad"]},qr={pending:["En attente","warn"],granted:["Accordée","ok"],refused:["Refusée","bad"],cancelled:["Annulée",""]};function Br({request:e,defaults:n,onClose:a,onDone:s}){let i=T(e?null:"analyzer.grants.investigations",{},[]),[o,c]=h({investigationId:"",targetType:"business",targetId:"",hours:String(e?e.hours:n.defaultHours),reason:e?e.reason:"",note:""}),[u,$]=h(""),l=T(e?null:"analyzer.grants.targets",{type:o.targetType,q:u},[o.targetType,u]),[r,v]=j(),d=g=>y=>c({...o,[g]:y.currentTarget.value}),m=async()=>{let g=e?{requestId:e.id,hours:Number(o.hours),reason:o.reason,note:o.note}:{...o,hours:Number(o.hours)};await r(()=>C("analyzer.grants.issue",g),"Autorisation délivrée.")&&s()};return t`<${I} title=${e?`Accorder la demande de ${e.requester_name}`:"Délivrer une autorisation d'accès bancaire"} onClose=${a}
    footer=${t`<${p} onClick=${a}>Annuler</${p}><${p} kind="primary" busy=${v} disabled=${!o.reason.trim()||!e&&(!o.investigationId||!o.targetId)} onClick=${m}>Délivrer</${p}>`}>
    ${e?t`<${te} items=${[["Dossier",e.investigation_number],["Cible",e.target_label],["Demandeur",e.requester_name]]} />`:t`
      <${f} label="Dossier d'enquête (ouvert)"><${R} value=${o.investigationId} placeholder="Choisir…" options=${(i.data||[]).map(g=>({value:g.id,label:`${g.number} — ${g.title}${g.target_label?` (${g.target_label})`:""}`}))} onChange=${d("investigationId")} /></${f}>
      <${f} label="Type de cible"><${R} value=${o.targetType} options=${[{value:"business",label:"Entreprise"},{value:"person",label:"Personne"}]} onChange=${g=>c({...o,targetType:g.currentTarget.value,targetId:""})} /></${f}>
      <${f} label="Cible"><${ae} value=${u} onInput=${$} placeholder="Rechercher…" /><${R} value=${o.targetId} placeholder="Choisir…" options=${(l.data||[]).map(g=>({value:g.id,label:g.label}))} onChange=${d("targetId")} /></${f}>`}
    <${f} label=${`Durée (heures, ${n.maxHours} max.)`}><${S} type="number" min="1" max=${n.maxHours} value=${o.hours} onInput=${d("hours")} /></${f}>
    <${f} label="Motif / fondement"><${G} rows="3" value=${o.reason} onInput=${d("reason")} /></${f}>
    ${e?t`<${f} label="Note au demandeur (facultatif)"><${S} value=${o.note} onInput=${d("note")} /></${f}>`:null}
  </${I}>`}function _i(){let e=se(),n=!!e.role.judge,a=T("analyzer.grants.list",{},[]),[s,i]=h("requests"),[o,c]=h(null),[u,$]=h(!1),[l]=j(),r=async m=>{let g=await O("Refuser la demande",`${m.target_label} — dossier ${m.investigation_number}`,{danger:!0,okLabel:"Refuser",input:{label:"Motif du refus",required:!0}});g&&await l(()=>C("analyzer.grants.refuse",{id:m.id,note:g}),"Demande refusée.")&&a.reload()},v=async m=>{let g=await O("Révoquer l'autorisation",`${m.number} — ${m.target_label}`,{danger:!0,okLabel:"Révoquer",input:{label:"Motif (facultatif)"}});g!==null&&await l(()=>C("analyzer.grants.revoke",{id:m.id,reason:g}),"Autorisation révoquée.")&&a.reload()},d=async m=>{await O("Annuler la demande ?")&&await l(()=>C("analyzer.grants.cancel",{id:m.id}),"Demande annulée.")&&a.reload()};return t`<${z} title="Autorisations d'accès bancaire" sub=${n?"Délivrez ou révoquez l'accès aux mouvements bancaires d'une cible, pour un dossier d'enquête et une durée limitée.":"Suivi de vos demandes adressées aux juges."}
    actions=${n?t`<${p} kind="primary" icon="gavel" onClick=${()=>c({request:null})}>Délivrer une autorisation</${p}>`:e.device!=="tablet"?t`<${p} kind="primary" icon="gavel" onClick=${()=>$(!0)}>Nouvelle demande</${p}>`:null}>
    ${u?t`<${Ia} onClose=${()=>{$(!1),a.reload()}} />`:null}
    <${_} state=${a}>${m=>t`
      <${Q} tabs=${[{id:"requests",label:"Demandes",count:m.requests.filter(g=>g.status==="pending").length},{id:"grants",label:"Autorisations"}]} value=${s} onChange=${i} />
      <div style="height:10px"></div>
      ${s==="requests"?t`<${b} flush><${P} rows=${m.requests} maxHeight=${520} empty="Aucune demande." columns=${[{key:"created_at",label:"Date",render:g=>N(g.created_at),width:"120px"},{key:"target_label",label:"Cible",render:g=>t`<div><b>${g.target_label}</b></div><div class="faint" style="font-size:11.5px">${g.target_type==="business"?"Entreprise":"Personne"} · dossier ${g.investigation_number}</div>`},{key:"requester_name",label:"Demandeur"},{key:"hours",label:"Durée",num:!0,render:g=>`${g.hours} h`},{key:"reason",label:"Motif",render:g=>t`<span style="font-size:12.5px">${g.reason}</span>${g.decision_note?t`<div class="faint" style="font-size:11.5px">Décision : ${g.decision_note}</div>`:null}`},{key:"status",label:"Statut",render:g=>t`<${H} status=${g.status} map=${qr} />`},{key:"act",label:"",render:g=>g.status!=="pending"?null:n?t`<div class="row"><${p} size="sm" kind="primary" onClick=${()=>c({request:g})}>Accorder</${p}><${p} size="sm" kind="danger" onClick=${()=>r(g)}>Refuser</${p}></div>`:g.requester_identifier===e.role.identifier?t`<${p} size="sm" onClick=${()=>d(g)}>Annuler</${p}>`:null}]} /></${b}>`:t`<${b} flush><${P} rows=${m.grants} maxHeight=${520} empty="Aucune autorisation." columns=${[{key:"number",label:"N°",render:g=>t`<code class="mono">${g.number}</code>`},{key:"target_label",label:"Cible",render:g=>t`<div><b>${g.target_label}</b></div><div class="faint" style="font-size:11.5px">${g.target_type==="business"?"Entreprise":"Personne"} · dossier ${g.investigation_number||"—"}</div>`},{key:"judge_name",label:"Juge"},{key:"expires_at",label:"Jusqu'au",render:g=>N(g.expires_at)},{key:"state",label:"État",render:g=>t`<${H} status=${g.state} map=${Pr} />`},{key:"act",label:"",render:g=>n&&g.state==="active"?t`<${p} size="sm" kind="danger" onClick=${()=>v(g)}>Révoquer</${p}>`:null}]} /></${b}>`}
      ${o?t`<${Br} request=${o.request} defaults=${m} onClose=${()=>c(null)} onDone=${()=>{c(null),a.reload()}} />`:null}
    `}</${_}>
  </${z}>`}K({id:"mcca.analyzer",title:"Financial Analyzer",icon:"magnifier",group:"mcca",need:"mcca.analyzer",devices:["pc","web"],order:30,component:gi,size:[1180,760]});K({id:"mcca.stats",title:"Statistiques",icon:"chart",group:"mcca",need:"mcca.view",devices:["pc","web"],order:32,component:ki,size:[1180,760]});K({id:"business.dashboard",title:"Tableau de bord",icon:"trend",group:"business",need:"boss",order:5,component:xi,size:[1080,720]});K({id:"gov.dashboard",title:"Tableau de bord",icon:"seal",group:"gov",need:"governor",order:5,component:wi,size:[1080,720]});K({id:"justice.bankgrants",title:"Accès bancaires",icon:"bank",group:"justice",need:["judge","mcca.bank"],order:20,component:_i,size:[1e3,660]});var Xt={draft:["Brouillon",""],review:["En relecture","gold"],approved:["Approuvé","info"],signed:["Signé","ok"]},It={open:["Ouvert","info"],active:["En cours","gold"],transmitted:["Transmis DOJ","warn"],redress:["Redressement","warn"],closed:["Classé",""]},Vn={proposed:["Proposée","warn"],validated:["À payer","gold"],paying:["Paiement en cours","info"],paid:["Payée","ok"],cancelled:["Annulée",""]},Ea={open:["En cours","gold"],done:["Respectée","ok"],failed:["Non respectée","bad"]},ja={active:["Valide","ok"],suspended:["Suspendue","warn"],withdrawn:["Retirée","bad"],expired:["Expirée",""]},Zt={Conforme:"ok",Avertissement:"warn","Non conforme":"bad"},en={todo:["À faire","info"],doing:["En cours","gold"],done:["Terminée","ok"],cancelled:["Annulée",""]},Rt={low:["Basse",""],normal:["Normale","info"],high:["Haute","bad"]};function Un(e,n=!0){if(!e)return"";let a=new Date(Number(e)),s=o=>String(o).padStart(2,"0"),i=`${a.getFullYear()}-${s(a.getMonth()+1)}-${s(a.getDate())}`;return n?`${i}T${s(a.getHours())}:${s(a.getMinutes())}`:i}function Ce({value:e,onChange:n,placeholder:a="Choisir une entreprise…",required:s}){let o=(T("jobs.list",{},[]).data||[]).map(c=>({value:c.name,label:c.label||c.name}));return t`<${R} value=${e||""} required=${s} placeholder=${a} options=${o} onChange=${c=>n(c.currentTarget.value)} />`}var Ra=null;function La(){let[e,n]=h(Ra||[]);return V(()=>{Ra||C("mcca.agents").then(a=>{Ra=a,n(a)}).catch(()=>{})},[]),e}function lt({value:e,onChange:n,placeholder:a="— Aucun —",exclude:s=[]}){let i=La();return t`<${R} value=${e||""} placeholder=${a} options=${i.filter(o=>!s.includes(o.identifier)).map(o=>({value:o.identifier,label:`${o.name}${o.grade?" — "+o.grade:""}`}))}
    onChange=${o=>n(o.currentTarget.value)} />`}function tn({value:e,label:n,onChange:a}){let[s,i]=h(""),[o,c]=h([]);return V(()=>{if(s.length<2){c([]);return}let u=setTimeout(()=>C("people.search",{q:s}).then(c).catch(()=>c([])),250);return()=>clearTimeout(u)},[s]),e?t`<div class="row"><${k} tone="info">${n||e}</${k}><${p} size="sm" kind="ghost" icon="x" onClick=${()=>a(null)} /></div>`:t`<div style="position:relative"><input class="input" placeholder="Nom, prénom ou téléphone…" value=${s} onInput=${u=>i(u.currentTarget.value)} />
    ${o.length?t`<div class="card" style="position:absolute;left:0;right:0;top:38px;z-index:50;padding:4px;max-height:220px;overflow:auto">
      ${o.map(u=>t`<div class="list"><div class="item" onClick=${()=>{a({identifier:u.identifier,name:u.name}),i(""),c([])}}>${u.name} <span class="faint">${u.job||""}</span></div></div>`)}</div>`:null}</div>`}function Ci({html:e,title:n="Aperçu imprimable",onClose:a}){let s=be(null);return t`<${I} wide title=${n} onClose=${a} footer=${t`<${p} onClick=${a}>Fermer</${p}>
    <${p} kind="primary" icon="print" onClick=${()=>{try{s.current.contentWindow.focus(),s.current.contentWindow.print()}catch{ve("Impression indisponible ici.","bad")}}}>Imprimer</${p}>`}>
    <iframe ref=${s} srcdoc=${e} sandbox="allow-modals allow-same-origin" style="width:100%;height:65vh;border:0;border-radius:6px;background:#e7e9ee"></iframe>
  </${I}>`}function Ai(e,n,a="application/pdf"){let s=atob(e),i=new Uint8Array(s.length);for(let u=0;u<s.length;u++)i[u]=s.charCodeAt(u);let o=URL.createObjectURL(new Blob([i],{type:a})),c=document.createElement("a");c.href=o,c.download=n,document.body.appendChild(c),c.click(),c.remove(),setTimeout(()=>URL.revokeObjectURL(o),5e3)}var Na=({markup:e})=>e?t`<div dangerouslySetInnerHTML=${{__html:e}}></div>`:t`<${B} text="Aucun aperçu." />`;function Hn({items:e,value:n,onChange:a}){return t`<div class="row wrap" style="gap:6px">${e.map(([s,i])=>t`<${p} size="sm" kind=${n===s?"primary":""} onClick=${()=>a(s)}>${i}</${p}>`)}</div>`}var Ti=({d:e,open:n})=>t`<div class="item row between" style="cursor:pointer" onClick=${()=>e.app&&n&&n(e.app,{id:e.id})}>
  <div><b>${e.title}</b><div class="muted" style="font-size:12px">${e.sub||""}</div></div>
  <div class="row">${e.late?t`<${k} tone="bad">En retard</${k}>`:null}<span class="muted">${N(e.at)}</span></div></div>`;function Si({open:e}){let n=T("mcca.home",{},[]);return t`<${_} state=${n}>${a=>t`<${z} title=${`Bonjour ${a.name}`} sub=${a.grade||"M.C.C.A"}>
    <div class="grid c4">
      <${L} label="Dossiers en attente" value=${a.waitingCases} />
      <${L} label="Tickets entreprises" value=${a.waitingTickets} />
      <${L} label="Subventions à instruire" value=${a.subsidies} />
      <${L} label="Encaissé (30 j)" value=${x(a.stats.collected30)} tone="ok" />
      <${L} label="Mises en demeure en cours" value=${a.stats.notices} />
      <${L} label="Amendes impayées" value=${a.stats.unpaid} tone=${a.stats.unpaid?"warn":""} />
      <${L} label="Amendes à valider" value=${a.stats.proposed} />
      <${L} label="Contrôles (30 j)" value=${a.stats.controls30} />
    </div>
    <div class="grid c2" style="margin-top:12px">
      <${b} title="Aujourd'hui" actions=${t`<${p} size="sm" onClick=${()=>e("mcca.agenda")}>Agenda</${p}>`}>
        ${a.today.length?t`<div class="list">${a.today.map(s=>t`<${Ti} d=${s} open=${e} />`)}</div>`:t`<${B} text="Rien d'urgent aujourd'hui." />`}
      </${b}>
      <${b} title="Mes tâches">
        ${a.tasks&&a.tasks.length?t`<div class="list">${a.tasks.map(s=>t`<div class="item row between"><span>${s.title}</span><${H} status=${s.status} map=${en} /></div>`)}</div>`:t`<${B} text="Aucune tâche." />`}
      </${b}>
      <${b} title="Rédaction">
        <div class="row wrap"><${k} tone="info">${a.drafts} brouillon(s)</${k}><${k} tone="gold">${a.toSign} à signer</${k}><${k}>${a.toReview.length} à relire</${k}>
        <${p} size="sm" onClick=${()=>e("mcca.reports")}>Ouvrir</${p}></div>
      </${b}>
      <${b} title="Notes épinglées">
        ${a.notes&&a.notes.length?t`<div class="list">${a.notes.map(s=>t`<div class="item">${s.body}</div>`)}</div>`:t`<${B} text="Aucune note." />`}
      </${b}>
    </div>
  </${z}>`}</${_}>`}function Fr({ev:e,onClose:n,onSaved:a}){let[s,i]=h({kind:"event",title:"",details:"",job:"",startsAt:Un(Date.now()+36e5),endsAt:"",...e||{}}),[o,c]=j(),u=l=>r=>i({...s,[l]:r.currentTarget?r.currentTarget.value:r});return t`<${I} title="Événement" onClose=${n} footer=${t`<${p} kind="primary" busy=${c} onClick=${()=>o(()=>C("mcca.agenda.save",{...s,startsAt:new Date(s.startsAt).getTime(),endsAt:s.endsAt?new Date(s.endsAt).getTime():null}),"Événement enregistré.").then(l=>l&&a())}>Enregistrer</${p}>`}>
    <${f} label="Titre"><${S} value=${s.title} onInput=${u("title")} /></${f}>
    <div class="grid c2"><${f} label="Début"><${S} type="datetime-local" value=${s.startsAt} onInput=${u("startsAt")} /></${f}>
    <${f} label="Fin"><${S} type="datetime-local" value=${s.endsAt} onInput=${u("endsAt")} /></${f}></div>
    <${f} label="Entreprise (optionnel)"><${Ce} value=${s.job} onChange=${u("job")} placeholder="— Aucune —" /></${f}>
    <${f} label="Détails"><${G} value=${s.details} onInput=${u("details")} /></${f}>
  </${I}>`}function Or({onClose:e,onSaved:n}){let[a,s]=h({title:"",details:"",priority:"normal",assignee:"",dueAt:""}),[i,o]=j(),c=$=>l=>s({...a,[$]:l&&l.currentTarget?l.currentTarget.value:l});return t`<${I} title="Nouvelle tâche" onClose=${e} footer=${t`<${p} kind="primary" busy=${o} onClick=${()=>i(()=>C("mcca.tasks.save",{...a,dueAt:a.dueAt?new Date(a.dueAt).getTime():null,assignee:a.assignee||void 0}),"Tâche créée.").then($=>$&&n())}>Créer</${p}>`}>
    <${f} label="Titre"><${S} value=${a.title} onInput=${c("title")} /></${f}>
    <div class="grid c2"><${f} label="Échéance"><${S} type="datetime-local" value=${a.dueAt} onInput=${c("dueAt")} /></${f}>
    <${f} label="Priorité"><${R} value=${a.priority} onChange=${c("priority")} options=${Object.entries(Rt).map(([$,[l]])=>({value:$,label:l}))} /></${f}></div>
    <${f} label="Assigner à"><${lt} value=${a.assignee} onChange=${c("assignee")} /></${f}>
    <${f} label="Détails"><${G} value=${a.details} onInput=${c("details")} /></${f}>
  </${I}>`}function Mi({open:e}){let n=se(),a=n&&n.device==="tablet",s=T(a?"mcca.agenda.today":"mcca.agenda.list",{},[]),[i,o]=h(null),[c]=j(),u=(l,r)=>c(()=>C("mcca.tasks.status",{id:l.id,status:r})).then(s.reload),$=async l=>{await O("Supprimer cet événement ?","",{danger:!0})&&c(()=>C("mcca.agenda.delete",{id:l.id}),"Supprimé.").then(s.reload)};return t`<${z} title="Agenda" sub="Échéances automatiques, rendez-vous et tâches"
    actions=${a?null:t`<${p} icon="plus" onClick=${()=>o("event")}>Événement</${p}><${p} icon="plus" onClick=${()=>o("task")}>Tâche</${p}>`}>
    <${_} state=${s}>${l=>t`<div class="grid c2">
      <${b} title="Échéances">${l.deadlines&&l.deadlines.length?t`<div class="list">${l.deadlines.map(r=>t`<${Ti} d=${r} open=${e} />`)}</div>`:t`<${B} text="Aucune échéance." />`}</${b}>
      <${b} title="Événements">${l.events&&l.events.length?t`<div class="list">${l.events.map(r=>t`<div class="item row between">
        <div><b>${r.title}</b><div class="muted" style="font-size:12px">${N(r.starts_at)}${r.job_label?` — ${r.job_label}`:""}</div></div>
        ${a?null:t`<${p} size="sm" kind="ghost" onClick=${()=>$(r)}>Suppr.</${p}>`}</div>`)}</div>`:t`<${B} text="Aucun événement." />`}</${b}>
      <${b} title="Tâches">${l.tasks&&l.tasks.length?t`<div class="list">${l.tasks.map(r=>t`<div class="item row between">
        <div><b>${r.title}</b> <${H} status=${r.priority} map=${Rt} /><div class="muted" style="font-size:12px">${r.due_at?`Échéance ${N(r.due_at)}`:""}${r.assignee_name?` — ${r.assignee_name}`:""}</div></div>
        <${R} value=${r.status} onChange=${v=>u(r,v.currentTarget.value)} options=${Object.entries(en).map(([v,[d]])=>({value:v,label:d}))} /></div>`)}</div>`:t`<${B} text="Aucune tâche." />`}</${b}>
    </div>`}</${_}>
    ${i==="event"?t`<${Fr} onClose=${()=>o(null)} onSaved=${()=>{o(null),s.reload()}} />`:null}
    ${i==="task"?t`<${Or} onClose=${()=>o(null)} onSaved=${()=>{o(null),s.reload()}} />`:null}
  </${z}>`}function Pa({citizen:e=!1}){let[n,a]=h(""),s=T(e?"citizen.laws":"mcca.legal",{q:n},[n]);return t`<${z} title="Référence légale" sub="Textes, manquements, infractions et barèmes">
    <${ae} value=${n} onInput=${a} placeholder="Article, mot-clé…" />
    <div style="height:10px"></div>
    <${_} state=${s}>${i=>t`<div class="col">
      ${i.legal&&i.legal.length?t`<${b} title="Textes">${i.legal.map(o=>t`<div style="margin-bottom:8px"><b class="gold">${o.article}</b> — ${o.text}</div>`)}</${b}>`:null}
      ${i.manquements&&i.manquements.length?t`<${b} title="Manquements"><${P} columns=${[{key:"article",label:"Article"},{key:"label",label:"Manquement"},{key:"sanction",label:"Sanction"}]} rows=${i.manquements} rowKey="article" /></${b}>`:null}
      ${i.offences&&i.offences.length?t`<${b} title="Infractions"><${P} columns=${[{key:"label",label:"Infraction"},{key:"class",label:"Classe"},{key:"min",label:"Min",num:!0,render:o=>x(o.min)},{key:"max",label:"Max",num:!0,render:o=>x(o.max)}]} rows=${i.offences} rowKey="label" /></${b}>`:null}
      ${i.fraud&&i.fraud.length?t`<${b} title="Niveaux de fraude"><${P} columns=${[{key:"label",label:"Niveau"},{key:"rate",label:"Taux",num:!0,render:o=>`${o.rate} %`},{key:"description",label:"Description"}]} rows=${i.fraud} rowKey="label" /></${b}>`:null}
    </div>`}</${_}>
  </${z}>`}var zi=()=>t`<${Pa} citizen=${!0} />`;function Di(){let e=T("mcca.budget.list",{},[]),[n,a]=h(null),[s,i]=j(),o=se(),c=(r,v,d)=>(r.items||[]).filter(m=>m.kind===v).reduce((m,g)=>m+(Number(g[d])||0),0),u=()=>s(()=>C("mcca.budget.save",n),"Budget enregistré.").then(r=>{r&&(a(null),e.reload())}),$=async r=>{await O(`Supprimer « ${r.label} » ?`,"",{danger:!0})&&s(()=>C("mcca.budget.delete",{id:r.id}),"Supprimé.").then(e.reload)},l=(r,v,d)=>a({...n,items:n.items.map((m,g)=>g===r?{...m,[v]:v==="label"||v==="kind"?d:Number(d)||0}:m)});return t`<${_} state=${e}>${r=>t`<${z} title="Budget de l'État" sub=${`Trésorerie actuelle : ${r.treasury===null||r.treasury===void 0?"—":x(r.treasury)}`}
    actions=${t`<${p} icon="plus" onClick=${()=>a({label:"",start:new Date().toISOString().slice(0,10),opening:r.treasury||0,items:(r.template&&r.template.items||[]).map(v=>({planned:0,actual:0,...v})),misc:[],status:"open"})}>Nouvelle période</${p}>`}>
    <${P} columns=${[{key:"label",label:"Période"},{key:"start_date",label:"Du"},{key:"end_date",label:"Au"},{key:"rec",label:"Recettes réalisées",num:!0,render:v=>x(c(v,"Recette","actual"))},{key:"dep",label:"Dépenses réalisées",num:!0,render:v=>x(c(v,"Dépense","actual"))},{key:"status",label:"État",render:v=>t`<${k} tone=${v.status==="open"?"gold":""}>${v.status==="open"?"Ouverte":"Clôturée"}</${k}>`},{key:"x",label:"",render:v=>t`<div class="row"><${p} size="sm" onClick=${d=>{d.stopPropagation(),a({id:v.id,label:v.label,start:v.start_date,end:v.end_date,opening:v.opening,items:v.items||[],misc:v.misc||[],status:v.status})}}>Modifier</${p}>
        ${ie(o.role,["mcca.manage","governor"])?t`<${p} size="sm" kind="ghost" onClick=${d=>{d.stopPropagation(),$(v)}}>Suppr.</${p}>`:null}</div>`}]} rows=${r.list} empty="Aucune période budgétaire." />
    ${n?t`<${I} wide title=${n.id?"Modifier la période":"Nouvelle période"} onClose=${()=>a(null)} footer=${t`<${p} kind="primary" busy=${i} onClick=${u}>Enregistrer</${p}>`}>
      <div class="grid c4">
        <${f} label="Nom"><${S} value=${n.label} onInput=${v=>a({...n,label:v.currentTarget.value})} /></${f}>
        <${f} label="Début"><${S} type="date" value=${n.start} onInput=${v=>a({...n,start:v.currentTarget.value})} /></${f}>
        <${f} label="Solde d'ouverture"><${S} type="number" value=${n.opening} onInput=${v=>a({...n,opening:Number(v.currentTarget.value)||0})} /></${f}>
        <${f} label="État"><${R} value=${n.status} onChange=${v=>a({...n,status:v.currentTarget.value})} options=${[{value:"open",label:"Ouverte"},{value:"closed",label:"Clôturée"}]} /></${f}>
      </div>
      <table class="table"><thead><tr><th>Ligne</th><th>Type</th><th class="num">Prévu</th><th class="num">Réalisé</th><th></th></tr></thead><tbody>
        ${n.items.map((v,d)=>t`<tr>
          <td><${S} value=${v.label} onInput=${m=>l(d,"label",m.currentTarget.value)} /></td>
          <td><${R} value=${v.kind} onChange=${m=>l(d,"kind",m.currentTarget.value)} options=${["Recette","Dépense"]} /></td>
          <td><${S} type="number" value=${v.planned} onInput=${m=>l(d,"planned",m.currentTarget.value)} /></td>
          <td><${S} type="number" value=${v.actual} onInput=${m=>l(d,"actual",m.currentTarget.value)} /></td>
          <td><${p} size="sm" kind="ghost" onClick=${()=>a({...n,items:n.items.filter((m,g)=>g!==d)})}>×</${p}></td></tr>`)}
      </tbody></table>
      <${p} size="sm" onClick=${()=>a({...n,items:[...n.items,{label:"",kind:"Dépense",planned:0,actual:0}]})}>Ajouter une ligne</${p}>
    </${I}>`:null}
  </${z}>`}</${_}>`}var Vr={company:"Entreprise",person:"Personne",investigation:"Enquête",case:"Dossier",ticket:"Ticket"};function qa({refType:e,refId:n,onSaved:a,field:s=!1,compact:i=!1}){let[o,c]=h(""),[u,$]=h(!1),[l,r]=h(!1),[v,d]=j(),m=La(),g=/@([a-z0-9._-]*)$/i.exec(o),y=g?m.filter(A=>A.handle&&(A.handle.startsWith(g[1].toLowerCase())||A.name.toLowerCase().includes(g[1].toLowerCase()))).slice(0,6):[],w=()=>v(()=>C("mcca.notes.create",{body:o,refType:e||void 0,refId:n||void 0,visibility:u?"private":"service",pinned:l,field:s}),"Note enregistrée.").then(A=>{A&&(c(""),r(!1),a&&a(A))});return t`<div class="col" style="margin-bottom:12px;position:relative">
    <${G} value=${o} style=${i?"min-height:70px":""} placeholder="Votre note… (@identifiant pour mentionner un collègue)" onInput=${A=>c(A.currentTarget.value)} />
    ${y.length?t`<div class="card" style="padding:4px;position:absolute;top:92px;left:0;z-index:20;min-width:260px">${y.map(A=>t`<div class="list"><div class="item" onClick=${()=>c(o.replace(/@([a-z0-9._-]*)$/i,"@"+A.handle+" "))}>
      <b>@${A.handle}</b> <span class="muted">${A.name}</span></div></div>`)}</div>`:null}
    <div class="row between wrap">
      <div class="row wrap"><${ee} label="Privée (moi seul)" checked=${u} onChange=${$} /><${ee} label="Épingler" checked=${l} onChange=${r} /></div>
      <${p} kind="primary" icon="check" busy=${d} disabled=${!o.trim()} onClick=${w}>Enregistrer</${p}>
    </div>
  </div>`}var Ur=e=>String(e).split(/(@[a-z0-9][a-z0-9._-]+)/gi).map((n,a)=>a%2?t`<b class="gold">${n}</b>`:n);function Gn({notes:e,onChange:n,showRef:a=!1}){let[s]=j(),i=se();return!e||!e.length?t`<${B} text="Aucune note." icon="note" />`:t`<div class="col">${e.map(o=>t`<div class="card" style=${`padding:10px 12px;${o.pinned?"border-color:var(--gold)":""}`}>
    <div class="row between"><div class="row wrap" style="gap:6px;font-size:12px">
      ${o.pinned?t`<${k} tone="gold">Épinglée</${k}>`:null}${o.visibility==="private"?t`<${k}>Privée</${k}>`:null}${o.field?t`<${k} tone="info">Terrain</${k}>`:null}
      ${a&&o.ref_type?t`<${k} tone="info">${Vr[o.ref_type]||o.ref_type} · ${o.ref_label||""}</${k}>`:null}
      <b>${o.author_name}</b><span class="faint">${$e(o.created_at)}</span></div>
      <div class="row" style="gap:2px">
        ${o.visibility==="service"||o.author_identifier===i.role.identifier?t`<${p} size="sm" kind="ghost" icon="pin" title=${o.pinned?"Désépingler":"Épingler"} onClick=${()=>s(()=>C("mcca.notes.update",{id:o.id,pinned:!o.pinned})).then(n)} />`:null}
        ${o.author_identifier===i.role.identifier?t`<${p} size="sm" kind="ghost" icon="trash" onClick=${async()=>{await O("Supprimer cette note ?","",{danger:!0,okLabel:"Supprimer"})&&s(()=>C("mcca.notes.delete",{id:o.id}),"Note supprimée.").then(n)}} />`:null}
      </div></div>
    <div style="white-space:pre-wrap;margin-top:4px">${Ur(o.body)}</div>
  </div>`)}</div>`}function Ii({params:e={}}){let a=se().device==="tablet",[s,i]=h(a?"field":"all"),[o,c]=h(""),[u,$]=h({type:"",job:"",person:null}),l=u.type||void 0,r=u.type==="company"?u.job:u.type==="person"?u.person&&u.person.identifier:void 0,v=T("mcca.notes.list",{q:o,scope:s==="all"?void 0:s,refType:r?l:void 0,refId:r},[s,o,l,r]),d=T(e.id?"mcca.notes.get":null,{id:e.id},[e.id]);return V(()=>{e.id&&i("all")},[e.id]),t`<${z} title=${a?"Notes de terrain":"Notes"} sub=${a?"Quick Field Notes — saisie rapide sur le terrain.":"Notes de service, épinglées, mentions et recherche plein texte."}
    actions=${t`<${ae} value=${o} onInput=${c} placeholder="Rechercher dans les notes…" />`}>
    ${d.data?t`<${b} title="Note mentionnée"><${Gn} notes=${[d.data]} showRef onChange=${d.reload} /></${b}>`:null}
    <${b} title="Nouvelle note">
      ${a?null:t`<div class="grid c2" style="margin-bottom:8px">
        <${f} label="Rattacher à"><${R} value=${u.type} placeholder="— Note libre —" onChange=${m=>$({type:m.currentTarget.value,job:"",person:null})}
          options=${[{value:"company",label:"Une entreprise"},{value:"person",label:"Une personne"}]} /></${f}>
        ${u.type==="company"?t`<${f} label="Entreprise"><${Ce} value=${u.job} onChange=${m=>$({...u,job:m})} /></${f}>`:null}
        ${u.type==="person"?t`<${f} label="Personne"><${tn} value=${u.person&&u.person.identifier} label=${u.person&&u.person.name} onChange=${m=>$({...u,person:m})} /></${f}>`:null}
      </div>`}
      <${qa} refType=${r?l:void 0} refId=${r} field=${a} compact=${a} onSaved=${v.reload} />
    </${b}>
    <${Hn} value=${s} onChange=${i} items=${a?[["field","Terrain"],["mine","Mes notes"],["pinned","Épinglées"]]:[["all","Toutes"],["mine","Mes notes"],["mentions","Mes mentions"],["pinned","Épinglées"],["field","Terrain"],["private","Privées"]]} />
    <${_} state=${v}>${m=>t`<${Gn} notes=${m} showRef onChange=${v.reload} />`}</${_}>
  </${z}>`}function Ri({params:e={},open:n}){let[a,s]=h(e.id||null),[i,o]=h("open"),[c,u]=h(""),[$,l]=h(!1);V(()=>{e.id&&s(e.id)},[e.id,e._t]);let r=T(a?null:"mcca.investigations.list",{q:c,mine:i==="mine",all:i==="all"},[i,c,a]);return a?t`<${Kr} id=${a} open=${n} onBack=${()=>s(null)} />`:t`<${z} title="Enquêtes" sub="Dossiers d'enquête du pôle finance — chaque consultation est journalisée."
    actions=${t`<${ae} value=${c} onInput=${u} placeholder="Numéro, titre, cible…" /><${p} kind="primary" icon="plus" onClick=${()=>l(!0)}>Ouvrir une enquête</${p}>`}>
    <${Hn} value=${i} onChange=${o} items=${[["open","En cours"],["mine","Mes dossiers"],["all","Tous (y compris classés)"]]} />
    <${b} flush><${_} state=${r}>${v=>t`<${P} rows=${v} onRow=${d=>s(d.id)} empty="Aucun dossier." maxHeight=${560} columns=${[{key:"number",label:"Numéro",render:d=>t`<span class="mono">${d.number}</span>`,width:"120px"},{key:"title",label:"Dossier",render:d=>t`<div>${d.confidential?t`<span title="Confidentiel" class="gold">🔒 </span>`:null}${d.title}</div><div class="faint" style="font-size:11.5px">${d.target_label||"Sans cible"}</div>`},{key:"status",label:"Statut",render:d=>t`<${H} status=${d.status} map=${It} />`},{key:"priority",label:"Priorité",render:d=>t`<${H} status=${d.priority} map=${Rt} />`},{key:"lead_name",label:"Référent"},{key:"updated_at",label:"Activité",render:d=>$e(d.updated_at)}]} />`}</${_}></${b}>
    ${$?t`<${Hr} onClose=${()=>l(!1)} onCreated=${v=>{l(!1),s(v.id)}} />`:null}
  </${z}>`}function Hr({onClose:e,onCreated:n}){let[a,s]=h({title:"",summary:"",targetType:"business",job:"",person:null,confidential:!1,priority:"normal",members:[]}),[i,o]=j(),c=($,l)=>s(r=>({...r,[$]:l}));return t`<${I} title="Ouvrir une enquête" onClose=${e} footer=${t`<${p} onClick=${e}>Annuler</${p}><${p} kind="primary" busy=${o} onClick=${()=>i(()=>C("mcca.investigations.create",{title:a.title,summary:a.summary,confidential:a.confidential,priority:a.priority,members:a.members,targetType:a.targetType,targetId:a.targetType==="business"?a.job:a.targetType==="person"?a.person&&a.person.identifier:void 0}),"Enquête ouverte.").then($=>$&&n($))}>Ouvrir</${p}>`}>
    <${f} label="Intitulé"><${S} value=${a.title} onInput=${$=>c("title",$.currentTarget.value)} placeholder="Ex. : Soupçon de minoration du CA" /></${f}>
    <div class="grid c2">
      <${f} label="Cible"><${R} value=${a.targetType} onChange=${$=>c("targetType",$.currentTarget.value)} options=${[{value:"business",label:"Entreprise"},{value:"person",label:"Personne"},{value:"none",label:"Aucune (pour l'instant)"}]} /></${f}>
      <${f} label="Priorité"><${R} value=${a.priority} onChange=${$=>c("priority",$.currentTarget.value)} options=${[{value:"low",label:"Basse"},{value:"normal",label:"Normale"},{value:"high",label:"Haute"}]} /></${f}>
    </div>
    ${a.targetType==="business"?t`<${f} label="Entreprise"><${Ce} value=${a.job} onChange=${$=>c("job",$)} /></${f}>`:null}
    ${a.targetType==="person"?t`<${f} label="Personne"><${tn} value=${a.person&&a.person.identifier} label=${a.person&&a.person.name} onChange=${$=>c("person",$)} /></${f}>`:null}
    <${f} label="Origine / résumé"><${G} value=${a.summary} onInput=${$=>c("summary",$.currentTarget.value)} /></${f}>
    <${f} label="Co-enquêteur (facultatif)"><${lt} value=${a.members[0]||""} onChange=${$=>c("members",$?[$]:[])} /></${f}>
    <${ee} label="Dossier confidentiel (visible seulement des enquêteurs désignés et des responsables)" checked=${a.confidential} onChange=${$=>c("confidential",$)} />
  </${I}>`}var Gr={fact:"Fait",piece:"Pièce",entity:"Entité liée",link:"Lien"};function Kr({id:e,onBack:n,open:a}){let s=T("mcca.investigations.get",{id:e},[e]),[i,o]=h("tl"),[c,u]=h(null),[$,l]=j(),r=s.data;if(!r)return t`<${z} title="Enquête"><${_} state=${s}>${()=>null}</${_}></${z}>`;let v=()=>s.reload(),d=async y=>{let w=["transmitted","redress","closed"].includes(y)?await O(`Passer le dossier au statut « ${It[y][0]} » ?`,"",{input:{label:"Conclusion / motif",required:!0}}):!0;w===null||w===!1||await $(()=>C("mcca.investigations.update",{id:r.id,status:y,outcome:typeof w=="string"?w:void 0}),"Statut mis à jour.")&&v()},m=r.items.filter(y=>y.kind==="fact"||y.kind==="link");return t`<${z} title=${t`<span class="mono gold" style="font-size:15px">${r.number}</span> ${r.title}`}
    sub=${t`<span class="row wrap" style="gap:6px"><${H} status=${r.status} map=${It} />${r.confidential?t`<${k} tone="gold">🔒 Confidentiel</${k}>`:null}
      <${H} status=${r.priority} map=${Rt} /><span>Référent : ${r.lead_name}</span>${r.target_label?t`<${k} tone="info">${r.target_label}</${k}>`:null}</span>`}
    actions=${t`<${p} kind="ghost" icon="back" onClick=${n}>Liste</${p}>
      ${r.canEdit?t`<${R} value="" placeholder="Changer le statut…" onChange=${y=>y.currentTarget.value&&d(y.currentTarget.value)}
        options=${Object.entries(It).filter(([y])=>y!==r.status).map(([y,[w]])=>({value:y,label:w}))} />`:null}
      <${p} icon="pen" onClick=${()=>a("mcca.reports",{template:"enquete",prefill:{refType:"investigation",refId:r.id},job:r.target_type==="business"?r.target_id:void 0})}>Rédiger le rapport</${p}>
      ${r.target_type==="business"?t`<${p} icon="shield" onClick=${()=>a("mcca.controls",{job:r.target_id,investigationId:r.id})}>Lancer un contrôle</${p}>`:null}
      ${r.target_type&&r.hasWarrants?t`<${p} icon="gavel" onClick=${()=>u("warrant")}>Demander un mandat</${p}>`:null}
      ${r.canManage?t`<${p} icon="settings" onClick=${()=>u("edit")}>Modifier</${p}>`:null}`}>
    <div class="grid c4">
      <div class="card stat"><div class="l">Éléments</div><div class="v">${r.items.length}</div></div>
      <div class="card stat"><div class="l">Tâches ouvertes</div><div class="v">${r.tasks.filter(y=>y.status==="todo"||y.status==="doing").length}</div></div>
      <div class="card stat"><div class="l">Mandats</div><div class="v">${r.warrants.length}</div></div>
      <div class="card stat"><div class="l">Documents</div><div class="v">${r.documents.length}</div></div>
    </div>
    <${Q} value=${i} onChange=${o} tabs=${[{id:"tl",label:"Chronologie"},{id:"pieces",label:"Pièces & entités",count:r.items.filter(y=>y.kind==="piece"||y.kind==="entity").length},{id:"tasks",label:"Tâches",count:r.tasks.filter(y=>y.status!=="done"&&y.status!=="cancelled").length},{id:"notes",label:"Notes",count:r.notes.length},{id:"links",label:"Mandats & contrôles"},{id:"docs",label:"Documents"},{id:"snap",label:"Analyseur"},{id:"team",label:"Équipe"}]} />
    ${i==="tl"?t`<div class="grid c2">
      <${b} title="Chronologie des faits" actions=${r.canEdit?t`<${p} size="sm" icon="plus" onClick=${()=>u({kind:"fact"})}>Ajouter un fait</${p}>`:null}>
        ${m.length?t`<div class="timeline">${m.map(y=>t`<div class=${"ev "+(y.kind==="link"?"gold":"")}>
          <div class="faint" style="font-size:11.5px">${N(y.at)} · ${y.author_name}</div><div><b>${y.title}</b></div>${y.body?t`<div class="muted" style="white-space:pre-wrap;font-size:13px">${y.body}</div>`:null}
          ${r.canEdit?t`<${p} size="sm" kind="ghost" icon="trash" onClick=${()=>g(y)} />`:null}</div>`)}</div>`:t`<${B} text="Aucun fait." />`}
      </${b}>
      <${b} title="Synthèse"><${te} items=${[["Ouvert le",U(r.created_at)],["Cible",r.target_label||"—"],["Référent",r.lead_name],["Statut",It[r.status][0]],r.outcome&&["Conclusion",r.outcome]]} />
        ${r.summary?t`<p class="muted" style="white-space:pre-wrap">${r.summary}</p>`:null}</${b}>
    </div>`:null}
    ${i==="pieces"?t`<${b} title="Pièces et entités liées" actions=${r.canEdit?t`<${p} size="sm" icon="plus" onClick=${()=>u({kind:"piece"})}>Pièce</${p}><${p} size="sm" icon="plus" onClick=${()=>u({kind:"entity"})}>Entité liée</${p}>`:null}>
      <${P} rows=${r.items.filter(y=>y.kind==="piece"||y.kind==="entity")} empty="Aucune pièce." columns=${[{key:"kind",label:"Type",render:y=>t`<${k} tone=${y.kind==="entity"?"info":""}>${Gr[y.kind]}${y.kind==="entity"?` · ${y.ref_type==="person"?"personne":"entreprise"}`:""}</${k}>`},{key:"title",label:"Intitulé",render:y=>t`<div>${y.title}</div>${y.body?t`<div class="faint" style="font-size:12px">${y.body}</div>`:null}`},{key:"url",label:"Lien",render:y=>y.url?t`<${le} href=${y.url}>Ouvrir</${le}>`:"—"},{key:"at",label:"Date",render:y=>U(y.at)},{key:"x",label:"",render:y=>r.canEdit?t`<${p} size="sm" kind="ghost" icon="trash" onClick=${()=>g(y)} />`:null}]} /></${b}>`:null}
    ${i==="tasks"?t`<${b} title="Tâches de l'enquête" actions=${r.canEdit?t`<${p} size="sm" icon="plus" onClick=${()=>u({kind:"task"})}>Nouvelle tâche</${p}>`:null}>
      <${P} rows=${r.tasks} empty="Aucune tâche." columns=${[{key:"title",label:"Tâche",render:y=>t`<div>${y.title}</div>${y.details?t`<div class="faint" style="font-size:12px">${y.details}</div>`:null}`},{key:"assignee_name",label:"Assignée à",render:y=>y.assignee_name||"—"},{key:"due_at",label:"Échéance",render:y=>y.due_at?U(y.due_at):"—"},{key:"status",label:"Statut",render:y=>t`<select class="select" style="min-height:28px;padding:2px 6px" value=${y.status} onChange=${w=>$(()=>C("mcca.tasks.status",{id:y.id,status:w.currentTarget.value})).then(v)}>
          ${Object.entries(en).map(([w,[A]])=>t`<option value=${w}>${A}</option>`)}</select>`}]} /></${b}>`:null}
    ${i==="notes"?t`<${b} title="Notes d'enquête">${r.canEdit,t`<${qa} refType="investigation" refId=${r.id} onSaved=${v} />`}<${Gn} notes=${r.notes} onChange=${v} /></${b}>`:null}
    ${i==="links"?t`<div class="col">
      <${b} title="Mandats DOJ" actions=${t`<${p} size="sm" icon="gavel" onClick=${()=>a("justice.warrants",{tab:"requests"})}>Ouvrir les mandats</${p}>`}>
        <${P} rows=${r.warrants} empty="Aucun mandat rattaché." onRow=${y=>a("justice.warrants",{id:y.id})} columns=${[{key:"number",label:"Numéro",render:y=>t`<span class="mono">${y.number}</span>`},{key:"target_label",label:"Cible"},{key:"judge_name",label:"Juge"},{key:"expires_at",label:"Expire",render:y=>y.revoked?t`<${k} tone="bad">Révoqué</${k}>`:N(y.expires_at)}]} />
        ${r.warrantRequests&&r.warrantRequests.length?t`<div class="faint" style="margin-top:8px">Demandes : ${r.warrantRequests.map(y=>t`<${k}>${y.number} · ${y.status}</${k}> `)}</div>`:null}
      </${b}>
      <${b} title="Contrôles liés"><${P} rows=${r.controls} empty="Aucun contrôle." onRow=${y=>a("mcca.controls",{id:y.id})} columns=${[{key:"number",label:"PV",render:y=>t`<span class="mono">${y.number}</span>`},{key:"job_label",label:"Entreprise"},{key:"ctrl_type",label:"Type"},{key:"result",label:"Résultat",render:y=>t`<${k} tone=${Zt[y.result]}>${y.result}</${k}>`},{key:"at",label:"Date",render:y=>U(y.at)}]} /></${b}>
      ${r.grants&&r.grants.length?t`<${b} title="Autorisations d'accès bancaire"><${P} rows=${r.grants} columns=${[{key:"target_label",label:"Cible"},{key:"judge_name",label:"Juge"},{key:"expires_at",label:"Expire",render:y=>y.revoked?"Révoquée":N(y.expires_at)}]} /></${b}>`:null}
    </div>`:null}
    ${i==="docs"?t`<${b} title="Documents" actions=${t`<${p} size="sm" icon="pen" onClick=${()=>a("mcca.reports",{template:"enquete",prefill:{refType:"investigation",refId:r.id}})}>Rédiger</${p}>`}>
      <${P} rows=${r.documents} empty="Aucun document." onRow=${y=>a("mcca.reports",{id:y.id})} columns=${[{key:"number",label:"Numéro",render:y=>t`<span class="mono">${y.number}</span>`},{key:"title",label:"Titre"},{key:"status",label:"État",render:y=>t`<${H} status=${y.status} map=${Xt} />`},{key:"author_name",label:"Rédacteur"}]} /></${b}>`:null}
    ${i==="snap"?t`<${Zr} inv=${r} open=${a} />`:null}
    ${i==="team"?t`<${Xr} inv=${r} onChange=${v} />`:null}
    ${c&&(c.kind==="fact"||c.kind==="piece"||c.kind==="entity")?t`<${Jr} inv=${r} kind=${c.kind} onClose=${()=>u(null)} onDone=${()=>{u(null),v()}} />`:null}
    ${c&&c.kind==="task"?t`<${Wr} inv=${r} onClose=${()=>u(null)} onDone=${()=>{u(null),v()}} />`:null}
    ${c==="warrant"?t`<${Qr} inv=${r} onClose=${()=>u(null)} onDone=${()=>{u(null),v()}} />`:null}
    ${c==="edit"?t`<${Yr} inv=${r} onClose=${()=>u(null)} onDone=${()=>{u(null),v()}} />`:null}
  </${z}>`;async function g(y){await O("Supprimer cet élément du dossier ?",y.title,{danger:!0,okLabel:"Supprimer"})&&await $(()=>C("mcca.investigations.removeItem",{id:r.id,itemId:y.id}),"Élément supprimé.")&&v()}}function Jr({inv:e,kind:n,onClose:a,onDone:s}){let[i,o]=h({title:"",body:"",url:"",at:Un(Date.now()),refType:"business",job:"",person:null}),[c,u]=j(),$=(r,v)=>o(d=>({...d,[r]:v})),l=()=>c(()=>C("mcca.investigations.addItem",{id:e.id,kind:n,title:i.title||(n==="entity"?"—":""),body:i.body,url:i.url||void 0,at:i.at,refType:n==="entity"?i.refType==="person"?"person":"business":void 0,refId:n==="entity"?i.refType==="person"?i.person&&i.person.identifier:i.job:void 0}),"Élément ajouté.").then(r=>r&&s());return t`<${I} title=${{fact:"Ajouter un fait",piece:"Ajouter une pièce",entity:"Lier une personne ou une entreprise"}[n]} onClose=${a}
    footer=${t`<${p} onClick=${a}>Annuler</${p}><${p} kind="primary" busy=${u} onClick=${l}>Ajouter</${p}>`}>
    ${n==="entity"?t`<${f} label="Type"><${R} value=${i.refType} onChange=${r=>$("refType",r.currentTarget.value)} options=${[{value:"business",label:"Entreprise"},{value:"person",label:"Personne"}]} /></${f}>
      ${i.refType==="business"?t`<${Ce} value=${i.job} onChange=${r=>$("job",r)} />`:t`<${tn} value=${i.person&&i.person.identifier} label=${i.person&&i.person.name} onChange=${r=>$("person",r)} />`}`:null}
    <${f} label=${n==="entity"?"Rôle dans l'affaire":"Intitulé"}><${S} value=${i.title} onInput=${r=>$("title",r.currentTarget.value)} /></${f}>
    <${f} label="Détails"><${G} value=${i.body} onInput=${r=>$("body",r.currentTarget.value)} /></${f}>
    ${n==="piece"?t`<${f} label="Lien (https)" hint="Document partagé, capture, relevé…"><${S} value=${i.url} onInput=${r=>$("url",r.currentTarget.value)} placeholder="https://" /></${f}>`:null}
    <${f} label="Date"><${S} type="datetime-local" value=${i.at} onInput=${r=>$("at",r.currentTarget.value)} /></${f}>
  </${I}>`}function Wr({inv:e,onClose:n,onDone:a}){let[s,i]=h({title:"",details:"",assignee:"",dueAt:"",priority:"normal"}),[o,c]=j(),u=(l,r)=>i(v=>({...v,[l]:r})),$=e.members.map(l=>l.identifier);return t`<${I} title="Nouvelle tâche d'enquête" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" busy=${c} onClick=${()=>o(()=>C("mcca.tasks.save",{...s,assignee:s.assignee||void 0,dueAt:s.dueAt||void 0,refType:"investigation",refId:e.id}),"Tâche créée.").then(l=>l&&a())}>Créer</${p}>`}>
    <${f} label="Tâche"><${S} value=${s.title} onInput=${l=>u("title",l.currentTarget.value)} placeholder="Ex. : Convoquer le dirigeant" /></${f}>
    <${f} label="Détails"><${G} value=${s.details} onInput=${l=>u("details",l.currentTarget.value)} /></${f}>
    <div class="grid c2">
      <${f} label="Assignée à"><${R} value=${s.assignee} placeholder="— Moi —" onChange=${l=>u("assignee",l.currentTarget.value)} options=${e.members.map(l=>({value:l.identifier,label:l.name}))} /></${f}>
      <${f} label="Échéance"><${S} type="datetime-local" value=${s.dueAt} onInput=${l=>u("dueAt",l.currentTarget.value)} /></${f}>
    </div>
    ${e.confidential?t`<div class="faint" style="font-size:12px">Dossier confidentiel : seuls les membres (${$.length}) peuvent recevoir une tâche.</div>`:null}
  </${I}>`}function Qr({inv:e,onClose:n,onDone:a}){let[s,i]=h({reason:"",hours:48,transactions:!0,freeze:!1,reference:e.number,docMode:"none"}),[o,c]=j(),u=($,l)=>i(r=>({...r,[$]:l}));return t`<${I} title="Demander un mandat au DOJ" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" icon="gavel" busy=${c} disabled=${_a(s)} onClick=${()=>o(()=>C("warrants.request",{targetType:e.target_type,targetId:e.target_id,investigationId:e.id,...s}),"Demande transmise aux magistrats.").then($=>$&&a())}>Transmettre</${p}>`}>
    <div class="alert info">Cible : <b>${e.target_label}</b> — dossier ${e.number}</div>
    <${f} label="Exposé des motifs" hint="20 caractères minimum."><${G} value=${s.reason} onInput=${$=>u("reason",$.currentTarget.value)} /></${f}>
    <${wa} value=${s} onChange=${$=>i($)} />
    <div class="grid c2">
      <${f} label="Durée (heures)"><${S} type="number" min="1" value=${s.hours} onInput=${$=>u("hours",$.currentTarget.value)} /></${f}>
      <div class="col"><${ee} label="Accès aux transactions" checked=${s.transactions} onChange=${$=>u("transactions",$)} /><${ee} label="Gel des avoirs" checked=${s.freeze} onChange=${$=>u("freeze",$)} /></div>
    </div>
  </${I}>`}function Yr({inv:e,onClose:n,onDone:a}){let[s,i]=h({title:e.title,summary:e.summary||"",priority:e.priority,confidential:e.confidential,lead:e.lead_identifier}),[o,c]=j(),u=($,l)=>i(r=>({...r,[$]:l}));return t`<${I} title="Modifier le dossier" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" busy=${c} onClick=${()=>o(()=>C("mcca.investigations.update",{id:e.id,...s}),"Dossier mis à jour.").then($=>$&&a())}>Enregistrer</${p}>`}>
    <${f} label="Intitulé"><${S} value=${s.title} onInput=${$=>u("title",$.currentTarget.value)} /></${f}>
    <${f} label="Résumé"><${G} value=${s.summary} onInput=${$=>u("summary",$.currentTarget.value)} /></${f}>
    <div class="grid c2">
      <${f} label="Priorité"><${R} value=${s.priority} onChange=${$=>u("priority",$.currentTarget.value)} options=${[{value:"low",label:"Basse"},{value:"normal",label:"Normale"},{value:"high",label:"Haute"}]} /></${f}>
      <${f} label="Référent"><${lt} value=${s.lead} onChange=${$=>u("lead",$||e.lead_identifier)} /></${f}>
    </div>
    <${ee} label="Dossier confidentiel" checked=${s.confidential} onChange=${$=>u("confidential",$)} />
  </${I}>`}function Xr({inv:e,onChange:n}){let[a,s]=h(""),[i,o]=j(),c=(u,$)=>i(()=>C("mcca.investigations.members",{id:e.id,identifier:$,action:u}),u==="remove"?"Membre retiré.":"Membre ajouté.").then(l=>{l&&(s(""),n())});return t`<${b} title="Équipe d'enquête">
    <${P} rows=${e.members} columns=${[{key:"name",label:"Agent",render:u=>t`${u.name} ${u.identifier===e.lead_identifier?t`<${k} tone="gold">Référent</${k}>`:null}`},{key:"created_at",label:"Depuis",render:u=>U(u.created_at)},{key:"x",label:"",render:u=>e.canEdit&&u.identifier!==e.lead_identifier?t`<${p} size="sm" kind="ghost" icon="x" onClick=${()=>c("remove",u.identifier)} />`:null}]} />
    ${e.canEdit?t`<div class="row" style="margin-top:10px"><div class="grow"><${lt} value=${a} onChange=${s} exclude=${e.members.map(u=>u.identifier)} placeholder="Ajouter un co-enquêteur…" /></div>
      <${p} busy=${o} disabled=${!a} icon="plus" onClick=${()=>c("add",a)}>Ajouter</${p}></div>`:null}
  </${b}>`}function Zr({inv:e,open:n}){let a=T(e.hasAnalyzer?"analyzer.snapshots.forInvestigation":null,{investigationId:e.id},[e.id]);return e.hasAnalyzer?t`<${b} title="Instantanés figés de l'analyseur" actions=${t`<${p} size="sm" icon="chart" onClick=${()=>n("mcca.analyzer",{investigationId:e.id})}>Ouvrir l'analyseur</${p}>`}>
    ${a.error?t`<div class="alert warn">${a.error}</div>`:t`<${_} state=${a}>${s=>t`<${P} rows=${s} empty="Aucun instantané." columns=${[{key:"title",label:"Instantané"},{key:"target_label",label:"Cible"},{key:"author_name",label:"Par"},{key:"created_at",label:"Date",render:i=>N(i.created_at)},{key:"hash",label:"Empreinte",render:i=>t`<code class="mono">${String(i.hash||"").slice(0,12)}</code>`}]} />`}</${_}>`}
  </${b}>`:t`<${b}><${B} text="Analyseur financier indisponible." /></${b}>`}var Et=`.paper{position:relative}.paper .meta{display:flex;justify-content:space-between;font-size:12px;color:#33465F;margin-bottom:14px}
.paper .sign{margin-top:30px;border-top:1px solid #9AA5B4;padding-top:10px;font-size:12.5px}.paper .sign .who{font-weight:700}.paper .sign .code{font-family:var(--font-mono);font-size:11px;color:#52647D}
.paper .wm{position:absolute;top:40%;left:0;right:0;text-align:center;font-size:72px;color:rgba(239,68,68,.12);transform:rotate(-24deg);pointer-events:none;font-weight:700}
.paper blockquote{border-left:3px solid #C5A059;margin:8px 0;padding:4px 12px;color:#33465F;font-style:italic}
.rte-bar{display:flex;flex-wrap:wrap;gap:2px;padding:6px;border:1px solid var(--line-strong);border-bottom:0;border-radius:var(--radius) var(--radius) 0 0;background:var(--panel-2);position:sticky;top:0;z-index:2}
.rte-bar button{background:none;border:1px solid transparent;color:var(--text);height:28px;min-width:28px;padding:0 6px;border-radius:5px;cursor:pointer;font-weight:700;font-size:12.5px;display:inline-flex;align-items:center;justify-content:center}
.rte-bar button:hover{background:rgba(255,255,255,.08);border-color:var(--line)}.rte-bar .sep{width:1px;background:var(--line-strong);margin:3px 4px}
.rte{min-height:380px;border:1px solid var(--line-strong);border-radius:0 0 var(--radius) var(--radius);outline:none}
.rte.paper{max-width:none;border-radius:0 0 var(--radius) var(--radius);box-shadow:none;padding:26px 32px}.rte:focus{border-color:var(--gold)}`,Ei=(e,n=null)=>{try{document.execCommand(e,!1,n)}catch{}};function Ba({initial:e="",onChange:n,docKey:a}){let s=be(null),[i,o]=h(!1),c=be(null);V(()=>{s.current&&(s.current.innerHTML=e||"<p><br></p>")},[a]);let u=()=>n&&s.current&&n(s.current.innerHTML),$=()=>{let y=window.getSelection();y&&y.rangeCount&&(c.current=y.getRangeAt(0))},l=()=>{let y=window.getSelection();c.current&&y&&(y.removeAllRanges(),y.addRange(c.current))},r=(y,w)=>A=>{A.preventDefault(),s.current.focus(),Ei(y,w),u()},v=y=>{s.current.focus(),l(),Ei("insertHTML",y),u()},d=y=>{y.preventDefault();let w=3,A=3,D=q=>`<tr>${Array.from({length:A},()=>q).join("")}</tr>`;v(`<table><tbody>${D("<th>Titre</th>")}${Array.from({length:w-1},()=>D("<td>&nbsp;</td>")).join("")}</tbody></table><p><br></p>`)},m=y=>{y.preventDefault();let w=window.getSelection(),A=w&&w.anchorNode,D=A&&(A.nodeType===1?A:A.parentElement),q=D&&s.current.contains(D)?D.closest("tr"):null;if(!q)return;let M=document.createElement("tr");for(let F=0;F<q.children.length;F++){let J=document.createElement("td");J.innerHTML="&nbsp;",M.appendChild(J)}q.after(M),u()},g=(y,w,A)=>t`<button type="button" title=${y} onMouseDown=${w}>${A}</button>`;return t`<div>
    <style>${Et}</style>
    <div class="rte-bar">
      ${g("Paragraphe",r("formatBlock","<p>"),"¶")}${g("Titre 1",r("formatBlock","<h2>"),"H1")}${g("Titre 2",r("formatBlock","<h3>"),"H2")}${g("Titre 3",r("formatBlock","<h4>"),"H3")}
      <span class="sep"></span>
      ${g("Gras",r("bold"),t`<b>G</b>`)}${g("Italique",r("italic"),t`<i>I</i>`)}${g("Souligné",r("underline"),t`<u>S</u>`)}${g("Barré",r("strikeThrough"),t`<s>B</s>`)}
      <span class="sep"></span>
      ${g("Liste à puces",r("insertUnorderedList"),"•")}${g("Liste numérotée",r("insertOrderedList"),"1.")}${g("Citation",r("formatBlock","<blockquote>"),"❝")}
      ${g("Tableau",d,t`<${ne} name="grid" size=${15} />`)}${g("Ajouter une ligne au tableau",m,"+▤")}${g("Ligne de séparation",r("insertHorizontalRule"),"—")}
      <span class="sep"></span>
      ${g("Aligner à gauche",r("justifyLeft"),"⇤")}${g("Centrer",r("justifyCenter"),"↔")}${g("Aligner à droite",r("justifyRight"),"⇥")}${g("Justifier",r("justifyFull"),"≡")}
      <span class="sep"></span>
      ${g("Insérer un article de loi",y=>{y.preventDefault(),$(),o(!0)},t`<${ne} name="scale" size=${15} />`)}
      ${g("Annuler",r("undo"),"↶")}${g("Rétablir",r("redo"),"↷")}${g("Effacer la mise en forme",r("removeFormat"),"⌫")}
    </div>
    <div ref=${s} class="rte paper" contentEditable="true" spellcheck="true" onInput=${u} onBlur=${()=>{$(),u()}} onKeyUp=${$} onMouseUp=${$}></div>
    ${i?t`<${el} onClose=${()=>o(!1)} onPick=${y=>{o(!1),v(`<blockquote>Art. ${ji(y.article)} — ${ji(y.text)}</blockquote><p><br></p>`)}} />`:null}
  </div>`}var ji=e=>String(e??"").replace(/[&<>"']/g,n=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[n]);function el({onClose:e,onPick:n}){let[a,s]=h(""),i=T("mcca.legal",{q:a},[a]);return t`<${I} title="Insérer un article de loi" onClose=${e}>
    <${ae} value=${a} onInput=${s} placeholder="Article, mot-clé…" />
    <${_} state=${i}>${o=>t`<div class="list" style="max-height:50vh;overflow:auto">${o.legal.map(c=>t`<div class="item" onClick=${()=>n(c)}><b class="gold">Art. ${c.article}</b> — ${c.text}</div>`)}</div>`}</${_}>
  </${I}>`}function Li({params:e={},open:n}){let[a,s]=h(e.id||null),[i,o]=h(null),[c,u]=h("mine"),[$,l]=h(""),[r,v]=h(!1),d=se(),m=be("");V(()=>{let w=JSON.stringify(e);m.current!==w&&(m.current=w,e.id&&s(e.id),(e.template||e.prefill)&&o({template:e.template||"libre",...e.prefill||{},job:e.job||e.prefill&&e.prefill.job||""}))},[JSON.stringify(e)]);let g={mine:{mine:!0},review:{toReview:!0},all:{},signed:{status:"signed"}}[c],y=T(a?null:"mcca.reports.list",{...g,q:$},[c,$,a]);return a?t`<${nl} id=${a} open=${n} onBack=${()=>s(null)} />`:t`<${z} title="Rédaction" sub="Rapports, procès-verbaux, courriers officiels — brouillon, relecture par un 2ᵉ agent, signature."
    actions=${t`<${ae} value=${$} onInput=${l} placeholder="Numéro, titre, entreprise…" />
      ${ie(d.role,"mcca.manage")?t`<${p} icon="settings" onClick=${()=>v(!0)}>Modèles</${p}>`:null}
      <${p} kind="primary" icon="plus" onClick=${()=>o({template:"libre"})}>Nouveau document</${p}>`}>
    <${Q} value=${c} onChange=${u} tabs=${[{id:"mine",label:"Mes documents"},{id:"review",label:"À relire"},{id:"signed",label:"Signés"},{id:"all",label:"Tous"}]} />
    <${b} flush><${_} state=${y}>${w=>t`<${P} rows=${w} onRow=${A=>s(A.id)} empty="Aucun document." maxHeight=${560} columns=${[{key:"number",label:"Numéro",render:A=>t`<span class="mono">${A.number}</span>`,width:"130px"},{key:"title",label:"Titre",render:A=>t`<div>${A.title}</div><div class="faint" style="font-size:11.5px">${[A.job_label,A.ref_label].filter(Boolean).join(" · ")}</div>`},{key:"status",label:"État",render:A=>t`<${H} status=${A.status} map=${Xt} />`},{key:"author_name",label:"Rédacteur"},{key:"updated_at",label:"Modifié",render:A=>$e(A.updated_at)}]} />`}</${_}></${b}>
    ${i?t`<${tl} initial=${i} onClose=${()=>o(null)} onCreated=${w=>{o(null),s(w.id)}} />`:null}
    ${r?t`<${ll} onClose=${()=>v(!1)} />`:null}
  </${z}>`}function tl({initial:e,onClose:n,onCreated:a}){let s=T("mcca.reports.templates",{},[]),[i,o]=h({template:e.template||"libre",job:e.job||"",title:e.title||"",motif:"",montant:"",echeance:""}),[c,u]=h(null),[$,l]=j(),r=(d,m)=>o(g=>({...g,[d]:m})),v=()=>({template:i.template,job:i.job||void 0,title:i.title||void 0,html:e.html||void 0,refType:e.refType||void 0,refId:e.refId||void 0,extra:{motif:i.motif,montant:i.montant,echeance:i.echeance}});return t`<${I} wide title="Nouveau document" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
      <${p} icon="eye" busy=${l} onClick=${()=>$(async()=>u(await C("mcca.reports.preview",v())))}>Aperçu</${p}>
      <${p} kind="primary" icon="pen" busy=${l} onClick=${()=>$(()=>C("mcca.reports.create",v()),"Brouillon créé.").then(d=>d&&a(d))}>Créer le brouillon</${p}>`}>
    <${_} state=${s}>${d=>{let m={};for(let g of d.templates)(m[g.category]=m[g.category]||[]).push(g);return t`<div class="grid c2">
        <${f} label="Modèle"><select class="select" value=${i.template} onChange=${g=>r("template",g.currentTarget.value)}>
          ${Object.entries(m).map(([g,y])=>t`<optgroup label=${d.categories[g]||g}>${y.map(w=>t`<option value=${w.key}>${w.label}${w.custom?" ★":""}</option>`)}</optgroup>`)}
        </select></${f}>
        <${f} label="Entreprise concernée" hint="Remplit {{entreprise}}, {{dirigeant}}, chiffres de la semaine…"><${Ce} value=${i.job} onChange=${g=>r("job",g)} placeholder="— Aucune —" /></${f}>
        <${f} label="Titre (facultatif)"><${S} value=${i.title} onInput=${g=>r("title",g.currentTarget.value)} placeholder="Titre du modèle par défaut" /></${f}>
        <${f} label="Motif / objet"><${S} value=${i.motif} onInput=${g=>r("motif",g.currentTarget.value)} /></${f}>
        <${f} label="Montant ($)"><${S} inputmode="numeric" value=${i.montant} onInput=${g=>r("montant",g.currentTarget.value)} /></${f}>
        <${f} label="Échéance"><${S} type="date" value=${i.echeance} onInput=${g=>r("echeance",g.currentTarget.value)} /></${f}>
      </div>
      ${e.refType?t`<div class="alert info">Rattaché à : <b>${e.refType}</b>${e.html?" — contenu pré-rempli fourni.":""}</div>`:null}
      <details><summary class="muted" style="cursor:pointer">Variables disponibles</summary><div class="row wrap" style="gap:5px;margin-top:8px">${d.variables.map(g=>t`<span title=${g.label}><code class="mono gold">{{${g.key}}}</code></span>`)}</div></details>
      ${c?t`<style>${Et}</style><div class="paper"><h1 style="font-size:19px">${c.title}</h1><div dangerouslySetInnerHTML=${{__html:c.html}}></div></div>`:null}`}}</${_}>
  </${I}>`}function nl({id:e,onBack:n,open:a}){let s=T("mcca.reports.get",{id:e},[e]),[i,o]=h("edit"),[c,u]=h(null),[$,l]=h(null),[r,v]=j(),d=se(),m=s.data;if(V(()=>{m&&(u({title:m.title,html:m.html}),o(m.canEdit?"edit":"paper"))},[m&&m.id,m&&m.version,m&&m.status]),!m)return t`<${z} title="Document"><${_} state=${s}>${()=>null}</${_}></${z}>`;let g=c&&(c.title!==m.title||c.html!==m.html),y=async(q,M={},F)=>{let J=await r(()=>C(q,{id:m.id,...M}),F);return J&&s.reload(),J},w=()=>y("mcca.reports.save",{title:c.title,html:c.html},"Brouillon enregistré."),A=async q=>{g&&!await w()||q()},D=async()=>{let q=await r(()=>C("mcca.reports.pdf",{id:m.id}));q&&(q.pdf?Ai(q.pdf,q.filename,q.mime):l({kind:"print",html:q.html}))};return t`<${z} title=${t`<span class="mono gold" style="font-size:15px">${m.number}</span> ${m.title}`}
    sub=${t`<span class="row wrap" style="gap:6px"><${H} status=${m.status} map=${Xt} />
      <span>v${m.version} · ${m.author_name}</span>${m.reviewer_name?t`<span>· relecture : ${m.reviewer_name}</span>`:null}
      ${m.job_label?t`<${k} tone="info">${m.job_label}</${k}>`:null}${m.ref_label?t`<${k}>${m.ref_label}</${k}>`:null}
      ${m.public?null:t`<${k} tone="warn">Interne</${k}>`}${m.sent_at?t`<${k} tone="ok">Envoyé ${$e(m.sent_at)}</${k}>`:null}</span>`}
    actions=${t`<${p} kind="ghost" icon="back" onClick=${n}>Liste</${p}>
      ${m.canEdit?t`<${p} kind=${g?"primary":""} icon="check" busy=${v} disabled=${!g} onClick=${w}>Enregistrer</${p}>`:null}
      ${m.canRequestReview?t`<${p} icon="send" onClick=${()=>A(()=>l({kind:"review"}))}>Soumettre à relecture</${p}>`:null}
      ${m.canReview?t`<${p} kind="primary" icon="check" onClick=${()=>l({kind:"decide"})}>Relire</${p}>`:null}
      ${m.canSign?t`<${p} kind="primary" icon="seal" busy=${v} onClick=${()=>A(async()=>{await O("Signer le document ?","La signature enregistre votre nom, votre grade et l'horodatage, puis verrouille définitivement le document.",{okLabel:"Signer"})&&y("mcca.reports.sign",{},"Document signé.")})}>Signer</${p}>`:null}
      <${p} icon=${d.device==="web"?"download":"print"} busy=${v} onClick=${()=>A(D)}>${d.device==="web"?"PDF":"Imprimer"}</${p}>
      ${m.canSend?t`<${p} icon="mail" onClick=${()=>l({kind:"send"})}>Envoyer</${p}>`:null}
      ${m.status==="signed"&&m.public&&m.ref_type!=="investigation"?t`<${ze} kind="document" refId=${m.id} />`:null}
      <${p} icon="link" onClick=${()=>l({kind:"attach"})}>Rattacher</${p}>
      <${p} icon="clock" onClick=${()=>l({kind:"versions"})}>Versions</${p}>
      ${m.canDelete?t`<${p} kind="danger" icon="trash" onClick=${async()=>{await O("Supprimer ce document ?","",{danger:!0,okLabel:"Supprimer"})&&await r(()=>C("mcca.reports.delete",{id:m.id}),"Document supprimé.")&&n()}} />`:null}`}>
    ${m.review_note?t`<div class=${m.status==="draft"?"alert warn":"alert info"}><b>Relecture${m.reviewer_name?" — "+m.reviewer_name:""} :</b> ${m.review_note}</div>`:null}
    ${m.status==="signed"?t`<div class="alert ok">Signé par <b>${m.signed_name}</b>${m.signed_grade?", "+m.signed_grade:""} le ${N(m.signed_at)} — document verrouillé. Code d'intégrité <code class="mono">${m.integrity}</code>.</div>`:null}
    ${m.status==="review"&&!m.canReview?t`<div class="alert info">En attente de relecture par ${m.reviewer_name||"un autre agent"}.</div>`:null}
    ${m.canEdit?t`<${Q} value=${i} onChange=${o} tabs=${[{id:"edit",label:"Rédaction"},{id:"paper",label:"Aperçu officiel"}]} />`:null}
    ${i==="edit"&&m.canEdit&&c?t`<div class="col">
        <${f} label="Titre"><${S} value=${c.title} onInput=${q=>u({...c,title:q.currentTarget.value})} /></${f}>
        <${Ba} docKey=${`${m.id}:${m.version}`} initial=${m.html} onChange=${q=>u(M=>({...M,html:q}))} />
      </div>`:t`<div style="background:var(--bg-2);padding:16px;border-radius:8px"><style>${Et}</style><${Na} markup=${m.paper} /></div>`}
    ${$&&$.kind==="print"?t`<${Ci} html=${$.html} onClose=${()=>l(null)} />`:null}
    ${$&&$.kind==="review"?t`<${al} doc=${m} onClose=${()=>l(null)} onDone=${()=>{l(null),s.reload()}} />`:null}
    ${$&&$.kind==="decide"?t`<${sl} doc=${m} onClose=${()=>l(null)} onDone=${()=>{l(null),s.reload()}} />`:null}
    ${$&&$.kind==="send"?t`<${il} doc=${m} onClose=${()=>l(null)} onDone=${()=>{l(null),s.reload()}} />`:null}
    ${$&&$.kind==="attach"?t`<${ol} doc=${m} open=${a} onClose=${()=>l(null)} onDone=${()=>{l(null),s.reload()}} />`:null}
    ${$&&$.kind==="versions"?t`<${rl} doc=${m} onClose=${()=>l(null)} onRestored=${()=>{l(null),s.reload()}} />`:null}
  </${z}>`}function al({doc:e,onClose:n,onDone:a}){let[s,i]=h(""),[o,c]=j();return t`<${I} title="Soumettre à relecture" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" busy=${c} onClick=${()=>o(()=>C("mcca.reports.requestReview",{id:e.id,reviewer:s||void 0}),"Document soumis à relecture.").then(u=>u&&a())}>Soumettre</${p}>`}>
    <div class="muted">Un 2ᵉ agent doit relire et approuver le document avant sa signature. Sans relecteur désigné, n'importe quel agent habilité peut le relire.</div>
    <${f} label="Relecteur (facultatif)"><${lt} value=${s} onChange=${i} exclude=${[e.author_identifier]} placeholder="— Tout agent habilité —" /></${f}>
  </${I}>`}function sl({doc:e,onClose:n,onDone:a}){let[s,i]=h(""),[o,c]=j(),u=$=>o(()=>C("mcca.reports.review",{id:e.id,decision:$,note:s}),$==="approve"?"Document approuvé.":"Document renvoyé au rédacteur.").then(l=>l&&a());return t`<${I} wide title=${`Relecture — ${e.number}`} onClose=${n} footer=${t`<${p} onClick=${n}>Fermer</${p}>
    <${p} kind="danger" busy=${c} disabled=${s.trim().length<3} onClick=${()=>u("reject")}>Renvoyer en brouillon</${p}>
    <${p} kind="primary" busy=${c} onClick=${()=>u("approve")}>Approuver</${p}>`}>
    <div style="max-height:46vh;overflow:auto;background:var(--bg-2);padding:12px;border-radius:8px"><style>${Et}</style><${Na} markup=${e.paper} /></div>
    <${f} label="Remarques" hint="Obligatoires pour un renvoi."><${G} value=${s} onInput=${$=>i($.currentTarget.value)} /></${f}>
  </${I}>`}function il({doc:e,onClose:n,onDone:a}){let[s,i]=h(e.job||""),[o,c]=j();return t`<${I} title="Envoyer à une entreprise" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" icon="send" busy=${c} disabled=${!s} onClick=${()=>o(()=>C("mcca.reports.send",{id:e.id,job:s}),"Document envoyé à l'entreprise.").then(u=>u&&a())}>Envoyer</${p}>`}>
    <div class="muted">Le document signé est déposé dans l'Espace entreprise (documents reçus) et la direction est notifiée.</div>
    <${f} label="Entreprise destinataire"><${Ce} value=${s} onChange=${i} /></${f}>
  </${I}>`}function ol({doc:e,onClose:n,onDone:a}){let[s,i]=h("investigation"),[o,c]=h(""),u=T(s==="investigation"?"mcca.investigations.options":null,{},[s]),[$,l]=j();return t`<${I} title="Rattacher le document" onClose=${n} footer=${t`<${p} onClick=${n}>Annuler</${p}>
    <${p} kind="primary" busy=${l} disabled=${!o} onClick=${()=>$(()=>C("mcca.reports.attach",{id:e.id,refType:s,refId:o}),"Document rattaché.").then(r=>r&&a())}>Rattacher</${p}>`}>
    <${f} label="Rattacher à"><${R} value=${s} onChange=${r=>{i(r.currentTarget.value),c("")}} options=${[{value:"investigation",label:"Un dossier d'enquête"},{value:"case",label:"Un dossier citoyen (identifiant)"}]} /></${f}>
    ${s==="investigation"?t`<${f} label="Enquête" hint="Un document rattaché à une enquête devient interne (jamais transmis ni projeté)."><${R} value=${o} placeholder="Choisir…" onChange=${r=>c(r.currentTarget.value)}
          options=${(u.data||[]).map(r=>({value:r.id,label:`${r.number} — ${r.title}`}))} /></${f}>`:t`<${f} label="Identifiant du dossier citoyen"><${S} value=${o} onInput=${r=>c(r.currentTarget.value.trim())} /></${f}>`}
  </${I}>`}function rl({doc:e,onClose:n,onRestored:a}){let[s,i]=h(null),o=T(s?"mcca.reports.version":null,{id:e.id,version:s},[s]),[c,u]=j();return t`<${I} wide title=${`Versions — ${e.number}`} onClose=${n}>
    <div class="split" style="grid-template-columns:minmax(220px,280px) 1fr">
      <div class="list card flush">${e.versions.map($=>t`<div class=${"item"+(s===$.version?" on":"")} onClick=${()=>i($.version)}>
        <b>v${$.version}</b> <span class="muted">${$.note}</span><div class="faint" style="font-size:11.5px">${$.author_name} · ${N($.created_at)}</div></div>`)}</div>
      <div>${s?t`<${_} state=${o}>${$=>t`<div class="col">
        ${e.canEdit&&$.version!==e.version?t`<div class="row end"><${p} busy=${u} icon="refresh" onClick=${()=>c(()=>C("mcca.reports.restore",{id:e.id,version:$.version}),"Version restaurée.").then(l=>l&&a())}>Restaurer cette version</${p}></div>`:null}
        <style>${Et}</style><div class="paper" style="max-height:52vh;overflow:auto"><h1 style="font-size:18px">${$.title}</h1><div dangerouslySetInnerHTML=${{__html:$.html}}></div></div></div>`}</${_}>`:t`<${B} text="Choisissez une version." />`}</div>
    </div>
  </${I}>`}function ll({onClose:e}){let n=T("mcca.reports.templates",{},[]),[a,s]=h(null),[i,o]=j();return a?t`<${I} wide title=${a.isNew?"Nouveau modèle":`Modèle — ${a.label}`} onClose=${()=>s(null)} footer=${t`
      ${!a.isNew&&a.custom?t`<${p} kind="danger" busy=${o} onClick=${()=>i(()=>C("mcca.reports.templates.reset",{key:a.key}),"Modèle remis par défaut.").then(()=>{s(null),n.reload()})}>Remettre par défaut</${p}>`:null}
      <${p} onClick=${()=>s(null)}>Annuler</${p}>
      <${p} kind="primary" busy=${o} onClick=${()=>i(()=>C("mcca.reports.templates.save",a),"Modèle enregistré.").then(c=>{c&&(s(null),n.reload())})}>Enregistrer</${p}>`}>
      <div class="grid c3">
        <${f} label="Clé"><${S} value=${a.key} disabled=${!a.isNew} onInput=${c=>s({...a,key:c.currentTarget.value})} /></${f}>
        <${f} label="Nom"><${S} value=${a.label} onInput=${c=>s({...a,label:c.currentTarget.value})} /></${f}>
        <${f} label="Catégorie"><${R} value=${a.category} onChange=${c=>s({...a,category:c.currentTarget.value})} options=${Object.entries(n.data.categories).map(([c,u])=>({value:c,label:u}))} /></${f}>
      </div>
      <${f} label="Titre par défaut (variables acceptées)"><${S} value=${a.title} onInput=${c=>s({...a,title:c.currentTarget.value})} /></${f}>
      <${ee} label="Modèle actif" checked=${a.active!==!1} onChange=${c=>s({...a,active:c})} />
      <${Ba} docKey=${a.key+(a.isNew?":new":"")} initial=${a.body} onChange=${c=>s(u=>({...u,body:c}))} />
      <div class="faint" style="font-size:12px">Variables : ${n.data.variables.map(c=>`{{${c.key}}}`).join(" ")}</div>
    </${I}>`:t`<${I} wide title="Modèles de documents" onClose=${e} footer=${t`<${p} kind="primary" icon="plus" onClick=${()=>s({isNew:!0,key:"",label:"",category:"courrier",title:"",body:"<p></p>",active:!0})}>Nouveau modèle</${p}>`}>
    <${_} state=${n}>${c=>t`<${P} rows=${c.templates} rowKey="key" onRow=${u=>s({...u,active:!0})} columns=${[{key:"label",label:"Modèle",render:u=>t`${u.label} ${u.custom?t`<${k} tone="gold">personnalisé</${k}>`:null}`},{key:"category",label:"Catégorie",render:u=>c.categories[u.category]||u.category},{key:"public",label:"Diffusion",render:u=>u.public?t`<${k} tone="info">Transmissible</${k}>`:t`<${k}>Interne</${k}>`}]} />`}</${_}>
  </${I}>`}function cl({ref:e,onClose:n,onSaved:a}){let[s,i]=h({kind:"fin",job:"",ctrlType:e.ctrlTypes[0]||"",result:e.results[0]||"",notes:"",checks:{},manquements:[],conflict:!1,activite:"",lieu:"",constats:"",observations:"",suite:1,nextDays:0}),[o,c]=j(),u=r=>v=>i({...s,[r]:v&&v.currentTarget?v.currentTarget.type==="checkbox"?v.currentTarget.checked:v.currentTarget.value:v}),$=()=>o(()=>C("mcca.controls.save",s),"Contrôle enregistré.").then(r=>r&&a(r)),l=r=>i({...s,manquements:s.manquements.includes(r)?s.manquements.filter(v=>v!==r):[...s.manquements,r]});return t`<${I} wide title="Nouveau contrôle" onClose=${n} footer=${t`<${p} kind="primary" busy=${c} disabled=${!s.job} onClick=${$}>Enregistrer le PV</${p}>`}>
    <div class="grid c3">
      <${f} label="Type"><${R} value=${s.kind} onChange=${u("kind")} options=${[{value:"fin",label:"Financier"},{value:"hyg",label:"Hygiène et sécurité"}]} /></${f}>
      <${f} label="Entreprise"><${Ce} value=${s.job} onChange=${u("job")} required /></${f}>
      <${f} label="Résultat"><${R} value=${s.result} onChange=${u("result")} options=${e.results} /></${f}>
    </div>
    ${s.kind==="fin"?t`
      <${f} label="Nature du contrôle"><${R} value=${s.ctrlType} onChange=${u("ctrlType")} options=${e.ctrlTypes} /></${f}>
      <${b} title="Points de contrôle">${e.checks.map(r=>t`<div class="row between" style="margin-bottom:6px"><span>${r.label}</span>
        <${R} value=${s.checks[r.id]||"na"} onChange=${v=>i({...s,checks:{...s.checks,[r.id]:v.currentTarget.value}})} options=${[{value:"ok",label:"Conforme"},{value:"ko",label:"Non conforme"},{value:"na",label:"N/A"}]} /></div>`)}</${b}>
      <${b} title="Manquements constatés">${e.manquements.map(r=>t`<${ee} label=${`${r.article} — ${r.label}`} checked=${s.manquements.includes(r.article)} onChange=${()=>l(r.article)} />`)}</${b}>
    `:t`
      <${ee} label="J'atteste l'absence de conflit d'intérêts" checked=${s.conflict} onChange=${r=>i({...s,conflict:r})} />
      <div class="grid c2">
        <${f} label="Activité"><${R} value=${s.activite} placeholder="—" onChange=${u("activite")} options=${e.hygiene.activities||[]} /></${f}>
        <${f} label="Lieu"><${S} value=${s.lieu} onInput=${u("lieu")} /></${f}>
      </div>
      <${f} label="Constats"><${G} value=${s.constats} onInput=${u("constats")} /></${f}>
      <${f} label="Suite donnée"><${R} value=${s.suite} onChange=${r=>i({...s,suite:Number(r.currentTarget.value)})} options=${(e.hygiene.suites||[]).map((r,v)=>({value:v+1,label:typeof r=="string"?r:r.label}))} /></${f}>
      <${f} label="Observations"><${G} value=${s.observations} onInput=${u("observations")} /></${f}>
    `}
    <div class="grid c2">
      <${f} label="Notes"><${G} value=${s.notes} onInput=${u("notes")} /></${f}>
      <${f} label="Contre-visite dans (jours, 0 = aucune)"><${S} type="number" min="0" max="90" value=${s.nextDays} onInput=${u("nextDays")} /></${f}>
    </div>
  </${I}>`}function ul({open:e}){let n=T("mcca.controls.ref",{},[]),a=T("mcca.controls.list",{},[]),[s,i]=h(!1),[o,c]=h(null),u=se();return t`<${b} title="Contrôles" actions=${ie(u.role,"mcca.controls")&&n.data?t`<${p} icon="plus" onClick=${()=>i(!0)}>Nouveau contrôle</${p}>`:null}>
    <${_} state=${a}>${$=>t`<${P} onRow=${l=>c(l.id)} columns=${[{key:"number",label:"N°"},{key:"job_label",label:"Entreprise"},{key:"ctrl_type",label:"Type"},{key:"result",label:"Résultat",render:l=>t`<${k} tone=${Zt[l.result]||""}>${l.result}</${k}>`},{key:"agent_name",label:"Agent"},{key:"at",label:"Date",render:l=>N(l.at||l.created_at)}]} rows=${$} empty="Aucun contrôle." />`}</${_}>
    ${s?t`<${cl} ref=${n.data} onClose=${()=>i(!1)} onSaved=${()=>{i(!1),a.reload()}} />`:null}
    ${o?t`<${dl} id=${o} onClose=${()=>c(null)} open=${e} />`:null}
  </${b}>`}function dl({id:e,onClose:n,open:a}){let s=T("mcca.controls.get",{id:e},[e]);return t`<${I} wide title="Procès-verbal de contrôle" onClose=${n}>
    <${_} state=${s}>${i=>t`<div>
      <${te} items=${[["N°",i.number],["Entreprise",i.job_label],["Type",i.ctrl_type],["Résultat",i.result],["Agent",i.agent_name],["Date",N(i.at||i.created_at)]]} />
      ${i.data&&i.data.manquements&&i.data.manquements.length?t`<p><b>Manquements :</b> ${i.data.manquements.join(", ")}</p>`:null}
      ${i.data&&i.data.notes?t`<p style="white-space:pre-wrap">${i.data.notes}</p>`:null}
      ${i.data&&i.data.constats?t`<p style="white-space:pre-wrap"><b>Constats :</b> ${i.data.constats}</p>`:null}
      <div class="row"><${p} onClick=${()=>a&&a("mcca.reports",{template:"controle",prefill:{controlId:i.id,job:i.job}})}>Rédiger un rapport</${p}></div>
    </div>`}</${_}>
  </${I}>`}function $l(){let e=T("mcca.notices.list",{},[]),[n,a]=h(null),[s,i]=j(),o=se(),c=async(l,r)=>{let v=await O(r==="done"?"Mise en demeure respectée ?":"Mise en demeure non respectée ?","",{input:"Commentaire (optionnel)"});v===!1||v===null||s(()=>C("mcca.notices.close",{id:l.id,state:r,note:typeof v=="string"?v:""}),"Mise à jour.").then(e.reload)},u=()=>s(()=>C("mcca.notices.create",n),"Mise en demeure émise.").then(l=>{l&&(a(null),e.reload())}),$=ie(o.role,"mcca.controls");return t`<${b} title="Mises en demeure" actions=${$?t`<${p} icon="plus" onClick=${()=>a({job:"",motif:"",days:""})}>Nouvelle</${p}>`:null}>
    <${_} state=${e}>${l=>t`<${P} columns=${[{key:"number",label:"N°"},{key:"job_label",label:"Entreprise"},{key:"motif",label:"Motif"},{key:"due_at",label:"Échéance",render:r=>t`${U(r.due_at)} ${r.overdue?t`<${k} tone="bad">Dépassée</${k}>`:null}`},{key:"state",label:"État",render:r=>t`<${H} status=${r.state} map=${Ea} />`},{key:"x",label:"",render:r=>r.state==="open"&&$?t`<div class="row"><${p} size="sm" onClick=${()=>c(r,"done")}>Respectée</${p}><${p} size="sm" kind="danger" onClick=${()=>c(r,"failed")}>Non respectée</${p}></div>`:null}]} rows=${l} empty="Aucune mise en demeure." />`}</${_}>
    ${n?t`<${I} title="Mise en demeure" onClose=${()=>a(null)} footer=${t`<${p} kind="primary" busy=${i} disabled=${!n.job||!n.motif} onClick=${u}>Émettre</${p}>`}>
      <${f} label="Entreprise"><${Ce} value=${n.job} onChange=${l=>a({...n,job:l})} /></${f}>
      <${f} label="Motif"><${G} value=${n.motif} onInput=${l=>a({...n,motif:l.currentTarget.value})} /></${f}>
      <${f} label="Délai (jours)" hint="Vide = délai par défaut"><${S} type="number" min="1" max="30" value=${n.days} onInput=${l=>a({...n,days:l.currentTarget.value})} /></${f}>
    </${I}>`:null}
  </${b}>`}function pl(){let[e,n]=h("all"),a=T("mcca.sanctions.list",{status:e},[e]),[s,i]=h(null),[o,c]=j(),u=se(),$=ie(u.role,"mcca.taxWaive"),l=async(d,m)=>{let g=await O(m==="validate"?`Valider l'amende ${d.number} (${x(d.amount)}) ?`:`Annuler l'amende ${d.number} ?`,"",{danger:m==="cancel",input:"Commentaire (optionnel)"});g===!1||g===null||o(()=>C("mcca.sanctions.decide",{id:d.id,action:m,note:typeof g=="string"?g:""}),"Décision enregistrée.").then(a.reload)},r=async d=>{await O(`Marquer ${d.number} comme payée hors système ?`)&&o(()=>C("mcca.sanctions.markPaid",{id:d.id}),"Amende soldée.").then(a.reload)},v=()=>o(()=>C("mcca.sanctions.create",s),"Amende proposée.").then(d=>{d&&(i(null),a.reload())});return t`<${b} title="Amendes" actions=${t`<${R} value=${e} onChange=${d=>n(d.currentTarget.value)} options=${[{value:"all",label:"Toutes"},...Object.entries(Vn).map(([d,[m]])=>({value:d,label:m}))]} />
      ${ie(u.role,"mcca.controls")?t`<${p} icon="plus" onClick=${()=>i({job:"",motif:"",amount:""})}>Proposer</${p}>`:null}`}>
    <${_} state=${a}>${d=>t`<${P} columns=${[{key:"number",label:"N°"},{key:"job_label",label:"Entreprise"},{key:"motif",label:"Motif"},{key:"amount",label:"Montant",num:!0,render:m=>x(m.amount)},{key:"status",label:"Statut",render:m=>t`<${H} status=${m.status} map=${Vn} /> ${m.late?t`<${k} tone="bad">Retard</${k}>`:null}`},{key:"x",label:"",render:m=>$?t`<div class="row">
        ${m.status==="proposed"?t`<${p} size="sm" kind="primary" onClick=${()=>l(m,"validate")}>Valider</${p}>`:null}
        ${m.status==="validated"?t`<${p} size="sm" onClick=${()=>r(m)}>Payée</${p}>`:null}
        ${["proposed","validated"].includes(m.status)?t`<${p} size="sm" kind="ghost" onClick=${()=>l(m,"cancel")}>Annuler</${p}>`:null}</div>`:null}]} rows=${d} empty="Aucune amende." />`}</${_}>
    ${s?t`<${I} title="Proposer une amende" onClose=${()=>i(null)} footer=${t`<${p} kind="primary" busy=${c} disabled=${!s.job||!s.motif||!s.amount} onClick=${v}>Proposer</${p}>`}>
      <p class="muted">L'amende devra être validée par un responsable avant d'être exigible.</p>
      <${f} label="Entreprise"><${Ce} value=${s.job} onChange=${d=>i({...s,job:d})} /></${f}>
      <${f} label="Montant ($)"><${S} type="number" min="1" value=${s.amount} onInput=${d=>i({...s,amount:d.currentTarget.value})} /></${f}>
      <${f} label="Motif"><${G} value=${s.motif} onInput=${d=>i({...s,motif:d.currentTarget.value})} /></${f}>
    </${I}>`:null}
  </${b}>`}function ml(){let e=T("mcca.licences.list",{},[]),[n,a]=h(null),[s,i]=j(),o=se(),c=ie(o.role,"mcca.controls"),u=async(l,r)=>{let v=await O({suspend:"Suspendre la licence ?",withdraw:"Retirer la licence ?",restore:"Rétablir la licence ?"}[r],"",{danger:r!=="restore",input:"Motif"});v===!1||v===null||s(()=>C("mcca.licences.state",{id:l.id,action:r,reason:typeof v=="string"?v:""}),"Licence mise à jour.").then(e.reload)},$=()=>s(()=>C("mcca.licences.create",n),"Licence délivrée.").then(l=>{l&&(a(null),e.reload())});return t`<${b} title="Licences de compétition" actions=${c?t`<${p} icon="plus" onClick=${()=>a({job:"",holder:"",event:""})}>Délivrer</${p}>`:null}>
    <${_} state=${e}>${l=>t`<${P} columns=${[{key:"number",label:"N°"},{key:"job_label",label:"Entreprise"},{key:"holder",label:"Titulaire"},{key:"event",label:"Compétition"},{key:"ends_at",label:"Fin",render:r=>U(r.ends_at)},{key:"state",label:"État",render:r=>t`<${H} status=${r.state} map=${ja} />`},{key:"sheets",label:"Feuilles",num:!0,render:r=>(r.sheets||[]).length},{key:"x",label:"",render:r=>c?t`<div class="row">
        ${r.state==="active"?t`<${p} size="sm" onClick=${()=>u(r,"suspend")}>Suspendre</${p}><${p} size="sm" kind="danger" onClick=${()=>u(r,"withdraw")}>Retirer</${p}>`:null}
        ${r.state==="suspended"?t`<${p} size="sm" onClick=${()=>u(r,"restore")}>Rétablir</${p}>`:null}</div>`:null}]} rows=${l} empty="Aucune licence." />`}</${_}>
    ${n?t`<${I} title="Délivrer une licence" onClose=${()=>a(null)} footer=${t`<${p} kind="primary" busy=${i} onClick=${$}>Délivrer</${p}>`}>
      <${f} label="Entreprise"><${Ce} value=${n.job} onChange=${l=>a({...n,job:l})} /></${f}>
      <${f} label="Titulaire"><${S} value=${n.holder} onInput=${l=>a({...n,holder:l.currentTarget.value})} /></${f}>
      <${f} label="Nature de la compétition"><${S} value=${n.event} onInput=${l=>a({...n,event:l.currentTarget.value})} /></${f}>
    </${I}>`:null}
  </${b}>`}var vl=[{id:"controls",label:"Contrôles / PV"},{id:"notices",label:"Mises en demeure"},{id:"sanctions",label:"Amendes"},{id:"licences",label:"Licences"}];function nn(e){return function({params:a={},open:s}){let[i,o]=h(a.tab||e);return t`<${z} title="Contrôles et sanctions" sub="La saisie de fonds se fait uniquement en jeu (Séquestres)">
      <${Q} tabs=${vl} value=${i} onChange=${o} />
      <div style="height:10px"></div>
      ${i==="controls"?t`<${ul} open=${s} />`:i==="notices"?t`<${$l} />`:i==="sanctions"?t`<${pl} />`:t`<${ml} />`}
    </${z}>`}}function Ni(){let e=T("business.compliance",{},[]),[n,a]=j(),s=async i=>{await O(`Payer l'amende ${i.number} (${x(i.amount)}) depuis le compte de l'entreprise ?`)&&n(()=>C("business.compliance.pay",{id:i.id}),"Paiement lancé.").then(e.reload)};return t`<${_} state=${e}>${i=>t`<${z} title="Conformité" sub=${i.label}>
    <div class="grid c3">
      <${L} label="Reste à payer" value=${x(i.toPay)} tone=${i.toPay?"warn":"ok"} />
      <${L} label="Mises en demeure en cours" value=${i.notices.filter(o=>o.state==="open").length} />
      <${L} label="Contrôles reçus" value=${i.controls.length} />
    </div>
    <${b} title="Amendes"><${P} columns=${[{key:"number",label:"N°"},{key:"motif",label:"Motif"},{key:"amount",label:"Montant",num:!0,render:o=>x(o.amount)},{key:"due_at",label:"Échéance",render:o=>U(o.due_at)},{key:"status",label:"Statut",render:o=>t`<${H} status=${o.status} map=${Vn} /> ${o.late?t`<${k} tone="bad">Retard</${k}>`:null}`},{key:"x",label:"",render:o=>o.status==="validated"?t`<${p} size="sm" kind="primary" busy=${a} onClick=${()=>s(o)}>Payer</${p}>`:null}]} rows=${i.sanctions} empty="Aucune amende." /></${b}>
    <${b} title="Mises en demeure"><${P} columns=${[{key:"number",label:"N°"},{key:"motif",label:"Motif"},{key:"due_at",label:"Échéance",render:o=>U(o.due_at)},{key:"state",label:"État",render:o=>t`<${H} status=${o.state} map=${Ea} />`}]} rows=${i.notices} empty="Aucune mise en demeure." /></${b}>
    <${b} title="Contrôles"><${P} columns=${[{key:"number",label:"N°"},{key:"ctrl_type",label:"Type"},{key:"result",label:"Résultat",render:o=>t`<${k} tone=${Zt[o.result]||""}>${o.result}</${k}>`},{key:"at",label:"Date",render:o=>U(o.at)}]} rows=${i.controls} empty="Aucun contrôle." /></${b}>
    ${i.licences.length?t`<${b} title="Licences"><${P} columns=${[{key:"number",label:"N°"},{key:"holder",label:"Titulaire"},{key:"event",label:"Compétition"},{key:"state",label:"État",render:o=>t`<${H} status=${o.state} map=${ja} />`},{key:"ends_at",label:"Fin",render:o=>U(o.ends_at)}]} rows=${i.licences} /></${b}>`:null}
    ${i.documents.length?t`<${b} title="Documents officiels reçus"><${P} columns=${[{key:"number",label:"N°"},{key:"title",label:"Titre"},{key:"sent_at",label:"Reçu le",render:o=>U(o.sent_at)},{key:"signed_name",label:"Signé par"}]} rows=${i.documents} /></${b}>`:null}
  </${z}>`}</${_}>`}var ct=["pc","web"],an=["pc","tablet","web"];K({id:"mcca.home",title:"Ma journée",icon:"home",group:"mcca",need:"mcca",devices:ct,component:Si,order:1,size:[1e3,680]});K({id:"mcca.agenda",title:"Agenda",icon:"calendar",group:"mcca",need:"mcca",devices:an,component:Mi,order:5,size:[1e3,640]});K({id:"mcca.reports",title:"Rédaction",icon:"file",group:"mcca",need:"mcca.reports",devices:ct,component:Li,order:10,size:[1120,720]});K({id:"mcca.investigations",title:"Enquêtes",icon:"search",group:"mcca",need:"mcca.investigations",devices:ct,component:Ri,order:12,size:[1120,720]});K({id:"mcca.notes",title:"Notes",icon:"note",group:"mcca",need:"mcca.notes",devices:an,component:Ii,order:14,size:[900,640]});K({id:"mcca.controls",title:"Contrôles et sanctions",icon:"shield",group:"mcca",need:"mcca.view",devices:ct,component:nn("controls"),order:16,size:[1120,700]});K({id:"mcca.notices",title:"Mises en demeure",icon:"alert",group:"mcca",need:"mcca.view",devices:ct,component:nn("notices"),order:17,hidden:!0,size:[1120,700]});K({id:"mcca.sanctions",title:"Amendes",icon:"alert",group:"mcca",need:"mcca.view",devices:ct,component:nn("sanctions"),order:18,hidden:!0,size:[1120,700]});K({id:"mcca.licences",title:"Licences",icon:"file",group:"mcca",need:"mcca.view",devices:ct,component:nn("licences"),order:19,hidden:!0,size:[1120,700]});K({id:"mcca.budget",title:"Budget",icon:"chart",group:"gov",need:["mcca.budget","governor"],devices:ct,component:Di,order:30,size:[1100,700]});K({id:"mcca.legal",title:"Référence légale",icon:"book",group:"mcca",need:"mcca",devices:an,component:Pa,order:40,size:[900,680]});K({id:"citizen.laws",title:"Lois et règlements",icon:"book",group:"citizen",need:"any",devices:an,component:zi,order:40});K({id:"business.compliance",title:"Conformité",icon:"shield",group:"business",need:"boss",devices:an,component:Ni,order:30});var Pi=`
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
`,bl={number:"Référence",company:"Entreprise",label:"Entreprise",job_label:"Entreprise",name:"Nom",statut:"Statut juridique",sector:"Secteur",status:"Statut",state:"État",motif:"Motif",reason:"Motif",week:"Semaine",revenue:"Chiffre d'affaires",charges:"Charges",taxable:"Base imposable",tax:"Impôt",surcharge:"Majoration",total:"Total",amount:"Montant",weeks:"Durée (semaines)",due_at:"Échéance",decided_at:"Décision du",paid_at:"Payé le",created_at:"Émis le",declared_at:"Déclaré le",registered_at:"Immatriculée le",address:"Adresse",phone:"Téléphone",lawyer:"Représentant",rate:"Taux",late:"En retard",overdue:"Délai dépassé",title:"Objet"},fl=/^(revenue|charges|taxable|tax|surcharge|total|amount|deductible|nondeductible|donation|amount_proposed|amount_requested|balance)$/,gl=new Set(["header","body","html","text","id"]);function yl(e,n){return n==null||n===""?"—":typeof n=="boolean"?n?"Oui":"Non":fl.test(e)&&Number.isFinite(Number(n))?x(n):/_at$/.test(e)&&Number(n)>1e11?U(Number(n)):e==="rate"&&Number.isFinite(Number(n))?`${Number(n)<=1?Math.round(Number(n)*1e3)/10:n} %`:typeof n=="object"?Array.isArray(n)?n.map(a=>typeof a=="object"?JSON.stringify(a):String(a)).join(", "):"":String(n)}var hl={tax_summary:"Résumé d'imposition",company_public:"Fiche publique entreprise",subsidy_notice:"Avis de subvention",sanction:"Avis de sanction",notice:"Mise en demeure",document:"Document officiel"};function Fa({kind:e,data:n}){let a=n&&typeof n=="object"?n:{},s=Object.entries(a).filter(([c,u])=>!gl.has(c)&&(typeof u!="object"||u===null||Array.isArray(u))),i=typeof a.text=="string"?a.text:typeof a.body=="string"?a.body:"",o=a.header&&typeof a.header=="object"?a.header:{};return t`<div class="mir">
    <div class="mir-head"><${he} size=${58} /><div>
      <div class="k">${o.gov||"GOUVERNEMENT DE SAN ANDREAS"} · ${o.department||"DEPARTMENT OF THE TREASURY"}</div>
      <div class="h">${a.title&&typeof a.title=="string"?a.title:hl[e]||"Information"}</div>
    </div></div>
    <div class="mir-body">
      <dl class="mir-kv">${s.filter(([c])=>c!=="title").slice(0,14).map(([c,u])=>t`<dt>${bl[c]||c.replace(/_/g," ")}</dt><dd>${yl(c,u)}</dd>`)}</dl>
      ${i?t`<div class="mir-text">${i.replace(/<[^>]*>/g," ").slice(0,1800)}</div>`:null}
    </div>
    <div class="mir-foot">DOCUMENT PUBLIC · ÉCRAN VISITEUR · ${N(Date.now())}</div>
  </div>`}function qi(e){V(()=>{let n=a=>{let s=a.data;if(typeof s=="string")try{s=JSON.parse(s)}catch{return}s&&typeof s=="object"&&e(s)};return window.addEventListener("message",n),()=>window.removeEventListener("message",n)},[])}function Bi(){V(()=>{let e=document.createElement("style");return e.textContent=Pi,document.head.appendChild(e),document.body.style.background="#000",()=>e.remove()},[])}function kl(){let[e,n]=h(Date.now());return V(()=>{let a=setInterval(()=>n(Date.now()),15e3);return()=>clearInterval(a)},[]),new Date(e).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}function Fi(){Bi();let e=kl(),[n,a]=h({active:!1,agent:"",label:new URLSearchParams(location.search).get("label")||"",off:!1});return qi(s=>{s.type==="state"&&a(i=>({...i,...s}))}),n.off?t`<div class="dui-black"></div>`:t`<div class="dui"><div class=${n.active?"dui-screen":"dui-screen idle"}>
    <div class="dui-band">SECURE GOV-NET // LEVEL 3 CLEARANCE</div>
    <${he} size=${210} />
    <div class="t">ORION OS</div>
    ${n.active?t`<div class="s">SESSION EN COURS</div><div class="a">${n.agent?"Agent "+n.agent:"Agent habilité"}</div>`:t`<div class="s">EN VEILLE</div><div class="a">Poste réservé au Pôle Finance — M.C.C.A</div>`}
    <div class="l">${n.label||"POSTE ORION OS"}</div>
    <div class="c">${e}</div>
  </div></div>`}function Oi(){Bi();let[e,n]=h({hidden:!0,kind:null,data:null});return qi(a=>{a.type==="mirror"?n({hidden:!!a.hidden,kind:a.kind||null,data:a.data||null}):a.type==="hide"&&n({hidden:!0,kind:null,data:null})}),e.hidden?t`<div class="dui-black"></div>`:e.kind?t`<div class="dui"><${Fa} kind=${e.kind} data=${e.data} /></div>`:t`<div class="dui"><div class="dui-screen idle"><${he} size=${190} /><div class="t">GOUVERNEMENT</div><div class="s">ÉCRAN VISITEUR</div></div></div>`}var Vi=Pi;var Ui=!1;function xl(){V(()=>{if(Ui)return;Ui=!0;let e=document.createElement("style");e.textContent=Vi,document.head.appendChild(e)},[])}function wl(){xl();let e=se(),n=T("devices.screen.state"),[a,s]=j(),i=(c,u,$)=>a(()=>C(c,u),$).then(l=>(n.reload(),l)),o=async()=>{n.data&&n.data.screen&&!await O("Déplacer l'écran visiteur ?","L'écran actuel sera remplacé (masqué par défaut).")||await Ot("placeScreen",{})};return t`<${z} title="Affichage externe" sub="2ᵉ écran visiteur : seuls des documents publics peuvent y être projetés.">
    <${_} state=${n}>${c=>{let u=c.screen;return t`<div class="grid c2">
        <${b} title="Écran visiteur" actions=${u?t`<${k} tone=${u.hidden?"":"ok"}>${u.hidden?"Écran noir":"Affiché"}</${k}>`:null}>
          ${u?t`
            <div class="col">
              <${p} kind=${u.hidden?"primary":"danger"} icon=${u.hidden?"eye":"power"} busy=${s}
                onClick=${()=>i("devices.screen.hide",{hidden:!u.hidden},u.hidden?"Écran affiché.":"Écran masqué.")}>
                ${u.hidden?"Rallumer l'écran":"Masquer / Écran noir"}</${p}>
              <${te} items=${[["Poste",c.post.label],["Contenu",u.content?u.content.label:"Aucun"],u.content&&["Projeté par",`${u.content.by||"—"} · ${N(u.content.at)}`]]} />
              <div class="row wrap">
                ${u.content?t`<${p} size="sm" icon="x" busy=${s} onClick=${()=>i("devices.mirror.clear",{},"Projection retirée.")}>Retirer le contenu</${p}>`:null}
                ${e.device==="pc"?t`<${p} size="sm" icon="pin" onClick=${o}>Déplacer l'écran</${p}>`:null}
                <${p} size="sm" kind="ghost" icon="trash" busy=${s} onClick=${async()=>{await O("Retirer l'écran visiteur ?","",{danger:!0,okLabel:"Retirer"})&&i("devices.screen.remove",{},"Écran retiré.")}}>Retirer l'écran</${p}>
              </div>
            </div>`:t`<div class="col">
              <div class="alert info">Aucun écran visiteur n'est posé pour ce poste. Placez-le face au bureau, à moins de quelques mètres.</div>
              <div class="row"><${p} kind="primary" icon="monitor" onClick=${o}>Poser l'écran visiteur</${p}></div>
            </div>`}
        </${b}>
        <${b} title="Aperçu">
          ${u&&!u.hidden&&u.content?t`<div class="mirror-preview"><${Fa} kind=${u.content.kind} data=${u.content.data} /></div>`:t`<div class="mirror-preview"></div>`}
          <div class="faint" style="font-size:12px;margin-top:8px">Contenus projetables : ${c.kinds.length?c.kinds.map($=>$.label).join(", "):"—"}.
            Utilisez le bouton « Projeter » dans les applications concernées. Aucune donnée d'enquête, d'analyse ou de note interne ne peut être affichée.</div>
        </${b}>
      </div>`}}</${_}>
    ${!n.loading&&!n.data&&!n.error?t`<${B} />`:null}
  </${z}>`}K({id:"system.display",title:"Affichage externe",icon:"cast",group:"system",need:"mcca",devices:["pc"],component:wl,order:90,size:[920,560]});var Gi="orion.os.prefs",Hi={wallpaper:"seal",lockMin:10,iconSize:"md",hiddenIcons:[],sounds:!0,clock24:!0},Oa=new Set,gt=null;function sn(){if(!gt)try{gt={...Hi,...JSON.parse(localStorage.getItem(Gi)||"{}")}}catch{gt={...Hi}}return gt}function _l(e){gt={...sn(),...e};try{localStorage.setItem(Gi,JSON.stringify(gt))}catch{}for(let n of Oa)n(gt)}function Kn(){let[e,n]=h(sn());return V(()=>(Oa.add(n),()=>Oa.delete(n)),[]),[e,_l]}var on={seal:{label:"Sceau officiel",css:"radial-gradient(1200px 700px at 50% 40%, #13243F 0%, var(--navy-950) 70%)"},night:{label:"Nuit",css:"linear-gradient(160deg, #05080F 0%, #0B1628 60%, #101A2E 100%)"},gold:{label:"Or impérial",css:"radial-gradient(900px 600px at 70% 20%, rgba(212,175,55,.22) 0%, transparent 60%), linear-gradient(160deg, #0B1628, #111C30)"},grid:{label:"Grille tactique",css:"linear-gradient(rgba(212,175,55,.06) 1px, transparent 1px) 0 0/40px 40px, linear-gradient(90deg, rgba(212,175,55,.06) 1px, transparent 1px) 0 0/40px 40px, #0A1322"},slate:{label:"Ardoise",css:"linear-gradient(180deg, #1E293B, #0F172A)"}};function ut(e=880,n=120){if(sn().sounds)try{let a=window.AudioContext||window.webkitAudioContext;if(!a)return;let s=ut.ctx||(ut.ctx=new a),i=s.createOscillator(),o=s.createGain();i.frequency.value=e,o.gain.value=.06,i.connect(o),o.connect(s.destination),i.start(),i.stop(s.currentTime+n/1e3)}catch{}}var Wn=["pc","web"];function Cl({session:e}){let[n,a]=Kn(),s=je(e).filter(o=>!o.hidden&&o.desktop!==!1),i=(o,c)=>a({hiddenIcons:c?n.hiddenIcons.filter(u=>u!==o):[...n.hiddenIcons,o]});return t`<${z} title="Paramètres" sub="Préférences de ce poste (enregistrées localement).">
    <div class="grid c2">
      <${b} title="Apparence">
        <${f} label="Fond d'écran"><div class="row wrap" style="gap:8px">${Object.entries(on).map(([o,c])=>t`<button class=${"os-wp"+(n.wallpaper===o?" on":"")} style=${`background:${c.css}`} title=${c.label} onClick=${()=>a({wallpaper:o})}><span>${c.label}</span></button>`)}</div></${f}>
        <${f} label="Taille des icônes du bureau"><${R} value=${n.iconSize} onChange=${o=>a({iconSize:o.currentTarget.value})} options=${[{value:"sm",label:"Petites"},{value:"md",label:"Normales"},{value:"lg",label:"Grandes"}]} /></${f}>
        <${ee} label="Horloge sur 24 h" checked=${n.clock24} onChange=${o=>a({clock24:o})} />
        <${ee} label="Sons de l'interface" checked=${n.sounds} onChange=${o=>a({sounds:o})} />
      </${b}>
      <${b} title="Sécurité">
        <${f} label="Verrouillage automatique" hint="Écran de veille après inactivité (Ctrl+L pour verrouiller tout de suite).">
          <${R} value=${String(n.lockMin)} onChange=${o=>a({lockMin:Number(o.currentTarget.value)})} options=${[0,2,5,10,15,30].map(o=>({value:String(o),label:o?`Après ${o} min`:"Jamais"}))} />
        </${f}>
        <h4 style="margin:12px 0 6px">Raccourcis clavier</h4>
        <div class="col" style="gap:4px;font-size:12.5px">
          ${[["Ctrl + Espace","Menu ORION"],["Ctrl + K","Recherche globale"],["Ctrl + L","Verrouiller le poste"],["Ctrl + D","Afficher le bureau"],["Ctrl + Q","Fermer la fenêtre active"],["Alt + &darr; / &uarr;","Fenêtre suivante"]].map(([o,c])=>t`<div class="row between"><code class="mono">${o}</code><span class="faint">${c}</span></div>`)}
        </div>
      </${b}>
    </div>
    <${b} title="Icônes du bureau">
      <div class="grid c3">${s.map(o=>t`<${ee} label=${o.title} checked=${!n.hiddenIcons.includes(o.id)} onChange=${c=>i(o.id,c)} />`)}</div>
    </${b}>
  </${z}>`}var Ki={company:["Entreprise","building"],person:["Personne","user"],investigation:["Enquête","folder"],warrant:["Mandat","gavel"],app:["Application","grid"]};function Al({params:e={},open:n,session:a}){let[s,i]=h(e.q||""),[o,c]=h(null),[u,$]=h(0),l=be(null);V(()=>{l.current&&l.current.focus()},[e._t]),V(()=>{let d=s.trim();if(d.length<2){c(null);return}let m=je(a).filter(y=>!y.hidden&&y.title.toLowerCase().includes(d.toLowerCase())).slice(0,5).map(y=>({kind:"app",label:y.title,sub:"Ouvrir l'application",app:y.id,params:{}}));c(m);let g=setTimeout(()=>C("search.global",{q:d}).then(y=>c([...m,...y])).catch(()=>{}),250);return()=>clearTimeout(g)},[s]);let r=d=>d&&n&&n(d.app,d.params);return t`<div class="col" style="padding:16px;gap:10px">
    <div class="row" style="gap:8px"><${ne} name="search" /><input ref=${l} class="input grow" style="font-size:16px" placeholder="Entreprise, personne, n° d'enquête, n° de mandat, application…" value=${s} onInput=${d=>{i(d.currentTarget.value),$(0)}} onKeyDown=${d=>{o&&(d.key==="ArrowDown"&&(d.preventDefault(),$(m=>Math.min(o.length-1,m+1))),d.key==="ArrowUp"&&(d.preventDefault(),$(m=>Math.max(0,m-1))),d.key==="Enter"&&r(o[u]))}} /></div>
    ${o?o.length?t`<div class="list">${o.map((d,m)=>t`<div class=${"item"+(m===u?" on":"")} onMouseEnter=${()=>$(m)} onClick=${()=>r(d)}>
        <div class="row" style="gap:10px"><${ne} name=${Ki[d.kind][1]} /><div class="grow"><b>${d.label}</b><div class="faint" style="font-size:12px">${d.sub}</div></div><${k}>${Ki[d.kind][0]}</${k}></div></div>`)}</div>`:t`<${B} text="Aucun résultat." />`:t`<${B} icon="search" text="Tapez au moins 2 caractères." />`}
  </div>`}var Tl=/^[\d+\-*/().,%\s]*$/;function Sl(e){let n=String(e).replace(/,/g,".").replace(/(\d+(?:\.\d+)?)%/g,"($1/100)");if(!Tl.test(e)||!n.trim())return null;try{let a=Function(`"use strict";return (${n})`)();return Number.isFinite(a)?Math.round(a*1e8)/1e8:null}catch{return null}}function Ml(){let[e,n]=h(""),[a,s]=h([]),[i,o]=h(""),[c,u]=h("20"),$=Sl(e),l=m=>{if(m==="C")return n("");if(m==="⌫")return n(g=>g.slice(0,-1));if(m==="="){$!==null&&(s(g=>[`${e} = ${$}`,...g].slice(0,12)),n(String($)));return}n(g=>g+m)},r=["C","⌫","%","/","7","8","9","*","4","5","6","-","1","2","3","+","0",".","(",")"],v=Number(i)||0,d=Number(String(c).replace(",","."))||0;return t`<div class="grid c2" style="padding:14px;gap:14px">
    <${b} title="Calculatrice">
      <input class="input mono" style="font-size:20px;text-align:right" value=${e} onInput=${m=>n(m.currentTarget.value)} onKeyDown=${m=>m.key==="Enter"&&l("=")} />
      <div class="mono faint" style="text-align:right;min-height:20px;margin:4px 0 8px">${$!==null&&e?"= "+$.toLocaleString("fr-FR"):""}</div>
      <div class="os-calc">${r.map(m=>t`<button class="btn" onClick=${()=>l(m)}>${m}</button>`)}<button class="btn primary" style="grid-column:span 4" onClick=${()=>l("=")}>=</button></div>
      ${a.length?t`<div class="faint mono" style="font-size:12px;margin-top:8px">${a.map(m=>t`<div>${m}</div>`)}</div>`:null}
    </${b}>
    <${b} title="Calcul fiscal rapide">
      <${f} label="Montant ($)"><${S} type="number" value=${i} onInput=${m=>o(m.currentTarget.value)} /></${f}>
      <${f} label="Taux (%)"><${S} value=${c} onInput=${m=>u(m.currentTarget.value)} /></${f}>
      <div class="col" style="gap:6px;margin-top:8px">
        <div class="row between"><span>Montant de la taxe / amende</span><b class="num gold">${x(v*d/100)}</b></div>
        <div class="row between"><span>Montant + taxe</span><b class="num">${x(v*(1+d/100))}</b></div>
        <div class="row between"><span>Net après prélèvement</span><b class="num">${x(v*(1-d/100))}</b></div>
      </div>
    </${b}>
  </div>`}var Va=e=>String(e).padStart(2,"0"),Jn=e=>{let n=Math.max(0,Math.round(e/1e3));return`${Va(Math.floor(n/3600))}:${Va(Math.floor(n/60)%60)}:${Va(n%60)}`};function zl(){let[e,n]=h(Date.now()),[a,s]=h({start:null,acc:0,laps:[]}),[i,o]=h("5"),[c,u]=h(null),$=be(!1);V(()=>{let v=setInterval(()=>n(Date.now()),250);return()=>clearInterval(v)},[]);let l=a.acc+(a.start?e-a.start:0),r=c?c-e:0;return V(()=>{c&&r<=0&&!$.current&&($.current=!0,ut(880,200),setTimeout(()=>ut(660,300),260))},[c,r<=0]),t`<div class="grid c2" style="padding:14px;gap:14px">
    <${b} title="Chronomètre">
      <div class="mono" style="font-size:38px;text-align:center;margin:10px 0">${Jn(l)}</div>
      <div class="row center" style="gap:8px;justify-content:center">
        ${a.start?t`<${p} onClick=${()=>s(v=>({...v,acc:l,start:null}))}>Pause</${p}>`:t`<${p} kind="primary" onClick=${()=>s(v=>({...v,start:Date.now()}))}>Démarrer</${p}>`}
        <${p} disabled=${!a.start} onClick=${()=>s(v=>({...v,laps:[l,...v.laps].slice(0,20)}))}>Tour</${p}>
        <${p} kind="ghost" onClick=${()=>s({start:null,acc:0,laps:[]})}>Remise à zéro</${p}>
      </div>
      ${a.laps.length?t`<div class="mono faint" style="margin-top:10px;font-size:12px">${a.laps.map((v,d)=>t`<div>Tour ${a.laps.length-d} — ${Jn(v)}</div>`)}</div>`:null}
    </${b}>
    <${b} title="Minuteur" actions=${c&&r<=0?t`<${k} tone="bad">Terminé</${k}>`:null}>
      <div class=${"mono"+(c&&r<=0?" bad":"")} style="font-size:38px;text-align:center;margin:10px 0">${Jn(c?r:Number(i)*6e4)}</div>
      <div class="row" style="gap:8px;justify-content:center">
        <${R} value=${i} onChange=${v=>o(v.currentTarget.value)} options=${[1,2,5,10,15,20,30,45,60].map(v=>({value:String(v),label:`${v} min`}))} />
        ${c?t`<${p} kind="ghost" onClick=${()=>u(null)}>Arrêter</${p}>`:t`<${p} kind="primary" onClick=${()=>{$.current=!1,u(Date.now()+Number(i)*6e4)}}>Lancer</${p}>`}
      </div>
      <div class="faint" style="font-size:12px;margin-top:10px;text-align:center">Pratique pour les délais de contrôle et les mises en demeure.</div>
    </${b}>
  </div>`}K({id:"system.search",title:"Recherche",icon:"search",group:"system",need:"mcca",devices:Wn,component:Al,order:1,size:[720,520]});K({id:"system.calc",title:"Calculatrice",icon:"scale",group:"system",need:"any",devices:Wn,component:Ml,order:90,size:[820,520]});K({id:"system.timer",title:"Minuteur & chrono",icon:"clock",group:"system",need:"any",devices:Wn,component:zl,order:91,size:[780,460]});K({id:"system.settings",title:"Paramètres",icon:"settings",group:"system",need:"any",devices:Wn,component:Cl,order:99,size:[900,640]});function rn(){let[e,n]=h({loading:!0,data:null,error:null}),a=async()=>{try{n({loading:!1,data:await C("session.open"),error:null})}catch(s){n({loading:!1,data:null,error:s.message,code:s.code})}};return V(()=>{a()},[]),{...e,reload:a}}function Qn({seconds:e=!1}){let[n,a]=h(new Date);V(()=>{let i=setInterval(()=>a(new Date),e?1e3:5e3);return()=>clearInterval(i)},[e]);let s=sn().clock24===!1;return t`<span class="num">${n.toLocaleTimeString(s?"en-US":"fr-FR",{hour:"2-digit",minute:"2-digit",second:e?"2-digit":void 0,hour12:s})}</span>`}function jt({network:e}){let n=e&&e.mode,a={online:["ONLINE VPS","ok","wifi"],offline:["VPS HORS LIGNE","warn","wifiOff"],local:["LOCAL AUTONOME","info","network"],web:["SITE GOUV-NET","gold","wifi"]},[s,i,o]=a[n]||["—","","network"];return t`<span class=${re("badge",i)} title=${e&&e.lastSync?"Dernière synchro "+$e(e.lastSync):""}><${ne} name=${o} size=${13} />${s}</span>`}function Lt({unread:e=0,onOpenLink:n}){let[a,s]=h(!1),[i,o]=h(e),c=T(a?"notifications.list":null,{},[a]);V(()=>o(e),[e]);let u=async()=>{try{await C("notifications.read",{all:!0}),o(0),c.reload()}catch($){ve($.message,"bad")}};return t`<div style="position:relative">
    <${p} kind="ghost" size="sm" icon="bell" onClick=${()=>s(!a)}>${i?t`<span class="badge bad" style="padding:0 6px">${i}</span>`:null}</${p}>
    ${a?t`<div class="card" style="position:absolute;right:0;top:34px;width:340px;max-height:420px;overflow:auto;z-index:4000;box-shadow:var(--shadow)">
      <div class="row between"><h3 class="card-title" style="margin:0">Notifications</h3><${p} size="sm" kind="ghost" onClick=${u}>Tout lire</${p}></div>
      ${(c.data||[]).map($=>t`<div style=${`padding:8px 0;border-bottom:1px solid var(--line);${$.read_at?"opacity:.6":""}`} onClick=${()=>{$.link&&n&&(n($.link),s(!1))}}>
        <div style="font-weight:600">${$.title}</div><div class="muted" style="font-size:12.5px">${$.body}</div><div class="faint" style="font-size:11px">${$e($.created_at)}</div></div>`)}
      ${c.data&&!c.data.length?t`<div class="empty">Aucune notification.</div>`:null}
    </div>`:null}
  </div>`}function Nt(e){let n=/^app:([\w.-]+)(?:\?(.*))?$/.exec(String(e||""));return n?{appId:n[1],params:Object.fromEntries(new URLSearchParams(n[2]||""))}:null}var ln=10;function Yn({session:e,onExit:n}){let a=je(e),[s,i]=h([]),[o,c]=h(!1),[u,$]=h(""),l=be(null),[r]=Kn(),[v,d]=h(!1),[m,g]=h(null),y=be(Date.now()),w=(E,Y={})=>{let W=Te(E);!W||!a.includes(W)||(c(!1),i(we=>{let Se=we.find(Pt=>Pt.appId===E&&!W.multi);if(Se)return we.map(Pt=>Pt===Se?{...Pt,params:{...Y,_t:Date.now()},min:!1,z:++ln}:Pt);let[yt,so]=W.size||[1040,680],Ha=we.length%6,$n=l.current?l.current.getBoundingClientRect():{width:1600,height:900};return[...we,{wid:Math.random().toString(36).slice(2),appId:E,params:Y,x:Math.max(10,Math.min(124+Ha*34,$n.width-yt-10)),y:Math.max(10,24+Ha*28),w:Math.min(yt,$n.width-20),h:Math.min(so,$n.height-20),z:++ln,max:$n.width<1100,min:!1}]}))},A=(E,Y)=>i(W=>W.map(we=>we.wid===E?{...we,...Y}:we)),D=E=>i(Y=>Y.filter(W=>W.wid!==E)),q=E=>A(E,{z:++ln,min:!1}),M=()=>{c(!1),g(null),d(!0),ut(520,90)},F=()=>i(E=>E.map(Y=>({...Y,min:!0}))),J=()=>i(E=>E.map((Y,W)=>({...Y,min:!1,max:!1,x:40+W%8*30,y:20+W%8*28,z:++ln}))),X=E=>i(Y=>{if(!Y.length)return Y;let W=[...Y].sort((Se,yt)=>Se.z-yt.z),we=E>0?W[0]:W[W.length-2]||W[0];return Y.map(Se=>Se===we?{...Se,min:!1,z:++ln}:Se)});V(()=>{let E=W=>{if(y.current=Date.now(),!v){if(W.key==="Escape"&&!document.querySelector(".modal-bg")){o&&c(!1),m&&g(null);return}if(W.ctrlKey&&W.code==="Space")W.preventDefault(),$(""),c(we=>!we);else if(W.ctrlKey&&W.key.toLowerCase()==="k")W.preventDefault(),w("system.search",{});else if(W.ctrlKey&&W.key.toLowerCase()==="l")W.preventDefault(),M();else if(W.ctrlKey&&W.key.toLowerCase()==="d")W.preventDefault(),F();else if(W.ctrlKey&&W.key.toLowerCase()==="q"){W.preventDefault();let we=s.filter(Se=>!Se.min).sort((Se,yt)=>yt.z-Se.z)[0];we&&D(we.wid)}else W.altKey&&(W.key==="ArrowDown"||W.key==="ArrowUp")&&(W.preventDefault(),X(W.key==="ArrowDown"?1:-1))}},Y=()=>{y.current=Date.now()};return window.addEventListener("keydown",E),window.addEventListener("mousemove",Y),window.addEventListener("mousedown",Y),()=>{window.removeEventListener("keydown",E),window.removeEventListener("mousemove",Y),window.removeEventListener("mousedown",Y)}},[o,m,v,s]),V(()=>{if(!r.lockMin)return;let E=setInterval(()=>{!v&&Date.now()-y.current>r.lockMin*6e4&&M()},15e3);return()=>clearInterval(E)},[r.lockMin,v]);let ye={...e,openApp:w},ce={};for(let E of a)E.hidden||(ce[E.group]=ce[E.group]||[]).push(E);let Z=u?a.filter(E=>!E.hidden&&E.title.toLowerCase().includes(u.toLowerCase())):null,fe=s.filter(E=>!E.min).sort((E,Y)=>Y.z-E.z)[0],dn=(on[r.wallpaper]||on.seal).css,Xn=a.filter(E=>E.desktop!==!1&&!E.hidden&&!r.hiddenIcons.includes(E.id));return t`<${Ee.Provider} value=${ye}><div class=${re("os","icons-"+r.iconSize)} style=${`background:${dn}`}>
    <div class="os-top">
      <${he} size=${26} />
      <div class="classif">SECURE GOV-NET // LEVEL 3 CLEARANCE</div>
      <div class="grow"></div>
      <span class="faint" style="font-size:12px">${e.post?"Poste : "+e.post:"Session web"}</span>
      <${jt} network=${e.network} />
      <${Lt} unread=${e.unread} onOpenLink=${E=>{let Y=Nt(E);Y&&w(Y.appId,Y.params)}} />
      <span style="font-size:12.5px"><b>${e.role.name}</b> <span class="faint">· ${e.role.governor?"Gouverneur":e.role.service&&e.role.service.gradeLabel||e.role.gradeLabel}</span></span>
      <${Qn} />
      <${p} kind="ghost" size="sm" icon="search" title="Recherche (Ctrl+K)" onClick=${()=>w("system.search",{})} />
      <${p} kind="ghost" size="sm" icon="lock" title="Verrouiller (Ctrl+L)" onClick=${M} />
      <${p} kind="ghost" size="sm" icon="power" title="Fermer la session" onClick=${n} />
    </div>
    <div class="os-desk" ref=${l} onMouseDown=${E=>{E.target===E.currentTarget&&(c(!1),g(null))}}
      onContextMenu=${E=>{if(E.target!==E.currentTarget)return;E.preventDefault();let Y=E.currentTarget.getBoundingClientRect();g({x:E.clientX-Y.left,y:E.clientY-Y.top})}}>
      <div class="os-wall"><${he} size=${190} /><div class="os-wall-t">U.S. FIELD OPERATIONS TERMINAL</div><div class="os-wall-s">ORION OS · Pôle Finance — M.C.C.A</div></div>
      <div class="os-icons">${Xn.map(E=>t`<button class="os-icon" onDblClick=${()=>w(E.id)} onClick=${Y=>{Y.detail===1&&window.matchMedia("(pointer:coarse)").matches&&w(E.id)}}>
        <span class="os-icon-i"><${ne} name=${E.icon} size=${24} /></span><span>${E.title}</span></button>`)}</div>
      ${s.map(E=>t`<${Wi} key=${E.wid} w=${E} desk=${l} active=${fe&&fe.wid===E.wid} onFocus=${()=>q(E.wid)} onClose=${()=>D(E.wid)} onPatch=${Y=>A(E.wid,Y)}>
        ${(()=>{let W=Te(E.appId).component;return t`<${W} params=${E.params} open=${w} close=${()=>D(E.wid)} session=${ye} />`})()}
      </${Wi}>`)}
      ${m?t`<div class="os-ctx" style=${`left:${m.x}px;top:${m.y}px`} onMouseDown=${E=>E.stopPropagation()}>
        ${[["search","Rechercher…",()=>w("system.search",{})],["grid","Réorganiser les fenêtres",J],["min","Afficher le bureau",F],["clock","Minuteur & chrono",()=>w("system.timer")],["settings","Paramètres",()=>w("system.settings")],["lock","Verrouiller",M]].map(([E,Y,W])=>t`<button onClick=${()=>{g(null),W()}}><${ne} name=${E} size=${15} /><span>${Y}</span></button>`)}
      </div>`:null}
      ${o?t`<div class="os-menu" onMouseDown=${E=>E.stopPropagation()}>
        <input class="input" placeholder="Rechercher une application…" value=${u} onInput=${E=>$(E.currentTarget.value)} autoFocus />
        <div class="os-menu-list">${Z?Z.map(E=>t`<${Ji} a=${E} open=${w} />`):Object.entries(ce).map(([E,Y])=>t`<div class="os-menu-g">${At[E]||E}</div>${Y.map(W=>t`<${Ji} a=${W} open=${w} />`)}`)}</div>
      </div>`:null}
    </div>
    <div class="os-task">
      <button class=${re("os-start",o&&"on")} onClick=${()=>{$(""),c(!o)}}><${he} size=${22} /><span>ORION</span></button>
      ${s.map(E=>{let Y=Te(E.appId);return t`<button class=${re("os-tab",fe&&fe.wid===E.wid&&"on",E.min&&"min")}
        onClick=${()=>fe&&fe.wid===E.wid?A(E.wid,{min:!0}):q(E.wid)}><${ne} name=${Y.icon} size=${15} /><span class="ellipsis">${Y.title}</span></button>`})}
      <div class="grow"></div>
      <button class="os-tray" title="Calculatrice" onClick=${()=>w("system.calc")}><${ne} name="scale" size=${15} /></button>
      <button class="os-tray" title="Minuteur & chrono" onClick=${()=>w("system.timer")}><${ne} name="clock" size=${15} /></button>
      <button class="os-tray os-showdesk" title="Afficher le bureau (Ctrl+D)" onClick=${F}></button>
    </div>
    ${v?t`<${Dl} session=${e} onUnlock=${()=>{y.current=Date.now(),d(!1),ut(990,80)}} />`:null}
    <${_t} /><${Ct} />
  </div></${Ee.Provider}>`}function Dl({session:e,onUnlock:n}){let[a,s]=h(new Date);return V(()=>{let i=setInterval(()=>s(new Date),1e3);return()=>clearInterval(i)},[]),V(()=>{let i=o=>{(o.key==="Enter"||o.key===" ")&&n()};return window.addEventListener("keydown",i),()=>window.removeEventListener("keydown",i)},[]),t`<div class="os-lock" onClick=${n}>
    <${he} size=${110} />
    <div class="os-lock-t">${a.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}</div>
    <div class="os-lock-d">${a.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"})}</div>
    <div class="os-lock-u"><${ne} name="lock" size=${16} /> Session de <b>${e.role.name}</b> verrouillée</div>
    <div class="faint" style="font-size:12px">Cliquez ou appuyez sur Entrée pour reprendre</div>
  </div>`}var Ji=({a:e,open:n})=>t`<button class="os-menu-i" onClick=${()=>n(e.id)}><${ne} name=${e.icon} /><span>${e.title}</span></button>`;function Wi({w:e,desk:n,active:a,onFocus:s,onClose:i,onPatch:o,children:c}){let u=Te(e.appId),$=(r,v)=>{if(e.max&&v==="move")return;r.preventDefault(),s();let d=r.clientX,m=r.clientY,g={x:e.x,y:e.y,w:e.w,h:e.h},y=n.current.getBoundingClientRect(),w=D=>{let q=D.clientX-d,M=D.clientY-m;o(v==="move"?{x:Math.max(-g.w+120,Math.min(y.width-120,g.x+q)),y:Math.max(0,Math.min(y.height-40,g.y+M))}:{w:Math.max(420,g.w+q),h:Math.max(300,g.h+M)})},A=()=>{window.removeEventListener("mousemove",w),window.removeEventListener("mouseup",A)};window.addEventListener("mousemove",w),window.addEventListener("mouseup",A)},l=e.max?`inset:0;z-index:${e.z}`:`left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;z-index:${e.z}`;return t`<div class=${re("os-win",a&&"on",e.min&&"hide",e.max&&"max")} style=${l} onMouseDown=${s}>
    <div class="os-win-bar" onMouseDown=${r=>$(r,"move")} onDblClick=${()=>o({max:!e.max})}>
      <${ne} name=${u.icon} size=${15} /><span class="grow ellipsis">${u.title}</span>
      <button onMouseDown=${r=>r.stopPropagation()} onClick=${()=>o({min:!0})}><${ne} name="min" size=${14} /></button>
      <button onMouseDown=${r=>r.stopPropagation()} onClick=${()=>o({max:!e.max})}><${ne} name=${e.max?"restore":"max"} size=${13} /></button>
      <button class="x" onMouseDown=${r=>r.stopPropagation()} onClick=${i}><${ne} name="x" size=${14} /></button>
    </div>
    <div class="os-win-body">${c}</div>
    ${e.max?null:t`<div class="os-win-rs" onMouseDown=${r=>$(r,"size")}></div>`}
  </div>`}var Qi=`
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
`;function Ua({session:e,onExit:n,initialApp:a,groups:s}){let i=je(e).filter(m=>!s||s.includes(m.group)||m.group==="system"),[o,c]=h(a&&Te(a)&&i.includes(Te(a))?[{appId:a,params:{}}]:[]),u=o[o.length-1],$=(m,g={})=>{let y=Te(m);y&&i.includes(y)&&c(w=>[...w,{appId:m,params:g}])},l=()=>c(m=>m.slice(0,-1)),r={...e,openApp:$},v={};for(let m of i)m.hidden||(v[m.group]=v[m.group]||[]).push(m);let d=u&&Te(u.appId);return t`<${Ee.Provider} value=${r}><div class="tab-frame"><div class="tab">
    <div class="tab-top">
      <${he} size=${22} /><span class="classif">U.S. FIELD OPERATIONS TERMINAL</span><div class="grow"></div>
      <${jt} network=${e.network} />
      <${Lt} unread=${e.unread} onOpenLink=${m=>{let g=Nt(m);g&&$(g.appId,g.params)}} />
      <${Qn} />
    </div>
    ${d?t`<div class="tab-bar"><${p} kind="ghost" size="sm" icon="back" onClick=${l}>Retour</${p}><b class="grow ellipsis">${d.title}</b><${p} kind="ghost" size="sm" icon="home" onClick=${()=>c([])} /></div>
      <div class="tab-body">${t`<${d.component} params=${u.params} open=${$} close=${l} session=${r} />`}</div>`:t`<div class="tab-body tab-home">
      <div class="tab-hello"><div><div class="faint" style="font-size:12px">Bienvenue</div><div style="font:600 20px var(--font-serif)">${e.role.name}</div>
        <div class="muted" style="font-size:12.5px">${[e.role.service&&e.role.service.label,e.role.boss&&"Direction · "+e.role.boss.label,e.role.judge&&"Magistrat",e.role.governor&&"Gouverneur"].filter(Boolean).join(" · ")||"Citoyen"}</div></div></div>
      ${Object.entries(v).map(([m,g])=>t`<div class="tab-g">${At[m]||m}</div><div class="tab-grid">${g.map(y=>t`<button class="tab-app" onClick=${()=>$(y.id)}><span class="tab-app-i"><${ne} name=${y.icon} size=${26} /></span><span>${y.title}</span></button>`)}</div>`)}
      ${i.length?null:t`<div class="empty">Aucune application disponible.</div>`}
    </div>`}
    <div class="tab-home-bar"><button onClick=${()=>o.length?c([]):n()} title=${o.length?"Accueil":"Ranger la tablette"}></button></div>
    <${_t} /><${Ct} />
  </div></div></${Ee.Provider}>`}var Yi=`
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
`;function Xi(){let[e,n]=h(!!xt.token);return V(()=>Cs(()=>n(!1)),[]),e?t`<${Rl} onLogout=${()=>{Ts(),n(!1)}} />`:t`<${Il} onDone=${()=>n(!0)} />`}function Il({onDone:e}){let[n,a]=h(""),[s,i]=h(""),[o,c]=h(""),[u,$]=h(!1);return t`<div class="login-bg"><form class="login-card" onSubmit=${async r=>{r.preventDefault(),$(!0),c("");try{await As(n.trim(),s),e()}catch(v){c(v.message)}finally{$(!1)}}}>
    <div class="row" style="gap:14px"><${he} size=${58} /><div><div class="classif">SECURE GOV-NET</div><div style="font:600 22px var(--font-serif)">Portail du Gouvernement</div><div class="muted" style="font-size:12.5px">État de San Andreas · Accès réservé</div></div></div>
    <${f} label="Identifiant"><${S} value=${n} onInput=${r=>a(r.currentTarget.value)} autoComplete="username" placeholder="prenom.nom" required /></${f}>
    <${f} label="Mot de passe" hint="Le mot de passe se choisit en jeu : tablette → Mon compte → Accès au site."><${S} type="password" value=${s} onInput=${r=>i(r.currentTarget.value)} autoComplete="current-password" required /></${f}>
    ${o?t`<div class="alert bad">${o}</div>`:null}
    <${p} kind="primary" busy=${u} type="submit" style="justify-content:center;height:38px">Se connecter</${p}>
    <div class="faint" style="font-size:11.5px;text-align:center">Toute connexion est journalisée. Usage frauduleux passible de poursuites.</div>
  </form></div>`}function Rl({onLogout:e}){let n=rn(),[a,s]=h(null),[i,o]=h(!1),[c,u]=h(!1);if(n.loading)return t`<${Me} text="Ouverture de la session…" />`;if(n.error)return t`<div class="login-bg"><div class="login-card"><div class="alert bad">${n.error}</div><${p} onClick=${e}>Retour</${p}></div></div>`;let $={...n.data,refresh:n.reload},l=je($);if(i)return t`<${Yn} session=${$} onExit=${()=>o(!1)} />`;let r=(y,w={})=>{let A=Te(y);A&&l.includes(A)&&(s({appId:y,params:{...w,_t:Date.now()}}),u(!1))},v={...$,openApp:r},d={};for(let y of l)y.hidden||(d[y.group]=d[y.group]||[]).push(y);let m=a?Te(a.appId):l[0],g=a?a.params:{};return t`<${Ee.Provider} value=${v}><div class="web">
    <header class="web-top">
      <button class="btn ghost sm web-burger" onClick=${()=>u(!c)}><${ne} name="menu" /></button>
      <${he} size=${30} /><div><div class="classif" style="font-size:9.5px">SECURE GOV-NET</div><div style="font:600 15px var(--font-serif)">Portail du Gouvernement</div></div>
      <div class="grow"></div>
      <${jt} network=${$.network} />
      ${$.role.mcca||$.role.governor?t`<${p} size="sm" icon="monitor" onClick=${()=>o(!0)}>Orion OS</${p}>`:null}
      <${Lt} unread=${$.unread} onOpenLink=${y=>{let w=Nt(y);w&&r(w.appId,w.params)}} />
      <span style="font-size:13px"><b>${$.role.name}</b></span>
      <${p} size="sm" kind="ghost" icon="logout" onClick=${e}>Quitter</${p}>
    </header>
    <div class="web-main">
      <nav class=${re("web-nav",c&&"open")}>${Object.entries(d).map(([y,w])=>t`<div class="web-g">${At[y]||y}</div>${w.map(A=>t`<button class=${re("web-i",m&&m.id===A.id&&"on")} onClick=${()=>r(A.id)}><${ne} name=${A.icon} /><span>${A.title}</span></button>`)}`)}</nav>
      <main class="web-body">${m?t`<${m.component} key=${m.id} params=${g} open=${r} close=${()=>s(null)} session=${v} />`:t`<div class="empty">Aucune application disponible pour votre compte.</div>`}</main>
    </div>
    <${_t} /><${Ct} />
  </div></${Ee.Provider}>`}var Zi=`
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
`;function eo({name:e="",handle:n="",ready:a,onDone:s,variant:i="os"}){let[o,c]=h(0),[u,$]=h(0),[l,r]=h("type"),v=h(()=>Array.from({length:24},()=>"0123456789ABCDEF"[Math.floor(Math.random()*16)]).join(""))[0],d=n||"agent";return V(()=>{let g=d.length+v.length,y=Math.max(12,Math.floor(1200/g)),w=0,A=setInterval(()=>{w++,w<=d.length?c(w):$(w-d.length),w>=g&&(clearInterval(A),r("verify"))},y);return()=>clearInterval(A)},[]),V(()=>{if(l==="verify"&&a){r("ok");return}if(l==="ok"){let m=setTimeout(s,380);return()=>clearTimeout(m)}},[l,a]),t`<div class=${"aa "+i}><div class="aa-card">
    <${he} size=${76} />
    <div class="classif" style="font-size:12px">SECURE GOV-NET // ENCRYPTED</div>
    <div class="aa-t">${i==="tablet"?"U.S. FIELD OPERATIONS TERMINAL":"ORION OS — AUTHENTIFICATION"}</div>
    <div class="aa-f"><span>IDENTIFIANT</span><code>${d.slice(0,o)}${l==="type"&&o<d.length?t`<i class="aa-c"></i>`:null}</code></div>
    <div class="aa-f"><span>JETON</span><code>${"•".repeat(u)}${l==="type"&&o>=d.length?t`<i class="aa-c"></i>`:null}</code></div>
    <div class="aa-s">${l==="type"?"Saisie sécurisée…":l==="verify"?t`<span class="spinner" style="width:12px;height:12px"></span> Vérification de l'habilitation…`:t`<span class="ok">✔ Accès autorisé${e?" — "+e:""}</span>`}</div>
  </div></div>`}var to=`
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
`;var ao=document.createElement("style");ao.textContent=Qi+Yi+Zi+to+`
.embed .tab-frame { position: fixed; inset: 0; } .embed .tab { width: 100%; height: 100%; border: 0; border-radius: 0; box-shadow: none; }
.embed .tab-home-bar { display: none; }`;document.head.appendChild(ao);var un=new URLSearchParams(location.search),no=un.get("mode");function El({shell:e,app:n,groups:a,onExit:s}){let i=rn(),[o,c]=h(!1);if(i.error)return t`<div class="aa"><div class="aa-card"><div class="alert bad">${i.error}</div><${p} onClick=${s}>Fermer</${p}></div></div>`;if(!o)return t`<${eo} variant=${e==="os"?"os":"tablet"} name=${i.data?i.data.role.name:""} handle=${i.data?i.data.account.handle:""} ready=${!!i.data} onDone=${()=>c(!0)} />`;let u={...i.data,refresh:i.reload};return e==="os"?t`<${Yn} session=${u} onExit=${s} />`:t`<${Ua} session=${u} onExit=${s} initialApp=${n} groups=${a} />`}function jl(){let[e,n]=h(null);V(()=>{let s=o=>{let c=o.data||{};c.action==="open"?n({shell:c.shell==="os"?"os":"tablet",app:c.app||null,groups:c.group?String(c.group).split(","):null,key:Date.now()}):c.action==="close"&&n(null)};window.addEventListener("message",s);let i=o=>{o.key!=="Escape"||!e||document.querySelector(".modal-bg")||document.querySelector(".os-menu")||a()};return window.addEventListener("keydown",i),()=>{window.removeEventListener("message",s),window.removeEventListener("keydown",i)}},[e]);let a=()=>{n(null),Ot("close")};return e?t`<${El} key=${e.key} shell=${e.shell} app=${e.app} groups=${e.groups} onExit=${a} />`:null}function Ll(){let e=rn();return V(()=>{let n=()=>{window.FwApp&&window.FwApp.on&&window.FwApp.on("show",()=>e.reload&&e.reload())};window.FwApp?n():document.addEventListener("fwapp:loaded",n,{once:!0})},[]),e.loading?t`<${Me} />`:e.error?t`<div class="alert bad" style="margin:20px">${e.error}</div>`:t`<${Ua} session=${{...e.data,device:"tablet",refresh:e.reload}} initialApp=${un.get("app")} groups=${un.get("group")?un.get("group").split(","):null} onExit=${()=>{}} />`}var cn=document.getElementById("app");no==="screen"?pt(t`<${Fi} />`,cn):no==="mirror"?pt(t`<${Oi} />`,cn):We&&un.get("embed")?(document.body.classList.add("embed","solid"),pt(t`<${Ll} />`,cn)):We?pt(t`<${jl} />`,cn):(document.body.classList.add("solid"),pt(t`<${Xi} />`,cn));})();
