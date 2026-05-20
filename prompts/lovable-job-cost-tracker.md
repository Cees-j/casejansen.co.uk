Prompt for Lovable AI

Create a web app called JobMargin for small workshop businesses (joinery, bespoke furniture, sign makers, fabrication) to track profit per job in real time.

Core idea: business owners quote jobs based on gut feel, but never compare estimated cost vs actual cost. This app makes hidden losses visible while work is in progress.

Main requirements

Build a clean SaaS dashboard with these pages:

Dashboard
Show KPI cards at top:

Total jobs this month

Revenue this month

Average margin %

Jobs currently losing money

Best performing job type

Worst performing job type

Below that, show a kanban board with columns:

Quoted

In Progress

Done

Invoiced

Each job appears as a card.

Each card must display:

Customer name

Job title

Quoted price

Estimated margin %

Live actual margin %

Status color:

Green = >25%

Amber = 10–25%

Red = <10%

Dragging card between columns updates job status.

Job detail page
When user clicks a job card, open detailed job view.

Fields:

Quote data

Customer

Job type

Quoted revenue

Estimated labour hours

Estimated labour cost per hour

Estimated material cost

Estimated total cost

Estimated margin %

Actual tracking

Actual labour hours logged

Actual material spend

Rework cost

Delivery / extra cost

Automatically calculate:

Actual total cost

Actual profit

Actual margin %

Show margin as large percentage badge.

If margin drops below estimate by 15%+, show alert banner: “Warning: this job is becoming unprofitable.”

Time logging
Simple mobile-friendly screen for workshop staff.

Allow:

Select job

Tap +1 hour

Tap +30 min

Add note

Instantly updates actual labour hours for that job.

Must be very simple for non-technical users.

Materials logging
Allow owner to:

Add material purchase

Assign to job

Enter supplier

Cost

Upload receipt image

Append spend to job actual material cost.

Reports page
Charts:

Estimated vs actual margin by job

Most profitable job types

Least profitable customers

Jobs with highest overruns

Monthly profit leakage

Use bar charts and line charts.

Demo data

Preload 10 realistic sample jobs:

Examples:

Henderson Kitchen Island

Murphy Bookshelf

Hotel Illuminated Sign

Cafe Oak Counter

Bespoke Wardrobe

Reception Desk

Acrylic Logo Sign

Staircase Joinery

Display Cabinet

Shop Fascia Sign Batch

Make 3 jobs secretly loss-making so dashboard highlights them red.