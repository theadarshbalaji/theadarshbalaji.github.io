// All site content lives here. Pages are built from this file.
export const GH = 'https://github.com/theadarshbalaji';

export const projects = [
  {
    slug: 'cy4cea-build',
    hue: '#34d399',
    date: 'Dec 2026',
    title: 'Cy4CEA Build Simulator',
    short: 'An interactive 3D, 21-step plan for building Iowa State’s first hydroponic prototype.',
    tag: 'sw', tagLabel: 'Software & AI', scene: 'rack',
    metric: '21', metricLabel: 'build steps, site survey to first crop',
    facts: [['Role', 'Research assistant'], ['When', 'Dec 2026'], ['Where', 'TrAC · Iowa State'], ['Stack', 'three.js']],
    tldr: 'Cy4CEA is Iowa State’s indoor hydroponics testbed. Before building the first prototype, I turned the assembly guide, build spec and lab workplan into a web page where you step through the build in 3D and see exactly what gets added, and what has to pass, at each step.',
    live: 'https://theadarshbalaji.github.io/cy4cea-prototype-build/',
    photo: ['rack_wide', 'The real rack in the Cy4CEA grow lab: NFT channels with the first seedlings under the lights', [[62, 14, 'LED grow lights', 'r'], [40, 27, 'Nutrient feed lines', 'r'], [27, 51, 'Seedlings', 'r'], [57, 77, 'NFT channels', 'r'], [3, 58, 'Aluminium rack frame', 'r']]],
    sections: [
      { h: 'Why build it', p: [
        'The first prototype is two NFT (nutrient film technique) cassettes on tier 3 of bay A1, holding 32 plants. The plan for it was spread across several documents: an assembly guide, a build spec, a lab workplan and an order list.',
        'A team building it needs one place that says what to do next, with what parts, and how to know it worked.' ] },
      { h: 'What it does', steps: [
        ['21 steps', 'From step 0 (measure the site) to step 20 (first crop), about 7 weeks.'],
        ['3D model that grows', 'Each step adds its parts to a model of the rack. Colours show what was just added, built earlier, or comes later.'],
        ['Checks before moving on', 'Every step lists its tasks, an acceptance test, the components and specs, and the workplan section and target week.'],
        ['Easy to use', 'Arrow keys or buttons to step, drag to rotate, switch between “this step” and “whole bay”.'] ] },
      { h: 'Bigger picture', p: [
        'My wider role at TrAC is the sensing and control system for Cy4CEA: connecting crop cameras, Modbus sensor networks and PLC safety interlocks to a central computer, and building nutrient-dosing and lighting controllers ready for model predictive control.' ] },
    ],
    stack: ['three.js', 'JavaScript', 'GitHub Pages', 'Hydroponics (NFT)'],
    repo: 'cy4cea-prototype-build',
  },
  {
    slug: 'cyclops',
    date: 'Aug – Dec 2026',
    title: 'Cyclops',
    short: 'A remote-driven warehouse courier robot that maps the floor live as it drives.',
    tag: 'hw', tagLabel: 'Hardware & robotics', scene: 'robot', hue: '#38bdf8',
    metric: 'Live map', metricLabel: 'built from IR, sonar, bumpers and floor sensors',
    facts: [['Team', '5 people · Team Cyclops'], ['When', 'Aug – Dec 2026'], ['Course', 'CprE 288 · Iowa State'], ['Hardware', 'iRobot CyBot · TM4C123']],
    tldr: 'Warehouse aisles hide hazards that change every shift. Cyclops carries parts across the floor so a person doesn’t have to walk it. An operator drives it from a laptop without ever seeing the floor, so the robot reports everything it senses and the control app turns that into a live map: pillars, carts, parts bins, holes in the floor and the boundary tape.',
    sections: [
      { h: 'See it', gallery: [
        ['cybot', 'The robot: an iRobot base carrying the TM4C123 LaunchPad, an LCD and a servo turret with IR and ultrasonic sensors', [[71, 12, 'IR + ultrasonic turret', 'l'], [52, 27, 'LCD status display', 'r'], [33, 41, 'Arduino UNO R4', 'l'], [19, 21, 'Status LEDs', 'r'], [44, 59, 'TM4C123 LaunchPad', 'r'], [30, 86, 'iRobot base', 'r']]],
        ['cybot_arduino', 'Status lights: an Arduino UNO R4 shows red while Cyclops moves and green once it parks', [[43, 16, 'LCD: live robot state', 'r'], [20, 38, 'Green: parked', 'r'], [25, 61, 'Red: moving', 'r'], [57, 57, 'Arduino UNO R4 WiFi', 'r'], [85, 70, 'TM4C123', 'l']]],
        ['field', 'The test course: PVC pillars and carts, a hole in the floor and a taped boundary', [[48, 74, 'Cyclops', 'l'], [42, 26, 'Hole in the floor', 'l'], [40, 9, 'Support pillars', 'r'], [66, 21, 'Equipment cart', 'r'], [41, 57, 'Parts bin', 'l'], [87, 62, 'Boundary tape', 'l']]],
        ['gui', 'The operator’s live map after a run to Bay 2, with every object and hazard the robot found', [[73, 22, 'Parked at Bay 2', 'l'], [54, 50, 'Hole, found by floor sensors', 'l'], [59, 78, 'Sorted by width', 'r'], [17, 9, 'Live telemetry', 'r'], [8, 82, 'Drive controls', 'r']]]] },
      { h: 'The problem', p: [
        'Warehousing injury rates run at more than twice the national average, and many accidents come from hazards that move between shifts: a hatch left open, a cart parked in an aisle. People watching out for them often react too late.',
        'So we took the person out of the aisle. The robot makes the trip, and its sensors find the hazards instead of someone’s memory of the floor.' ] },
      { h: 'What it does', steps: [
        ['Scans', 'A servo turret sweeps an IR sensor and a PING ultrasonic sensor across 180° to find objects up to 50 cm away.'],
        ['Sorts', 'Tall objects are classified by width: under 8 cm is a support pillar, wider is an equipment cart.'],
        ['Avoids', 'Short objects it bumps and holes in the floor are handled on its own: back up, then turn away 45°, 90° or 180° depending on which sensor fired.'],
        ['Stays inside', 'Floor sensors spot the white boundary tape, stop the robot and snap the map back into line.'],
        ['Parks', 'At a bay it plays a tune and switches on a green light for pickup.'] ] },
      { h: 'How it’s built', flow: ['Laptop GUI', 'WiFi', 'ESP32 bridge', 'UART', 'TM4C123 firmware'],
        p: [
          '<strong>Firmware (bare-metal C):</strong> heading hold while driving straight, a 300 ms keepalive that stops the robot if the laptop goes quiet, wheel odometry for position, a BNO055 IMU for accurate turns and per-sensor floor calibration to tell floor, white tape and black tape apart.',
          '<strong>Control app (Python):</strong> draws the robot’s pose, trail and scan range to scale on the 61 cm floor tiles, merges repeat sightings of the same object, picks the hole tile by voting across every floor-sensor hit, and includes a mock robot server for testing without hardware.' ] },
    ],
    stack: ['C (bare metal)', 'TM4C123', 'iRobot Open Interface', 'BNO055 IMU', 'ESP32', 'Arduino', 'Python · pygame'],
    repoUrl: 'https://github.com/ambvish/Cyclops',
  },
  {
    slug: 'temperature-indicator',
    hue: '#facc15',
    date: 'Nov 2026',
    title: 'Temperature Indicator Circuit',
    short: 'An analog circuit that lights green, yellow or red LEDs from a temperature sensor, with separate switch points for heating and cooling.',
    tag: 'hw', tagLabel: 'Hardware & robotics', scene: 'thermo', noCode: true,
    metric: '±0.10 V', metricLabel: 'every switch point within 0.05–0.10 V of its target',
    facts: [['Team', '3 people'], ['When', 'Nov 2026'], ['Course', 'EE 2300 · Iowa State'], ['Parts', 'LM35 · LMC660']],
    tldr: 'For EE 2300 we built a circuit that reads an LM35 temperature sensor and shows the temperature range on three LEDs. Green is lit when it’s cool, yellow comes on above 40 °C and red joins it above 100 °C. On the way back down the LEDs switch at different points (red off at 80 °C, green back at 30 °C), so they don’t flicker when the temperature sits near a threshold. There’s no microcontroller: two comparators with positive feedback do all of it.',
    sections: [
      { h: 'See it', wide: true, gallery: [
        ['tempind/breadboard', 'The finished circuit on the breadboard', [[45, 50, 'LMC660 comparators', 'r'], [30, 12, 'Yellow LED', 'l'], [36, 7, 'Green LED', 'r'], [84, 62, 'Red LED', 'l'], [11, 70, 'Reference pots', 'r'], [66, 58, 'LM35 sensor', 'l']]],
        ['tempind/schematic', 'The LTspice schematic with every component value', []]] },
      { h: 'Why we picked it', p: [
        'It tied into what I was doing in CprE 2880 (Embedded Systems), where an analog sensor gives a voltage and an ADC turns it into a number. Here the same kind of voltage drives the LEDs directly, with no processor in between.' ] },
      { h: 'How it works', steps: [
        ['Sensor', 'The LM35 outputs 10 mV per °C, so 40 °C is 0.40 V and 100 °C is 1.00 V. That voltage goes to both comparators.'],
        ['Comparator 1', 'Switches between green and yellow. Its reference is set by a 10 kΩ pot, and a 470 kΩ feedback resistor gives it hysteresis.'],
        ['Comparator 2', 'Turns the red LED on and off. Its reference comes from a 1 kΩ pot, with 150 kΩ of feedback.'],
        ['Hysteresis', 'Feedback from each comparator’s output moves its own threshold, so the rising and falling switch points are different and the LEDs don’t chatter.'],
        ['LEDs', 'Each LED has a 1.5 kΩ resistor. Green sits between output 1 and ground; yellow and red sit between +5 V and their comparator outputs.'] ] },
      { h: 'Results', results: [['4 / 4', 'switch points measured on the breadboard'], ['0.05–0.10 V', 'off from the calculated targets']],
        table: [['Switch point (target)', 'Measured'], ['Green → yellow, rising (40 °C, 0.40 V)', '0.50 V (50 °C)'], ['Red on, rising (100 °C, 1.00 V)', '1.10 V (110 °C)'], ['Red off, falling (80 °C, 0.80 V)', '0.70 V (70 °C)'], ['Yellow → green, falling (30 °C, 0.30 V)', '0.25 V (25 °C)']],
        p: ['We worked out the resistor values by hand, checked the switching sequence with an LTspice transient run, then tuned the reference pots on the breadboard. The circuit was demonstrated to the lab supervisor.'] },
    ],
    stack: ['LM35', 'LMC660', 'Comparators with hysteresis', 'LTspice', 'Breadboarding'],
  },
  {
    slug: 'hill-climb-assist',
    hue: '#a3e635',
    date: 'Jun – Jul 2026',
    title: 'Hill-Climb Assist',
    short: 'Turns a forward stick push into a smooth climb up terraced hills.',
    tag: 'hw', tagLabel: 'Hardware & robotics', scene: 'drone-terrace',
    metric: '400 Hz', metricLabel: 'runs every control-loop cycle',
    facts: [['Role', 'Designer + firmware'], ['When', 'Jun – Jul 2026'], ['Where', 'Marut Drones'], ['Sensor', 'MR72, front-mounted']],
    tldr: 'On step-farmed hillsides the pilot has to juggle forward speed and climb at once, and one mistake means flying into a dirt wall. I designed an assist that watches ahead with the radar and, when a terrace wall gets close, automatically trades forward speed for climb, then flies on once the step is cleared.',
    sections: [
      { h: 'The problem', p: [
        'Terrace farms climb a hillside in steps. Flying a heavy spray drone up one by hand means constantly timing <strong>pitch</strong> (forward speed) and <strong>throttle</strong> (climb) together, which is tiring and risky.',
        'Standard height sensors look straight down, so the drone is blind to a rising wall directly ahead until it’s too late. The goal: the pilot just holds the stick forward, and the drone climbs each step by itself.' ] },
      { h: 'Two approaches', steps: [
        ['Method A: parameters only', 'Reconfigure ArduPilot’s built-in object avoidance with the BendyRuler path planner and vertical avoidance on (OA_TYPE=1, OA_OPTIONS=1, 5 m look-ahead, 3 m margin). No code, but the flight is a rigid stop-climb-go staircase.'],
        ['Method B: custom Loiter logic', 'Intercept the pilot’s stick inside ModeLoiter::run(), which executes 400 times a second, and blend forward speed into climb rate based on how close the wall is. This gives a smooth slanted path.'] ] },
      { h: 'How Method B works', steps: [
        ['Armed by a switch', 'Only active when the pilot flips RC aux channel 7 high, so normal Loiter is untouched.'],
        ['Watch the front sector', 'Reads the nearest distance in the radar’s forward 30° sector. Closer than 4 m counts as a wall.'],
        ['Trade speed for climb', 'Forward speed is scaled down in proportion to distance (never below 20%), and the freed-up intent becomes a climb of up to 2 m/s.'],
        ['Smooth it', 'A low-pass filter (α = 0.05) ramps the climb rate so there are no jerks.'],
        ['Survive dropouts', 'As the nose pitches up the radar can lose the wall briefly. A 400-frame (1 s) hold keeps climbing through the gap.'] ],
        code: `<span class="k">if</span> (hill_detected) climb_hold_frames = 400;          <span class="c">// 1 s at 400 Hz</span>
<span class="k">else if</span> (climb_hold_frames > 0) climb_hold_frames--;
<span class="k">if</span> (climb_hold_frames > 0 &amp;&amp; target_vel_fwd > 0.1f) {
    <span class="k">float</span> s = max(distance_m / 4.0f, 0.2f);          <span class="c">// closer = smaller</span>
    target_vel_fwd *= s;                                <span class="c">// slow down</span>
    <span class="k">float</span> climb = 2.0f * (1.0f - s) * 100.0f;          <span class="c">// cm/s</span>
    smooth_climb += 0.05f * (climb - smooth_climb);     <span class="c">// low-pass</span>
}` },
      { h: 'Results', results: [['4 m', 'wall-detection distance'], ['2 m/s', 'maximum assisted climb'], ['1 s', 'radar-dropout failsafe'], ['0', 'throttle input needed']],
        p: ['Tested in live flights and checked against the post-flight logs. This work is internal to Marut, so the code isn’t public.'] },
    ],
    stack: ['C++', 'ArduCopter Loiter mode', 'AP_Proximity', 'BendyRuler', 'MR72', 'RC aux switches'],
    repo: null,
  },
  {
    slug: 'radar-latency',
    hue: '#22d3ee',
    date: 'Jun – Jul 2026',
    title: 'Radar Latency Fix',
    short: 'Cut the lag on two drone radars that were reporting what they saw 100 ms earlier.',
    tag: 'hw', tagLabel: 'Hardware & robotics', scene: 'drone-radar',
    metric: '15°', metricLabel: 'pitch compensation + newest-packet drivers',
    facts: [['Role', 'Firmware + integration'], ['When', 'Jun – Jul 2026'], ['Where', 'Marut Drones'], ['Sensors', 'NRA24 · MR72 (77 GHz)']],
    tldr: 'Both radars on Marut’s spray drones reacted late: the terrain radar adjusted height late and the obstacle radar saw trees late. I found two separate causes, the angle the radars were mounted at and the way ArduPilot’s drivers read old data from the serial buffer, and fixed both.',
    sections: [
      { h: 'The problem', p: [
        'Each drone carries two radars. The <strong>NRA24</strong> points down to hold a fixed height above the crop. The <strong>MR72</strong>, a 77 GHz radar, points forward to stop the drone before trees, poles and wires. Flying at 4–8 m/s, both reacted noticeably late.',
        'I traced the full signal path, from radar chirp → UART packet → flight-controller driver → EKF → controller → motors, and found the delay came from two places: <strong>geometry</strong> and <strong>software</strong>.' ] },
      { h: 'Fix 1: mounting geometry', p: [
        'In forward flight the airframe tilts about <strong>15° nose-down</strong>. With the radars mounted square to the frame, the downward radar ends up looking <em>behind</em> the drone at ground it has already passed, and the forward radar tips toward the ground.',
        'Pre-tilting each radar by the same 15° makes both beams point where they should at cruise speed: the NRA24 is vertical, and the MR72 is level and stays off the ground.' ] },
      { h: 'Fix 2: newest packet wins', p: [
        'Both radars stream packets faster than the flight controller reads them, so several wait in the serial buffer between reads. The stock NRA24 driver <strong>averaged</strong> every buffered packet, so each reading was partly old. The MR72 path pushed <strong>every</strong> buffered packet into the obstacle database, so avoidance worked through a backlog.',
        'I changed both drivers to still drain the buffer and still check every checksum, but keep only the newest valid packet.' ],
        code: `<span class="c">// NRA24: AP_RangeFinder_USD1_Serial.cpp</span>
-    sum += _linebuf[3]*256 + _linebuf[2];  count++;
+    latest_reading = _linebuf[3]*256 + _linebuf[2];   <span class="c">// overwrite, don't average</span>
-    reading_m = (sum * 0.01) / count;
+    reading_m = latest_reading * 0.01;                 <span class="c">// newest packet only</span>

<span class="c">// MR72: cache 8 sector distances while draining, publish once</span>
<span class="k">if</span> (packet_is_valid) update_sector_data(0, latest_distances[0]);  <span class="c">// ... 45°, 90° … 315°</span>` },
      { h: 'Fix 3: parameters', table: [['Parameter', 'Value · why'],
        ['RNGFND1_MAX_RATE', '50 · use the radar’s full update rate'],
        ['RNGFND1_DELAY_MS', '0 · remove an intentional software delay'],
        ['EK3_RNG_USE_SPD', '8 · keep trusting the terrain radar up to 8 m/s'],
        ['PRX1_MIN / PRX1_MAX', '0.2 / 40 m · ignore near-field junk, use full range'],
        ['SERIALx_BAUD', '115 · 115200 baud for both radars'] ] },
      { h: 'MR72 bring-up', p: [
        'Before any of this, the MR72 had to talk to the Cube Orange+ reliably. I wired it over UART, configured the proximity framework in Mission Planner, and validated detection range, orientation and driver behaviour through bench tests and flight-log analysis until obstacle detection was stable in flight.',
        'Along the way I wrote up how the radar works: it sweeps 76–77 GHz (FMCW), measures range from the beat frequency between sent and returned chirps, and updates about every 30 ms with roughly ±0.1 m accuracy.' ] },
    ],
    stack: ['C++', 'ArduPilot drivers', 'UART', 'Cube Orange+', 'NRA24', 'MR72', 'Mission Planner log analysis'],
    repo: 'DelayOptimization',
  },
  {
    slug: 'asymmetric-delay-filter',
    hue: '#4ade80',
    date: 'Jun – Jul 2026',
    demo: 'gap',
    title: 'Asymmetric Delay Filter',
    short: 'Stops crop-spraying drones from diving into irrigation wells.',
    tag: 'hw', tagLabel: 'Hardware & robotics', scene: 'drone-gap',
    metric: '2.5 s', metricLabel: 'gap hold, 0 ms delay on rises',
    facts: [['Role', 'Firmware engineer (solo)'], ['When', 'Jun – Jul 2026'], ['Where', 'Marut Drones'], ['Platform', 'ArduCopter · Cube Orange+']],
    tldr: 'Spray drones hold their height with a downward radar. Over a well or a missing crop row the radar says “the ground dropped”, and the drone starts to sink just as it reaches the crop on the other side. I added a small filter to ArduPilot that reacts instantly when the ground comes up, but waits 2.5 s before believing the ground went down.',
    sections: [
      { h: 'The problem', p: [
        'Marut’s agricultural drones spray sugarcane at a fixed 3 m above the canopy. A downward-facing <strong>NRA24 radar</strong> measures that height about 30 times a second, and ArduPilot’s <em>surface tracking</em> keeps it constant.',
        'Sugarcane fields are broken up by <strong>irrigation wells, channels and missing rows</strong>. Over a gap the radar correctly reports the surface is much farther away (3 m jumps to about 6.5 m), so the autopilot starts a descent to “follow the ground”.',
        'The real danger is timing. Sensing, filtering, the controller and the motors spinning down add a few hundred milliseconds, and at 3 m/s a typical gap is crossed in about one second. So the drone is still sinking when it <strong>arrives back over the crop</strong>, and a heavy, loaded spray drone can’t climb back fast enough.' ] },
      { h: 'The idea', steps: [
        ['Ground comes closer → react now', 'A sudden closer reading means crop or terrain is rising toward the drone. That’s a collision risk, so it is accepted immediately, exactly like stock ArduPilot.'],
        ['Ground goes farther → wait', 'A sudden farther reading (more than 0.5 m) is usually a gap. The filter keeps flying at the last good canopy height and starts a 2.5 s timer.'],
        ['Still farther after 2.5 s → it’s real', 'If the drop is still there when the timer ends, it’s genuine terrain (a slope, a field edge), and the drone follows it.'] ] },
      { h: 'What I changed', p: [
        'Two files in ArduCopter and nothing else. <code>Copter.h</code> gets two variables for the filter’s memory and timer; <code>surface_tracking.cpp</code> gets the filter inside <code>update_surface_offset()</code>, only for ground tracking in AUTO mode.' ],
        code: `<span class="k">if</span> (raw_dist > last_valid + GAP_DETECT_THRESHOLD_M) {   <span class="c">// surface jumped away</span>
    <span class="k">if</span> (gap_start_ms == 0) gap_start_ms = now_ms;     <span class="c">// start the timer</span>
    <span class="k">if</span> (now_ms - gap_start_ms &lt; GAP_HOLD_TIME_MS) {
        filtered_alt = last_valid;                    <span class="c">// hold canopy height</span>
    } <span class="k">else</span> {
        last_valid = raw_dist;                        <span class="c">// persisted: real terrain</span>
    }
} <span class="k">else</span> {
    gap_start_ms = 0;                                 <span class="c">// closer or level: accept now</span>
    last_valid = raw_dist;
}` },
      { h: 'Design choices', table: [['Choice', 'Why'],
        ['Filter only the terrain target', 'Raw radar data, the EKF and the flight logs stay untouched, so logs still show what the radar really saw.'],
        ['AUTO mode only', 'Runs on automated spray missions. Manual modes behave exactly as stock.'],
        ['Rises never delayed', 'The one direction that can cause a crop strike always gets an instant response.'],
        ['2.5 s hold, 0.5 m threshold', 'Long enough to cross typical gaps at spray speed, short enough to follow real slopes.'],
        ['Memory reset on faults', 'Cleared when the radar goes unhealthy or tracking times out, so a stale value never carries over.'] ] },
      { h: 'Results', results: [['2.5 s', 'gaps ignored at spray speed'], ['0 ms', 'added delay when crop rises'], ['2 files', 'changed in ArduCopter'], ['SITL ✓', 'builds and runs in simulation']],
        p: ['Validated in live field flights at Marut and replayed in a Python simulation (<code>tools/simulate_filter.py</code>) that runs the same logic on a synthetic flight over a well.'] },
    ],
    stack: ['C++', 'ArduPilot / ArduCopter', 'Cube Orange+', 'NRA24 radar', 'Mission Planner', 'SITL', 'Python'],
    repo: 'Asymmetric_Delay_Filter',
  },
  {
    slug: 'pysimpledb',
    hue: '#60a5fa',
    date: 'Mar – May 2026',
    title: 'pySimpleDB Optimizer',
    short: 'Query planning and indexes that took a 4-table join from 18 minutes to 0.15 s.',
    tag: 'sw', tagLabel: 'Software & AI', scene: 'db',
    metric: '7,000×', metricLabel: 'faster on the 4-table join',
    facts: [['Role', 'Group project (6 people)'], ['When', 'Mar – May 2026'], ['Course', 'BITS CS F212 (DBMS)'], ['Stack', 'Python']],
    tldr: 'pySimpleDB is a small teaching database written in Python. Out of the box it joins tables by trying every combination and scans every row for every lookup. We added a query planner that filters early and joins in a sensible order, plus indexes that jump straight to matching records. The slowest query went from about 18 minutes to 0.15 seconds.',
    sections: [
      { h: 'The problem', p: [
        'For a multi-table query, the stock planner builds the full <strong>Cartesian product</strong> first and filters afterwards. Four tables of 100, 500, 300 and 20 rows means <strong>300 million</strong> combinations before a single filter runs.',
        'Every lookup is also a full table scan, so finding one department reads the whole table.' ] },
      { h: 'What we built', steps: [
        ['Selection pushdown', 'Filters that only touch one table are applied to that table first, so fewer rows ever reach a join.'],
        ['Join reordering', 'Starts from a filtered table, then joins whichever table shares a condition with what is already joined, applying that condition straight away.'],
        ['Single-column + composite indexes', 'In-memory maps from a value straight to its record IDs, plus multi-column keys (e.g. semester and year) answered in one lookup.'],
        ['Index-aware planning', 'When a query fixes an indexed column to a constant, the planner swaps the table scan for an index lookup, composite indexes first.'] ] },
      { h: 'Results', table: [['Query', 'Baseline → optimized + indexed'],
        ['Q1 · 4-table join', '1,097 s, 6.0M block accesses → 0.15 s, 353 block accesses'],
        ['Q2 · Student + Enrollment join', '0.16 s, 1,011 block accesses → 0.026 s, 179 block accesses'],
        ['Q3 · Instructor + Section join', '0.051 s, 310 block accesses → 0.005 s, 33 block accesses'] ] },
    ],
    stack: ['Python', 'Query optimization', 'Indexing', 'Relational algebra', 'Benchmarking'],
    repo: 'DBMS_Project2',
  },
  {
    slug: 'loadsense',
    hue: '#ff5f5f',
    date: 'Feb – Apr 2026',
    demo: 'relay',
    title: 'LoadSense',
    short: 'A neural network on an FPGA that predicts power spikes and switches loads in 950 ns.',
    tag: 'hw', tagLabel: 'Hardware & robotics', scene: 'chip',
    metric: '950 ns', metricLabel: 'prediction to relay decision',
    facts: [['Role', 'Team lead (2 people)'], ['When', 'Feb – Apr 2026'], ['Event', 'AMD × IEEE hackathon'], ['Hardware', 'Xilinx Kintex-7']],
    tldr: 'LoadSense is a home energy controller built entirely in FPGA logic. A tiny neural network looks at the last 16 minutes of power use and predicts whether the next minute will spike. If it will, the hardware keeps the fridge and medical gear on and sheds, delays or moves the washer and EV charger to solar or battery, with no cloud and no microcontroller.',
    video: 'https://drive.google.com/file/d/1hY0Agr6uC9YSOEl3Wt-HpUqxWSTADT84/view?usp=sharing',
    videoFile: 'media/loadsense_demo_075x.mp4', poster: 'img/loadsense_poster16.webp',
    sections: [
      { h: 'The problem', p: [
        'Household demand spikes are expensive and stress the grid. Most smart-energy products react after the spike, and send data to the cloud to decide what to switch. We wanted something that <strong>predicts</strong> the spike and acts locally, fast enough that the decision is effectively instant.' ] },
      { h: 'How it works', flow: ['16 power readings', 'MLP 16→4→2→1', 'peak_detected', 'Shaving controller', 'Relays'],
        steps: [
          ['Train', '20,000 minutes of the UCI household power dataset become 16-sample sliding windows labelled “does the next minute exceed the 85th percentile?”. Spikes are oversampled to a balanced 26,780 sequences, and the weights are exported as Q4.12 fixed-point integers.'],
          ['Infer in hardware', 'A 16→4→2→1 MLP (81 parameters) in Verilog. A state machine time-shares one multiplier across every multiply-accumulate, and a lookup table replaces tanh.'],
          ['Act', 'When a peak is predicted, critical loads stay on the grid and the user’s chosen strategy is applied to the others.'] ] },
      { h: 'Three strategies', table: [['Strategy', 'During a peak → after it'],
        ['Shed', 'Washer and EV off → back on at once'],
        ['Reschedule', 'Washer and EV off → stay off until the scheduled time'],
        ['Shift (default)', 'Washer and EV moved to solar/battery → back to grid at once'] ] },
      { h: 'Results', results: [['96.95%', 'test accuracy'], ['93%', 'spike recall'], ['285', 'LUTs · 146 flip-flops'], ['1 DSP', 'slice · 0.093 W total']],
        p: ['I also added a self-checking Icarus Verilog testbench and a GitHub Actions workflow so every push re-runs the simulation and verifies all three strategies.'] },
    ],
    stack: ['Verilog RTL', 'Vivado', 'Kintex-7', 'Q4.12 fixed point', 'Python · TensorFlow', 'Icarus Verilog', 'GitHub Actions'],
    repo: 'LoadSense',
  },
  {
    slug: 'ml-scheduler',
    hue: '#a78bfa',
    date: 'Dec 2025 · revised Dec 2026',
    demo: 'sched',
    title: 'ML Parallel Scheduler',
    short: 'When does predicting task runtimes actually beat FIFO on a multi-core CPU?',
    tag: 'sw', tagLabel: 'Software & AI', scene: 'cores',
    metric: '14%', metricLabel: 'faster than random order on stragglers',
    facts: [['Role', 'Solo'], ['Workloads', '3 · 1–32 workers'], ['Type', 'Systems research'], ['Stack', 'Java · scikit-learn']],
    tldr: 'A model predicts how long each task will take, and the scheduler runs the longest ones first. I rebuilt the project with real work instead of sleeps, unseen test tasks and a perfect-knowledge “oracle” to compare against, and found out when ML ordering helps and when it doesn’t.',
    sections: [
      { h: 'The question', p: [
        'If you have a pile of tasks and a few CPU cores, the order you hand them out matters: start a long task last and the other cores sit idle waiting for it. The classic fix is <strong>Longest Processing Time first (LPT)</strong>, but you need to know how long tasks take before running them.',
        'So: can a machine-learning model predict runtimes well enough, and when does that beat plain first-in-first-out?' ] },
      { h: 'Fixing the method', p: [
        'The original version had a bug: the predictions were all zero, so “ML” order was secretly FIFO. It also trained and tested on the same tasks and had no warm-up. I rewrote it:' ],
        steps: [
          ['Real work', 'Every task does matrix multiplication, file writes or both. No sleep() calls.'],
          ['Honest evaluation', 'A Random Forest is trained on one set of tasks and scored only on tasks it never saw.'],
          ['An upper bound', 'An oracle that knows the true runtimes shows the best any predictor could do.'],
          ['Fair timing', 'Warm-up runs, 7 trials per policy, and policy order rotated every trial.'] ] },
      { h: 'Results', results: [['0.98–0.99', 'rank correlation, unseen tasks'], ['847 ms', 'ML vs 873 FIFO, 990 random'], ['≈ oracle', 'ML matches perfect knowledge'], ['15–16%', 'FIFO above optimal at 32 workers']],
        p: [
          '<strong>Ordering only matters when a few long tasks dominate.</strong> With 60 tasks, 15% of them very long, on 2 threads, ML finished in 847 ms against 873 ms for FIFO and 990 ms for random.',
          '<strong>With many short tasks any order is fine</strong>: every policy lands within 5% of optimal. The benefit grows with core count, because fewer tasks per worker means one late long task idles everyone else.' ] },
    ],
    stack: ['Java ExecutorService', 'Python', 'scikit-learn', 'pandas', 'matplotlib', 'Simulation'],
    repo: 'ml_parallel_scheduler',
  },
  {
    slug: 'codebaseguru',
    hue: '#60a5fa',
    date: 'Nov 2025',
    title: 'CodebaseGuru',
    short: 'An AI agent that reads any GitHub repository and returns a health report, built serverless on AWS.',
    tag: 'sw', tagLabel: 'Software & AI', scene: 'agent',
    metric: '9', metricLabel: 'package ecosystems the agent can read',
    facts: [['Team', '3 people · notABot'], ['When', 'Nov 2025'], ['Event', 'AWS Workshop Studio hackathon'], ['My part', 'GitHub data layer']],
    tldr: 'Point it at a repository and it works out what the project is built with, what the team is working on right now and how healthy the codebase looks. My part was the layer that pulls evidence from GitHub and packages it so the model can work from it.',
    sections: [
      { h: 'How it works', flow: ['Repository', 'GitHub fetcher', 'Bedrock (Mistral 7B)', 'Health report', 'DynamoDB'],
        steps: [
          ['Observe', 'Pull dependency manifests, open pull requests and recent commits from the GitHub API.'],
          ['Reason', 'Pack the evidence into one structured prompt and have Mistral 7B on Amazon Bedrock analyse it.'],
          ['Act', 'Return a markdown report with a health score, and store it in DynamoDB to track the repository over time.'] ] },
      { h: 'What I built', p: [
        'The GitHub data layer. It probes for the manifests of nine ecosystems (npm, pip, Maven, Gradle, Bundler, Go, Cargo, Composer and SwiftPM), collects the 10 newest open pull requests and the 10 latest commits, and folds everything into a single <strong>LLM-ready bundle</strong>, with section headers and an XML tag around every file so the model always knows where one file ends and the next begins.' ] },
      { h: 'Built under constraints', p: [
        'The hackathon account blocked CloudFormation, CloudShell, IAM changes and Lambda layers. The team deployed API Gateway, Lambda, Bedrock and DynamoDB by hand in the console, reused a pre-provisioned role, and made HTTP calls with only Python’s standard library.' ] },
    ],
    stack: ['Python', 'GitHub REST API', 'AWS Lambda', 'API Gateway', 'Amazon Bedrock', 'DynamoDB', 'AWS CDK'],
    repo: 'notABot',
  },
  {
    slug: 'livemart',
    hue: '#4ade80',
    date: 'Sep – Nov 2025',
    title: 'LiveMart',
    short: 'A three-sided marketplace for wholesalers, retailers and customers, with live stock and location-aware shopping.',
    tag: 'sw', tagLabel: 'Software & AI', scene: 'market',
    metric: '20 / 46', metricLabel: 'commits: the team’s top contributor',
    facts: [['Team', '4 people'], ['When', 'Sep – Nov 2025'], ['My part', 'Routing, dashboards, order flow, filtering'], ['Stack', 'React · Firebase']],
    tldr: 'LiveMart models how goods really move through a neighbourhood: wholesalers stock retailers, retailers sell to customers, and every order changes real inventory. Each role gets its own dashboard, and checkout runs as a single server-side transaction, so stock can never go negative and an order is never half-written.',
    sections: [
      { h: 'What it does', table: [['Role', 'What they can do'],
        ['Customer', 'Browse by category and distance, find shops on a live map, check out, track orders'],
        ['Retailer', 'Manage inventory, fulfil orders, restock from the wholesale market, view sales'],
        ['Wholesaler', 'Manage bulk stock, accept retailer orders, view transaction history']] },
      { h: 'What I built', steps: [
        ['App architecture', 'All pages and client-side routing, including sign-up, login and phone login, plus the customer, retailer and wholesaler dashboards.'],
        ['The order flow', 'Cart to checkout to order tracking, end to end, across the React UI and the order and product service layers.'],
        ['Filtering', 'Location-based (haversine distance) and category-based filtering of the product catalogue.'],
        ['Integration', 'Merged the frontend and backend branches and fixed what broke between them.'] ] },
      { h: 'Under the hood', p: [
        'Sign-in by email, Google or a one-time phone code through Firebase Auth. A <strong>placeOrder</strong> Cloud Function checks stock, decrements inventory, writes the order, clears the cart and queues the confirmation email inside one Firestore transaction, and it supports backorders on items sourced from wholesalers.' ] },
    ],
    stack: ['React 19', 'React Router', 'Firebase Auth', 'Cloud Firestore', 'Cloud Functions', 'Google Maps API', 'Bootstrap'],
    repo: 'LiveMart',
  },
  {
    slug: 'weather-mcp',
    hue: '#facc15',
    date: 'Sep 2025',
    title: 'Weather MCP Agent',
    short: 'A Model Context Protocol server that lets a chat agent fetch live weather.',
    tag: 'sw', tagLabel: 'Software & AI', scene: 'graph',
    metric: 'MCP', metricLabel: 'tool server + chat client',
    facts: [['Role', 'Solo'], ['Tools', '4 scripts'], ['For', 'Lynq round-2 task'], ['Stack', 'Python · MCP']],
    tldr: 'A small agent setup: an MCP server exposes a get_weather tool backed by OpenWeather, and a chat client spots the city in your question, calls the tool and answers in plain language. Plus a PDF analyzer and a minimal LLM call.',
    sections: [
      { h: 'How it works', flow: ['You ask', 'Chat client', 'MCP server', 'OpenWeather', 'Answer'],
        steps: [
          ['Ask', '“Is it raining in Hyderabad today?”'],
          ['Find the city', 'The client picks out the city and calls the get_weather tool over MCP.'],
          ['Fetch', 'The server queries OpenWeather and returns a short summary.'],
          ['Answer', '“According to the weather API, it’s clear sky, 30°C in Hyderabad.”'] ] },
      { h: 'Also inside', p: [
        'A PDF analyzer (page count, metadata, keyword search, text stats) and a minimal OpenAI chat call. When I cleaned up the repo I moved the API keys out of the code into environment variables.' ] },
    ],
    stack: ['Python', 'Model Context Protocol', 'OpenWeather API', 'OpenAI API', 'PyPDF'],
    repo: 'Lynq_Round2Task',
  },
  {
    slug: 'titanic-forest',
    hue: '#fb923c',
    date: 'Sep 2025',
    title: 'Random Forest from Scratch',
    short: 'Decision trees and a random forest written in pure NumPy, no scikit-learn models.',
    tag: 'sw', tagLabel: 'Software & AI', scene: 'tree',
    metric: '83.2%', metricLabel: 'best grid-search accuracy',
    facts: [['Role', 'Solo'], ['Models', 'Tree + forest'], ['For', 'ACM chapter ML task'], ['Stack', 'NumPy · pandas']],
    tldr: 'I wanted to understand how tree models work, so I wrote every part myself (impurity, splits, stopping rules, bootstrapping and voting) and used them to predict Titanic survival.',
    sections: [
      { h: 'What I built', steps: [
        ['Explore', 'Survival by class (63% / 47% / 24%), by sex (74% women, 19% men), by age and by fare.'],
        ['Engineer features', 'Filled gaps, pulled titles (Mr, Mrs, Master…) from names, added family size, age and fare groups.'],
        ['Decision tree', 'Gini or entropy, information gain, exhaustive best-split search, depth and min-split limits.'],
        ['Random forest', 'Bootstrap samples, a random √features subset per tree, majority vote.'],
        ['Tune and measure', 'Grid search over trees, depth and split size; accuracy, confusion matrix, precision, recall and F1, all hand-written.'] ] },
      { h: 'Results', results: [['83.2%', 'best grid-search accuracy'], ['78.8%', 'refit model accuracy'], ['0.86', 'precision on survivors'], ['0.49', 'recall: room to improve']],
        p: ['The model is precise when it predicts survival but misses about half of survivors; the summary report covers why and what to try next.'] },
    ],
    stack: ['Python', 'NumPy', 'pandas', 'Jupyter'],
    repo: 'ACM__ML_Task',
  },
];

