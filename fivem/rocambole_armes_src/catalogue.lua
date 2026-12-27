-- Écrit en JSON le catalogue du script (armes et munitions) pour armes_natives.py
dofile('../rocambole_script/shared/armes.lua')
local function j(v)
    if type(v) == 'table' then
        local t = {}
        for k, x in pairs(v) do if k ~= 'effets' then t[#t + 1] = ('%s:%s'):format(j(tostring(k)), j(x)) end end
        return '{' .. table.concat(t, ',') .. '}'
    elseif type(v) == 'string' then return '"' .. v:gsub('[\\"]', '\\%0') .. '"' end
    return tostring(v)
end
print(j({ armes = Armes, munitions = Munitions }))
