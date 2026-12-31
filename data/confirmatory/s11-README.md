# Reading the Step 11 tables

Every table describes the **same 432 Branch B jobs** at a different resolution. Do not add rows across files.
C denotes Centralized, D denotes Decentralized Rule-based and L denotes Decentralized Learned. Stations are single ports.
The column pairs is the team denominator per method. Robot opportunities count all robot starts per method.
QTSR_pct gives the absolute percentage of qualified teams. R_pp is that method's N0 percentage minus
its current percentage for the same inputs. A negative R means a gain. The original network_deltas.csv
uses the opposite sign and fractional units. D_minus_C_pp and L_minus_D_pp are percentage-point differences.
Each makespan_delta is in ticks, following its column's sign and restricted to the corresponding both group.
Blank means no joint success. Cases and job IDs align in order, separated by vertical bars.

The completed_below_target table lists three jobs where raw task completion still failed the EXIT battery criterion.
QTSR uses the qualified success field. Counting raw outcomes would overstate qualified success.

The finest design cell contains three map families, one seed each. Pooling two battery levels gives six
matched cases per fleet and port count but still three families. All estimates are descriptive.
Read the plot numbers as observations in this design. No inferential threshold was registered.
The Step 10 paired.csv file has separate family and load/capacity/energy summaries. The fully crossed
rows in fixtures.csv come from runs.csv. The script checks the source summaries and the original
matched comparisons independently, including Branch A. audit.json records input hashes.
