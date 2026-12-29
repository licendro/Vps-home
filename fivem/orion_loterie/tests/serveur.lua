local function P(q,p,m) return SQL(q,p or {},m) end
MySQL={query={await=function(q,p) return P(q,p,'q') end},update={await=function(q,p) return P(q,p,'u') end},scalar={await=function(q,p) return P(q,p,'s') end},single={await=function(q,p) return P(q,p,'1') end},
 insert=setmetatable({await=function(q,p) return P(q,p,'i') end},{__call=function(_,q,p) return P(q,p,'i') end}),transaction={await=function(l) return TX(l) end}}
cb={} cmd={} ev={} lib={callback={register=function(n,f) cb[n:match(':(.*)')]=f end}}
function RegisterCommand(n,f) cmd[n]=f end
function TriggerClientEvent(n,c,...) ev[#ev+1]={n=n,c=c,a={...}} end
gs={} GlobalState=setmetatable({},{__newindex=function(_,k,v) gs[k]=v end,__index=gs})
J={} pos={} sacs={} caisse=caisse or 1000000
function joueurs(id,job,grade,g) pos[id]=vector3(0,0,1) sacs[id]=sacs[id] or {} J[id]={identifier='char'..id,argent=0,getGroup=function() return g or 'user' end,getJob=function() return {name=job,grade_name=grade} end,getName=function() return 'Joueur '..id end,getAccount=function(c) return {money=c=='bank' and J[id].banque or J[id].argent} end,removeAccountMoney=function(c,m) if c=='bank' then J[id].banque=J[id].banque-m else J[id].argent=J[id].argent-m end end,banque=0,addAccountMoney=function(_,m) J[id].argent=J[id].argent+m end} end
ESX={GetPlayerFromId=function(i) return J[i] end}
function GetPlayerPed(i) return i end function GetEntityCoords(i) return pos[i] end
function GetPlayers() local l={} for i in pairs(J) do l[#l+1]=tostring(i) end return l end
function GetResourceState(r) return r=='esx_addonaccount' and 'started' or 'missing' end
MAXI=1e9
local inv={} 
function inv:CanCarryItem(s) local n=0 for _ in pairs(sacs[s]) do n=n+1 end return n<MAXI end
function inv:AddItem(s,n,_,m) local i=1 while sacs[s][i] do i=i+1 end sacs[s][i]={name=n,slot=i,metadata=m} return true end
function inv:RemoveItem(s,n,_,_,slot) if sacs[s][slot] and sacs[s][slot].name==n then sacs[s][slot]=nil return true end end
function inv:GetSlot(s,i) return sacs[s][i] end
function inv:SetMetadata(s,i,m) sacs[s][i].metadata=m end
function inv:Search(s,_,n) local l={} for _,o in pairs(sacs[s]) do if o.name==n then l[#l+1]=o end end return l end
exports=setmetatable({ox_inventory=inv,esx_addonaccount={GetSharedAccount=function() return {money=caisse,removeMoney=function(m) caisse=caisse-m end,addMoney=function(m) caisse=caisse+m end} end}},{__call=function() end})
json={encode=JE,decode=function(s) local l={} for n in s:gmatch('%d+') do l[#l+1]=tonumber(n) end return l end}