export const jobs = [
  { logo: 'landus', bg: '#0b2a3f', role: 'AI and Business Analytics Intern', org: 'Landus Cooperative', type: 'Internship', place: 'Ames, Iowa', time: 'Oct 2026 – Present', via: 'Through Iowa State’s AgTech Forum',
    summary: 'Business analytics and AI for Landus, an Iowa farmer-owned cooperative: helping it predict what growers will buy and where grain prices are heading.',
    points: ['Working with Landus leadership on an AI decision-support platform built on the co-op’s grain, seed and crop-input sales data.',
      'Building ML and deep-learning models that forecast when growers buy and how commodity prices move, using supply-chain and economic data.',
      'Designing an LLM agent workflow (Anthropic’s Claude API) that turns those forecasts into buying and grain-marketing suggestions for each grower, ready to plug into the CRM.'],
    stack: ['Business analytics', 'Python', 'Time-series forecasting', 'Deep learning', 'LLM agents', 'Anthropic Claude API', 'Data pipelines'] },
  { logo: 'trac', bg: '#83999d', role: 'Undergraduate Research Assistant', org: 'Translational AI Center (TrAC)', type: 'Research', place: 'Ames, Iowa', time: 'Nov 2026 – Present', via: 'Iowa State University',
    summary: 'Building the sensing and control system for Cy4CEA, Iowa State’s indoor hydroponics testbed.',
    points: ['Connecting crop cameras, Modbus sensor networks and PLC safety interlocks to one lab computer that handles the data and the safety logic.',
      'Matching sensor readings to crop photos, so every plant image is stored with the conditions it grew in.',
      'Writing automated nutrient-dosing and lighting controllers that are set up for real-time model predictive control (MPC).',
      'Built an interactive 3D, 21-step simulator for planning the first prototype build.'],
    stack: ['Modbus', 'PLC interlocks', 'Computer vision', 'Model predictive control', 'Python', 'three.js'], link: '#/projects/cy4cea-build', linkLabel: 'See the build simulator' },
  { logo: 'marut', bg: '#fff', role: 'Engineering Intern', org: 'Marut Drones', type: 'Internship', place: 'Hyderabad, India', time: 'Jun – Jul 2026', via: 'Production → Software Engineering',
    summary: 'Wrote flight-controller firmware for agricultural spray drones and tested it on real aircraft in the field.',
    points: ['Added a 2.5 s asymmetric delay filter to ArduPilot’s surface tracking. It stops false descents over wells and crop gaps and still climbs instantly when the crop rises.',
      'Cut lag on both the terrain and obstacle radars by tilting the mounts 15° to offset the drone’s pitch and rewriting the UART drivers to keep only the newest packet.',
      'Designed a 400 Hz hill-climb assist that turns forward stick input into a smooth climb on terraced farms, with a 1 s radar-dropout failsafe.',
      'Started on the production line: drone assembly, wiring, sensor installation, calibration and quality inspection.'],
    stack: ['C++', 'ArduPilot', 'Embedded firmware', 'Cube Orange+', 'UART · CAN', 'Radar integration', 'Flight-log analysis'], link: '#/projects/asymmetric-delay-filter', linkLabel: 'See the drone projects', photo: ['marut_team', 'With the engineering team at Marut Drones, Hyderabad'] },
];

