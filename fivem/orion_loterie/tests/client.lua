inconnus={} O={} no=0 cree=0
local C={CreateObjectNoOffset=function(m,x,y,z) no=no+1 cree=cree+1 O[no]={m=m,p=vector3(x,y,z),v=true} return no end,DeleteEntity=function(e) assert(O[e],'double suppression') O[e]=nil end,DoesEntityExist=function(e) return O[e]~=nil end,
SetEntityCoordsNoOffset=function(e,x,y,z) assert(O[e]) O[e].p=vector3(x,y,z) end,SetEntityVisible=function(e,v) O[e].v=v end,SetEntityRotation=function(e,p,r,h) assert(p==p) O[e].rot=p O[e].h=h end,SetEntityHeading=function(e,h) O[e].h=h end,
HasModelLoaded=function(m) return MODELES[m] end,IsModelInCdimage=function(m) return MODELES[m] end,RequestModel=function() end,PlayerPedId=function() return 1 end,GetInteriorAtCoords=function() return 7 end,IsInteriorReady=function() return true end,ForceRoomForEntity=function(e,i,p) assert(O[e]) O[e].piece=p end,GetEntityCoords=function() return moi end,GetFrameTime=function() return 0.016 end,
IsDuiAvailable=function() return true end,CreateDui=function(u) duis=(duis or 0)+1 return u end,DestroyDui=function() duis=duis-1 end,GetDuiHandle=function(d) return d end,CreateRuntimeTxd=function(n) return n end,SendDuiMessage=function(d,m) dernierDui=m end,
SendNUIMessage=function(m) if m.action=='son' then sons=sons or {} sons[m.nom]=(sons[m.nom] or 0)+1 else nui=m end end,DrawLightWithRange=function() end,AddReplaceTexture=function(a,b) tex=(tex or 0)+1 end,RemoveReplaceTexture=function() tex=tex-1 end,IsEntityDead=function() return false end,
AddStateBagChangeHandler=function(k,_,f) sbh=sbh or {} sbh[k]=f end,RegisterNetEvent=function(n,f) nev=nev or {} if f then nev[n]=f end end,AddEventHandler=function(n,f) aeh=aeh or {} aeh[n]=aeh[n] or {} table.insert(aeh[n],f) end,RegisterNUICallback=function(n,f) nuicb=nuicb or {} nuicb[n]=f end,SetNuiFocus=function() end}
for k,v in pairs(C) do _G[k]=v end
for _,k in ipairs{'FreezeEntityPosition','SetEntityInvincible','SetEntityCollision','CreateRuntimeTextureFromDuiHandle','ClearPedSecondaryTask'} do _G[k]=function() end end
json={encode=JE} ESX={PlayerLoaded=true,GetPlayerData=function() return {job={name='gouvernement',grade_name='gouverneur'}} end}
lib={callback={await=function(n) return {} end},notify=function() end}
exports=setmetatable({},{__call=function() end}) GlobalState={} moi=vector3(0,0,1)
Touche={point=function(n,c) pts=pts or {} pts[n]=c end,oterPoint=function(n) pts[n]=nil end}
setmetatable(_G,{__index=function(_,k) if k:match('^%u%l') then inconnus[k]=true end end})
function compte(p,vis) local n=0 for _,o in pairs(O) do if o.m:find(p) and (not vis or o.v) then n=n+1 end end return n end
function bande() local l={} for _,o in pairs(O) do if o.v and o.m:find('^orl_f_') then l[#l+1]=o end end table.sort(l,function(a,b) return a.p.y<b.p.y end) return l end
