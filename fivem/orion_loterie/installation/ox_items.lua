-- À coller dans ox_inventory/data/items.lua, avant la dernière accolade
['loterie_carnet'] = {
    label = 'Carnet de tickets',
    weight = 200,
    stack = false,
    close = true,
    description = 'Tickets de loterie à détacher.',
    client = { image = 'nui://orion_loterie/web/img/ticket_coffre.png', export = 'orion_loterie.carnet' },
},
['loterie_ticket'] = {
    label = 'Ticket de loterie',
    weight = 1,
    stack = false,
    close = true,
    description = 'Ticket à gratter ou de tirage.',
    client = { image = 'nui://orion_loterie/web/img/ticket_coffre_couvert.png', export = 'orion_loterie.ticket' },
},