export const leadership = [
  { stat: '1st', statLabel: 'Iowa Open 2026', title: 'Competitive Badminton', org: 'BITS Pilani University Team · Iowa State Badminton Club', time: 'Aug 2024 – Present',
    points: ['Men’s Singles gold at the 2026 Iowa Open.', 'Medals for BITS Pilani at ARENA ’26, plus 2nd and 3rd place team podiums at intercollegiate tournaments.', 'Played at state and national level in India and trained seriously for 5+ years.'],
    photos: [['runner_up_trophy', 'Boys’ team, 1st runner-up, with the BITS Pilani squad'], ['iowa_open_medal', 'Men’s Singles gold, Iowa Open 2026'], ['arena26_full', 'The haul from ARENA ’26 at BITS Pilani, Hyderabad']] },
  { stat: '25+', statLabel: 'students represented', title: 'Student Representative', org: 'BITS Pilani – Iowa State 2+2 Program', time: 'Sep 2024 – Present',
    points: ['Elected to represent the program’s Computer Engineering cohort to university leadership on both campuses.', 'Collect the cohort’s feedback on classes and the program and take specific requests to administrators.'],
    badge: 'BITS Pilani Certificate of Recognition', photo: ['bits_recognition', 'Receiving the BITS Pilani Certificate of Recognition'] },
  { stat: '950 ns', statLabel: 'response time we shipped in hardware', title: 'Team Lead · LoadSense', org: 'AMD × IEEE FPGA Hackathon', time: 'Feb – Apr 2026',
    points: ['Led a two-person team that took an FPGA energy controller from a blank page to working, timing-verified hardware.', 'Together we trained the neural network, wrote it in Verilog for a Kintex-7 FPGA and verified it in Vivado timing simulation.'],
    link: '#/projects/loadsense', linkLabel: 'See LoadSense', photo: ['loadsense_team', 'With my LoadSense teammate'] },
  { stat: '5', statLabel: 'engineers led', title: 'Team Lead · Cyclops', org: 'CprE 288, Iowa State University', time: 'Aug – Dec 2026',
    points: ['Led a five-person team from the first idea to a tested courier robot. I was in charge of the system design, the schedule and getting every part working together.', 'Wrote the robot’s low-level C drivers and brought firmware, sensors and the operator app together.'],
    link: '#/projects/cyclops', linkLabel: 'See Cyclops', photo: ['../cyclops/cybot', 'CyBot'] },
  { stat: 'Weekly', statLabel: 'tutoring sessions', title: 'Education Volunteer', org: 'Nirmaan Organization', time: 'Jan – May 2025',
    points: ['Tutored local school children every week on their homework and the topics they found hardest.'] },
];

