-- faux FiveM : horloge virtuelle, coroutines, vector3
local V={} V.__index=V
function vector3(x,y,z) return setmetatable({x=x+0.0,y=y+0.0,z=z+0.0},V) end
V.__sub=function(a,b) return vector3(a.x-b.x,a.y-b.y,a.z-b.z) end V.__add=function(a,b) return vector3(a.x+b.x,a.y+b.y,a.z+b.z) end
V.__mul=function(a,b) return vector3(a.x*b,a.y*b,a.z*b) end V.__len=function(a) return math.sqrt(a.x^2+a.y^2+a.z^2) end
T=0 file={}
function GetGameTimer() return math.floor(T) end
function CreateThread(f) file[#file+1]={t=T,c=coroutine.create(f)} end
function SetTimeout(ms,f) file[#file+1]={t=T+ms,c=coroutine.create(f)} end
function Wait(ms) coroutine.yield(ms) end
function avancer(ms) local fin=T+ms
  while true do local b for i,x in ipairs(file) do if x.t<=fin and (not b or x.t<file[b].t) then b=i end end
    if not b then break end
    local x=file[b] T=math.max(T,x.t)
    local ok,w=coroutine.resume(x.c) if not ok then error('FIL: '..tostring(w)..debug.traceback(x.c)) end
    if coroutine.status(x.c)=='dead' then table.remove(file,b) else x.t=T+math.max(w or 0,1) end end
  T=fin end
function appel(f,...) local a,r=table.pack(...) local c=coroutine.create(function() r=f(table.unpack(a,1,a.n)) end)
  while true do local ok,w=coroutine.resume(c) if not ok then error(tostring(w)..debug.traceback(c)) end if coroutine.status(c)=='dead' then return r end avancer(math.max(w or 0,1)) end end
function GetCurrentResourceName() return 'orion_loterie' end
function joaat(s) return s end
