// Grand Central through the north switches and Murray Hill. Keep the
// island axes at ±7.555 m as the gap between express tracks widens.
export const grandExpressPitch=4.866
export const grandIsland=11.25+3.86-grandExpressPitch-3

// LRS centre separations in plan, rounded off. The pairs part either
// side of the Murray Hill road tunnel. Ease back to the exact station
// offset at both ends, with no jump at the nearest-station boundary.
// Return each of the outer tracks separately to the first point.
// The L4 shoulder ends sooner, as on the mapped uptown platform.
const grand=[80,grandIsland+3,grandExpressPitch,grandIsland+3]
export const northLex=[
  grand,[92,9.68,4.987,9.391],[132,6.84,4.515,5.998],
  [154.03,5.323,4.205,4.269],[177.66,4.04,4.218,3.957],
  [201.98,3.966,4.14,3.957],[225.74,3.94,4.156,3.91],[238,3.86,3.86,3.86]
]
export const murray=[
  grand,[114,13.1,4.91,11.24],[175,18.48,4.56,10.36],
  [230,17.81,6.78,9.02],[289,12.43,15.27,4.42],[330,8.86,16.63,3.93],
  [392,3.86,16.79,3.86],[492,3.86,16.39,3.86],[565,3.86,13.92,3.86],
  [652,3.86,10.38,3.86],[693,3.86,6.77,3.86],[728,3.86,3.86,3.86]
]
