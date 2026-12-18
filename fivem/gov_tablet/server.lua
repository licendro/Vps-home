-- server.cfg : set gov_api_url "https://ton-domaine/api"  /  set gov_api_key "..."
local API = GetConvar('gov_api_url', '')
local KEY = GetConvar('gov_api_key', '')

local function hmac(msg) -- nécessite un HMAC côté serveur ; ox_lib fournit lib.hash? sinon utiliser une ressource JS
  return exports['gov_tablet']:hmacSha256(KEY, msg)
end

local function call(path, body, cb)
  local ts = tostring(os.time())
  local json_body = json.encode(body)
  PerformHttpRequest(API .. path, function(code, data) cb(code, data and json.decode(data)) end, 'POST', json_body,
    { ['Content-Type'] = 'application/json', ['x-ts'] = ts, ['x-sig'] = hmac(ts .. json_body) })
end

local function identifier(src)
  for _, id in ipairs(GetPlayerIdentifiers(src)) do if id:find('license:') then return id end end
end

RegisterNetEvent('gov_tablet:open', function()
  local src = source
  call('/auth/ingame-token', { identifier = identifier(src) }, function(code, res)
    if code == 200 then TriggerClientEvent('gov_tablet:token', src, res.token, API) end
  end)
end)