export const clubs = ['IEEE Student Branch', 'CSE Club', 'Data Science Club', 'Badminton Club', 'BITS Innovation Cell'];

export const letters = [
  { from: 'Yatish Kumar Sahoo', role: 'Embedded Firmware Engineer', org: 'Surveycopter (Marut Drones)', date: 'July 2026',
    context: 'My supervisor during my summer 2026 engineering internship.',
    quotes: ['I am confident that Adarsh has the technical foundation and work ethic to excel in software engineering, embedded systems, robotics, and autonomous systems.'],
    related: [['Asymmetric Delay Filter', '#/projects/asymmetric-delay-filter'], ['Radar Latency Fix', '#/projects/radar-latency'], ['Hill-Climb Assist', '#/projects/hill-climb-assist']] },
]

export const certs = [
  { logo: 'dlai', title: 'Deep Learning Specialization', by: 'DeepLearning.AI · Stanford', time: 'May 2026', url: 'https://www.coursera.org/account/accomplishments/specialization/PO8ZNNJ50E86',
    summary: 'Five courses on building, tuning and shipping neural networks in TensorFlow.',
    courses: ['Neural Networks and Deep Learning', 'Improving Deep Neural Networks: tuning, regularization, optimization', 'Structuring Machine Learning Projects', 'Convolutional Neural Networks', 'Sequence Models'],
    skills: ['Backpropagation', 'Hyperparameter tuning', 'CNNs', 'RNNs & LSTMs', 'Transformers', 'Transfer learning', 'TensorFlow'] },
  { logo: 'dlai', title: 'Machine Learning Specialization', by: 'DeepLearning.AI · Stanford', time: 'Nov 2025', url: 'https://www.coursera.org/account/accomplishments/specialization/UJVG6POL4Y7T',
    summary: 'Three courses covering the core of classical machine learning, from regression to reinforcement learning.',
    courses: ['Supervised Machine Learning: Regression and Classification', 'Advanced Learning Algorithms', 'Unsupervised Learning, Recommenders, Reinforcement Learning'],
    skills: ['Linear & logistic regression', 'Gradient descent', 'Regularization', 'Neural networks', 'Decision trees & XGBoost', 'Clustering & anomaly detection', 'Recommender systems', 'Reinforcement learning'] },
  { logo: 'google', title: 'Student Upskilling Launchpad', by: 'Google', time: 'May 2025',
    summary: 'Google’s student program on skills for the workplace.',
    skills: ['Critical thinking', 'Problem solving'] },
]

export const education = [
  { logo: 'isu', title: 'B.S. Computer Engineering', org: 'Iowa State University', place: 'Ames, Iowa', time: 'Aug 2026 – May 2028 (expected)',
    lines: ['Minor in Cyber-Physical Systems', 'GPA 3.76 / 4.00 · Junior'],
    courses: ['Embedded Systems I', 'Electric Circuits and Systems', 'Computer Architecture (ongoing)', 'Computer Networks (ongoing)', 'Software Development (ongoing)'], photo: ['isu_campanile', 'The Campanile, Iowa State'] },
  { logo: 'bits', title: 'B.E. (Hons) Computer Science', org: 'BITS Pilani, Hyderabad Campus', place: 'Hyderabad, India', time: 'Aug 2024 – May 2026',
    lines: ['First two years of the BITS Pilani – Iowa State 2+2 program', 'Elected Student Representative of the 2+2 cohort'],
    courses: ['Computer Programming', 'Data Structures and Algorithms', 'Object Oriented Programming', 'Database Systems', 'Digital Design', 'Microprocessors and Interfacing'], photo: ['bits_hyd', 'BITS Pilani, Hyderabad Campus'] },
];
