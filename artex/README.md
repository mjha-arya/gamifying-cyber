# Planner Panic

A pixel-art arcade game that teaches how the ARTEX agentic attack framework works.

A robot planner sends worker bots toward your server. Pick the right defence for each bot before it arrives. You have three lives and two levels.

| Bot | What it does | Stop it with |
|---|---|---|
| Scanner | Searches for servers missing the latest update | Patch and reboot (key 1) |
| Snooper | Already inside, poking around | Hunt it down (key 2) |
| Key thief | Copies secret keys to get back in later | Swap the keys (key 3) |
| Spreader | Jumps from one server to others | Lock it down (key 4) |

## What it teaches

- ARTEX is a planner plus workers. The planner writes small jobs and the workers carry them out.
- It adapts. Block one route and it tries another.
- It uses no new tricks, so everyday habits still stop it: patch, reboot, limit access.
- It is noisy, so looking for it works.
- Patching locks the door. Swap the keys too, in case copies were taken.

## Run it

Play at https://mjha-arya.github.io/gamifying-cyber/artex/ or open `index.html` from a copy of the whole repo (it needs `engine.js` and `engine.css` from the folder above). Nothing is downloaded from anywhere else.

## Background reading

- Microsoft Security Blog, 11 December 2026: [Critical ASP.NET and IIS vulnerabilities: Exploitation, mitigation, and Microsoft guidance](https://www.microsoft.com/en-us/security/blog/2026/12/11/critical-asp-net-iis-vulnerabilities-exploitation-mitigation-microsoft-defender-guidance/)
