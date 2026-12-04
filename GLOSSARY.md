# Spoke & Chain

Spoke & Chain is a small online shop selling complete bikes, built as independently deployed frontends owned by separate (imaginary) teams. It doubles as a demo of shipping one part of the store without redeploying the rest.

## Store

**Bike**:
A complete bicycle offered for sale, with a name, category, price and colour. The store sells complete bikes only, no parts or accessories.
_Avoid_: Product, item, listing

**Category**:
The riding style a Bike belongs to: road, MTB, gravel or e-bike.
_Avoid_: Type, kind

**Catalog**:
The full set of Bikes the store offers, and the team that owns it.
_Avoid_: Products, inventory, shop

**Cart**:
The Bikes a shopper intends to buy in this visit, and the team that owns it. The Cart is the only owner of what is in it.
_Avoid_: Basket, bag

**Cart Line**:
One Bike in the Cart together with its quantity. A Bike appears on at most one Cart Line; adding it again raises the quantity.
_Avoid_: Cart item, row

**Bike Snapshot**:
The Bike's details (identity, name, price, colour) as they were at the moment it was added to the Cart. The Cart trusts the snapshot and never looks the Bike up again.
_Avoid_: Product reference

**Checkout**:
The step where a shopper reviews the Cart, gives their name and email, and places an Order. Owned by the Cart team.
_Avoid_: Payment, purchase flow

**Order**:
The record of a completed Checkout: the Cart Lines at that moment, the shopper's details, and an order number. Placing an Order empties the Cart. No payment is taken.
_Avoid_: Purchase, transaction, sale

**Add to Cart**:
The intent, announced by the Catalog, that a shopper wants a Bike. It carries a Bike Snapshot. The Catalog announces it; the Cart decides what to do with it.

## Release

**Shell**:
The frame of the store (layout, navigation, pages) that hosts the Catalog and Cart. It does not know their contents.
_Avoid_: Host app, container, main app

**Remote**:
A separately built and deployed part of the store, owned by one team: the Catalog or the Cart.
_Avoid_: Micro-frontend, module, plugin

**Environment**:
A named pointer (for example production) to one deployed version of a Remote. The Shell follows an Environment, so moving the pointer changes what shoppers see without redeploying the Shell.
_Avoid_: Stage, channel

**Promote**:
Moving an Environment to point at a newer deployed version of a Remote.
_Avoid_: Release, publish

**Rollback**:
Moving an Environment back to the version it pointed at before.
_Avoid_: Revert, undo

**Build Info**:
What is known about the build of each running Remote: the version, commit and build time each Remote exposes about itself, plus when and from which manifest URL the Shell loaded it. Also the visible summary of this shown inside the store, with the full detail on the status page.
_Avoid_: Release Radar, version footer, debug panel
