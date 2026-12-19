-- Ecran de l'ATM : page web/index.html rendue en DUI puis plaquee sur le modele 3D.

DUI = { obj = nil, txd = 'atm_dui_txd', txn = 'screen_tex', ready = false, replaced = false }

local RES = GetCurrentResourceName()

function DUI.Create()
    if DUI.obj then return end
    local url = ('https://cfx-nui-%s/web/index.html'):format(RES)
    DUI.obj = CreateDui(url, Config.DuiWidth, Config.DuiHeight)

    local timeout = GetGameTimer() + 5000
    while not IsDuiAvailable(DUI.obj) and GetGameTimer() < timeout do Wait(0) end

    local handle = GetDuiHandle(DUI.obj)
    local runtimeTxd = CreateRuntimeTxd(DUI.txd)
    CreateRuntimeTextureFromDuiHandle(runtimeTxd, DUI.txn, handle)

    if Config.ScreenMode == 'replace' or Config.ScreenMode == 'both' then
        AddReplaceTexture(Config.ScreenTxd, Config.ScreenTxn, DUI.txd, DUI.txn)
        DUI.replaced = true
    end
    DUI.ready = true
end

function DUI.Send(action, data)
    if not DUI.obj then return end
    SendDuiMessage(DUI.obj, json.encode({ action = action, data = data or {} }))
end

function DUI.Destroy()
    if DUI.replaced then
        RemoveReplaceTexture(Config.ScreenTxd, Config.ScreenTxn)
        DUI.replaced = false
    end
    if DUI.obj then
        DestroyDui(DUI.obj)
        DUI.obj = nil
    end
    DUI.ready = false
end

-- Mode 'poly' : dessine le DUI comme un quad texture exactement sur la surface de l'ecran.
-- A appeler chaque frame.
function DUI.DrawPoly(entity)
    if not DUI.ready or not DoesEntityExist(entity) then return end
    local s = Layout.data.screen
    local hw, hh = s.w / 2, s.h / 2
    local lift = 0.002 -- 2 mm devant la surface pour eviter le z-fighting
    local tl = Layout.World(entity, s.plane, s.u - hw, s.v + hh, lift)
    local tr = Layout.World(entity, s.plane, s.u + hw, s.v + hh, lift)
    local bl = Layout.World(entity, s.plane, s.u - hw, s.v - hh, lift)
    local br = Layout.World(entity, s.plane, s.u + hw, s.v - hh, lift)

    -- deux triangles, dans les deux sens d'enroulement (rendu quel que soit le culling)
    DrawSpritePoly(tl.x, tl.y, tl.z, bl.x, bl.y, bl.z, br.x, br.y, br.z, 255, 255, 255, 255, DUI.txd, DUI.txn,
        0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 1.0, 1.0, 1.0)
    DrawSpritePoly(tl.x, tl.y, tl.z, br.x, br.y, br.z, tr.x, tr.y, tr.z, 255, 255, 255, 255, DUI.txd, DUI.txn,
        0.0, 0.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0.0, 1.0)
    DrawSpritePoly(br.x, br.y, br.z, bl.x, bl.y, bl.z, tl.x, tl.y, tl.z, 255, 255, 255, 255, DUI.txd, DUI.txn,
        1.0, 1.0, 1.0, 0.0, 1.0, 1.0, 0.0, 0.0, 1.0)
    DrawSpritePoly(tr.x, tr.y, tr.z, br.x, br.y, br.z, tl.x, tl.y, tl.z, 255, 255, 255, 255, DUI.txd, DUI.txn,
        1.0, 0.0, 1.0, 1.0, 1.0, 1.0, 0.0, 0.0, 1.0)
end
