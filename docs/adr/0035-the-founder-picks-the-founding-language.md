# The founder picks the founding language

Every Company started on PHP with Apache `mod_php`, and every other language waited behind research
in a later Era. Real founders pick the language they already know: Facebook started on PHP, Shopify
and GitHub on Rails, WhatsApp on Erlang, and Stack Overflow on C#. Most of them kept it for years and
paid for speed later with runtime work, such as HipHop and YJIT, or by moving one hot service, as
Twitter and Discord did.

The player now picks a founding language when founding the Company, after the Venture. `Founding`
stores it. The first Service, the first App Server, and any Worker start on that language's first
runtime, its `lang-*` research comes with the Company, and Alumni network hires know it. PHP is the
default and the title screen preselects it. PHP has its own `lang-php` research like every other
language, so a Company founded on Go starts with no PHP runtime, framework, or research, and studies
`lang-php` to get them. A Venture with a language rule offers only its
languages, so Government contract offers Java and C#. The Single language and Legacy monolith
Mutators read the founding language instead of PHP. The founder knows only the founding language
and works at 70% output, the same as any engineer, once no Service runs it.

A free pick only works if the fastest server language does not win the early game. Before this
change, servers were 58% of Burn at Seed entry and about 90% from Series A, because the cost index
and the salary index were the same numbers and the team stopped growing at 8 engineers. Real SaaS
companies spend about 5% of revenue on hosting and much more on engineering. So:

- **Server prices rise slowly.** The cost index is 1, 1, 2, 2, 2, 3, 3, 3 by Era. The salary index
  stays 1, 4, 8, 12, 16, 20, 24, 24.
- **The Balanced bot grows its team with revenue.** It hires while payroll stays under 35% of
  revenue, in four teams of ten until Series B and of forty after, so payroll stays near the 20% to
  35% of revenue that real companies spend on engineering.
- **Early growth needs shipped Features.** The Garage opens 55% of its market and Pre-seed 36%
  before any Feature ships, below the Users each raises at. Landing page, Signup flow, Password
  login, Invite teammates, and Paid plans open the rest, up to 3× until Seed. Without this rule a
  Rust founder reached Seed as fast as a PHP one, because early growth came from the growth rate
  and Apdex, not from the backlog.
- **The Balanced bot right-sizes.** From Seed it shrinks a Node whose peak load stays under 30%, so
  the pacing numbers measure the economy and not an overbuilt fleet. It never shrinks a Database,
  because a quiet hour after an incident is no sign the load will stay low.
- **Burn charges go-to-market.** Sales, marketing, and admin cost a share of revenue: 0% in the
  Garage, 10% in Pre-seed, 25% in Seed, and 30% from Series A. Without them, a Company with a real
  hosting and engineering split kept a 55% to 75% margin, and the IPO's Rule of 40 item passed with
  no growth. Sandboxes pay none.
- **The player sets go-to-market spend from Seed.** Lean, standard, and aggressive scale the share,
  the growth rate, and the market. Spend trades margin for growth, so the player decides when the
  Company grows and when it earns. It opens at Seed so that velocity alone decides the race there.

Considered options:

- **Retarget the margin to 55% to 75% and raise the Rule of 40 bar.** No new Burn line, but the
  P&L would stop reading like a real company's. Rejected.
- **Unlock other founding languages through Legacy.** Keeps PHP for every first Company, but hides
  the choice the game is about behind a grind. Rejected.
- **Compress the language speed range.** Makes Go and PHP closer on CPU, but the order would stop
  matching real benchmarks. Rejected: the economy, not the language table, was out of line.
- **Raise salaries instead of lowering prices.** Gives the same split, but shortens runway in every
  Era and makes the first hire a gamble. Rejected.

Consequences:

- A Company file from before `lang-php` gets it at load when PHP is its founding language, or when
  it runs PHP or studied PHP research.
- A Company file without a founding language loads as PHP. Its server bill falls at the next load,
  because the lower cost index applies at once.
- Server cost matters less from Seed to Series B, so Design work there pays off as latency, Apdex,
  and incidents avoided more than as Burn saved. From Series C the cost index rises again.
- The Balanced bot shows the intended curve: a PHP founder reaches Seed in about 38 minutes, Ruby in
  about 43, Rust in about 45, and Java in about 46. Ruby and Java lose time to deploys, because they
  restart slowly and the Garage has one App Server, until they ship Graceful shutdown. A pacing test
  keeps every language within 1.3× of PHP's time to Seed and Rust, Zig, and Java at least 10% behind
  it.
- The early Features' market gains count only before Seed. From Seed on, the Company has the Era's
  whole market, so Seed and later market Features still matter.
- What would change it: pacing bots or playtests showing that one founding language reaches Seed
  more than 15% faster than PHP on most seeds.
