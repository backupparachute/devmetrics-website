---
title: "Feature Flippers"
slug: feature-flippers
summary: "A switch in your code that decouples shipping from releasing."
date: 2026-04-24
order: 3
published: true
related_calculator: "deployment-frequency"
---

Most arguments against shipping more often are arguments against shipping
unfinished features to users. Those are different things.

A feature flipper is a switch your code reads at runtime. The feature is
hidden when the switch is off. The feature is live when the switch is on.
You can flip it for yourself, for your team, for one percent of users, or
for everyone. The code ships to production either way.

That decoupling is the whole point. Shipping code and releasing a feature
become two separate events. Code can live in production for weeks before
anyone outside the team sees it. You deploy a thousand small changes that
do nothing visible, then flip one switch.

The pattern looks like this. Start every feature of any size with the
flipper already in place and off. Merge and deploy the scaffolding. Merge
and deploy the rest piece by piece. The whole time, the flag is off and
users see nothing. When you are ready, turn it on for the team first,
then for everyone. Remove the flipper a few weeks later.

The failure mode is flag debt. Temporary flippers quietly become permanent
config. A year later nobody knows if the old path still works, or whether
the new path is even reachable. Give every flipper a removal date and
actually remove it when the date hits.

Flippers turn the hard part of raising deploy cadence into a design
decision. Where does the switch go? That is a decision you make once per
feature, not every day for every change.

If you take one thing from this: a team without feature flippers cannot
sustain a tight deploy cadence. A team with them can.
