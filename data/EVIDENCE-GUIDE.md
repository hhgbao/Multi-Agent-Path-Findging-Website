# Charging Lab · Hướng dẫn đọc chứng cứ cho website

## Nghiên cứu và các ký hiệu

So sánh hệ điều phối sạc trên lưới khi thay tải, số cổng, pin và giao tiếp. RQ1 so sánh Centralized (C, còn gọi C9A-net) với D-rule (DR) ở cấp toàn hệ. RQ2 so sánh DR với Decentralized BC (BC) và Decentralized Learned (DL, D-learn) để xem việc học chọn trạm thay đổi hiệu quả vận hành. CE (Centralized Expert, C9A-ideal) có trạng thái toàn cục, tạo nhãn khi huấn luyện ngoại tuyến và làm tham chiếu ở ba lượt. C chờ báo cáo cùng tick, rồi gửi lệnh theo đội. DL là DAgger vòng 1 được chọn trên validation, có mặt nạ và giữ giới hạn trì hoãn của student. DL và DR có chung nền vận hành cục bộ. Chênh lệch C–DR bao gồm nhiều khác biệt về lập đường, hàng đợi, phân công và truyền thông.

Mô phỏng dùng giới hạn 240 tick vật lý ở nhánh chính. Robot có thể yêu cầu sau release_tick khi pin dưới 30%. Chi phí đi 0,5 điểm/tick, chờ ngoài cổng 0,1 điểm/tick. Sạc thêm tối đa 5 điểm/tick. Mức ngắn 20% theo điều kiện, mức đầy 90%, tiêu chuẩn EXIT từ 50%. Mỗi cổng chứa một robot. Mốc 35 giây thuộc tham chiếu CE và ngưỡng solver 2 giây thuộc cấu hình EECBS. Hai thông số đó không tương đương giới hạn 240 tick. Xem step9_protocol.md và step10_protocol.md.

## Mẫu số và đơn vị

- Nhánh B gồm 36 đầu vào vật lý, bốn điều kiện mạng và ba phương pháp, tổng 432 lượt xác nhận. Mỗi ô đầy đủ tải × cổng × pin × mạng có ba họ bản đồ, một seed cho mỗi họ. Trong bảng tổng theo mạng, mỗi phương pháp có 36 lượt và 1.176 robot. Tổng theo bốn mạng là 144 lượt và 4.704 cơ hội robot/hệ.
- Nhánh A gồm 9 ca giữ riêng với 6/10/14 robot, 3 phương pháp DR, BC, DL và N0. Có 27 lượt, 90 cơ hội robot mỗi hệ. DR 7/9 đội và 74 robot, BC 6/9 và 72, DL 6/9 và 71.
- Ba lượt CE tạo tổng 462 bản ghi trong runs.csv. Không cộng lại pilot, replay tái hiện hay 832 bản ghi phát triển. Dữ liệu phát triển chứa 64 khối × 13 biến thể trên hai họ, với 16 ca trên mỗi mạng.
- QTSR dùng success=True chia số lượt, yêu cầu cả đội ra EXIT đủ pin, không chết, không vi phạm. Qualified completion theo robot là tổng qualified_exits chia tổng robots. Jobs 244, 253, 446 từng hoàn tất vật lý nhưng thiếu pin EXIT, giữ là không đạt.
- Chờ tính từ khi đủ điều kiện yêu cầu tới lần đầu vào sạc, gồm thời gian đi. Max/P95 chỉ tính robot được phục vụ. Ghi rõ wait_n, unserved và demand_count. Nếu không có mẫu, hiển thị NA.
- Makespan tính bằng tick trên cặp cùng thành công. So sánh phải trừ trái. Ghi bốn ô cả hai đạt, chỉ trái, chỉ phải, cùng trượt. Thời gian tính toán thực tế là giây và chỉ có ý nghĩa trong môi trường đo phù hợp; CPU của solver tiến trình con không được đo nhất quán. Lượt dừng sớm có ít thời gian và gói tin hơn. Không đọc chi phí tách khỏi thành công và thời gian phục vụ.

## Kết quả chính của nhánh B

| Mạng | C đội | DR đội | DL đội | C EXIT | DR EXIT | DL EXIT |
|---|---:|---:|---:|---:|---:|---:|
| N0 | 25 | 7 | 10 | 795 | 330 | 450 |
| N2 | 0 | 9 | 11 | 0 | 343 | 462 |
| N4 | 0 | 9 | 10 | 11 | 340 | 438 |
| N5 | 23 | 6 | 9 | 745 | 358 | 465 |

N0 giữ độ trễ gốc và không thêm lỗi. N2 mất gói 30% theo mô hình. N4 thêm 3 tick mỗi chiều. N5 cắt mạng 30–49, mở tại 50. Cùng seed và profile giúp ghép đầu vào; mỗi kiến trúc phát số/loại gói khác nhau. Kiểm QTSR và số robot trong evidence/confirmatory/summary.csv.

N5 C–DR có 6 cặp cùng đạt, 17 chỉ C, 0 chỉ DR, 13 cùng trượt. DR − C = −3,17 tick trên 6 cặp. N2 C–DR không có cặp cùng đạt, nên không có Δ makespan. DL − DR trung bình +11,37 tick trên 27 cặp cùng đạt ở B, trong khi DL có 40/144 đội so với 31/144. DL hơn 444 robot ra đủ pin (1.815 so với 1.371). Lợi ích đội ròng theo ba họ là 0, 2 và 7 đội. Kiểm evidence/analysis/families.csv và pairs.csv. Những số liệu quan sát theo tải là mô tả trên ma trận đã đo.

## Diễn giải replay

| ID của demo | Đầu vào và diễn giải | Mốc nên chiếu |
|---|---|---|
| n2-main | C, DR, DL jobs 318–320. C nhận 2.827/4.080 gói uplink nhưng thiếu bộ đồng bộ, không gọi solver. DR đổi mục tiêu robot 5 bảy lần giữa các trạm xác định. DL giữ trạm 2 cho robot 5. | 59, 95, 109, 127, 240 |
| n0 | Jobs 315–317, cùng fixture và seed với n2-main. C 16 ở 101, DR 12 ở 96, DL 16 ở 126. | 96, 101, 126 |
| n4 | Jobs 321–323. C 1 ở 214, DR 16 ở 122, DL 16 ở 139. Ở toàn bộ nhánh B N4, C gọi solver 322 lần với 0 timeout tìm đường. Giới hạn 240 tick chỉ đủ 34 lệnh một bước, dưới cận qua cổng 42–55 của các fixture nghiên cứu. | 122, 139, 214 và n4-command-budget.pdf |
| n5 | Jobs 324–326. Ba hệ đều 16. DR 112, C 121, DL 137. Đây là một ca cùng đạt, không thay cho so sánh 36 ca. | 30–49, 50, 112, 121, 137 |
| n2-counterexample | Jobs 354–356, 8 cổng và pin tight. C 0, DR 16, DL 11. Thể hiện rủi ro ở DL. | 81, 83, 107 |
| prediction-gain | C, BLC và BPred trên ca phát triển 231. 19,98% của robot 7 ở tick 25, lệnh nhả bị veto ở tick 26. BPred đủ 16 ở 190. | 24, 25, 26, 190 |
| prediction-regression | C, BLC và BPred trên ca phát triển 327. BLC sạc từ 49 và đủ 16 ở 204; BPred cạn pin robot 0 ở 56. Robot 0 đi 17 bước và chờ 39 tick, cần 12,40 điểm, pin đầu 12,38. | 36, 42, 49, 56, 204 |

Các ca được chọn hậu nghiệm để minh họa. Dùng bảng tổng hợp N2 để kết luận về mẫu N2. Các lượt B đã tái tạo đều khớp trường ngoài thời gian đo thực trên máy. Dự báo pin BPred trên development N4 đạt 13/16 so BLC 7/16, thêm 7 ca và mất 1. Trên 6 cặp cùng đạt, BPred − BLC = −35,83 tick. Hai so sánh cùng có số 6 nhưng thuộc hai phép đo riêng. DR-pre đạt 32/64 so với DR 31/64 development. Xem evidence/development/gates.csv và paired.csv. Không suy nguyên nhân duy nhất từ một đường đi hoặc một ca.

## Schema dùng cho web

- catalog.json chứa id, group, title, fixture case, family, network, seed, networkSeed, input hash, energy, robotCount, portCount, duration, focus, marks, runs. ID job trùng giữa các bước. Khóa hiển thị nên là id demo + method + job.
- replays.json là mảng những demo có metadata như catalog cộng geometry và series. Các tọa độ theo x,y từ góc trên trái, trạm đếm từ 0, dấu # là tường. geometry.board là mảng chuỗi. Geometry có starts, initialBattery, releaseTicks, ports và exit.
- series.states[tick] có dạng [qualifiedExits, robots]. Mỗi robots[i] là [x, y, batteryPercent, phaseCode, targetStation]. phaseCode 0 active, 1 charging, 2 completed, 3 dead. Chính sách có thể đang chờ hoặc đi khi active. So vị trí với tick trước để phân biệt. null nghĩa là trace không cung cấp mục tiêu xác định cho tick đó. Tick 0 là trạng thái khởi tạo. endTick là tick cuối từng lượt. Khi global tick vượt endTick, dùng frame cuối và hiển thị tick dừng.
- localview-tick-7.json lưu bản trích raw, keyed 319 và 320. Chỉ lấy station assessments đúng robot và tick. Cùng seed mạng không làm hai LocalView giống nhau. Dùng raw replay để lấy chi tiết packet, đề xuất hay veto mà compact schema không giữ.
- evidence/raw chứa trace gzip thực. evidence/rerun-rows chứa JSON của 15 lượt tái hiện. Bốn trace BLC/BPred lấy từ lưu trữ Bước 15. selected-confirmatory-runs.csv có 15 dòng nguồn. Các tệp CSV dài có thể qua Excel ở chế độ import; tránh để Excel đổi mã hash hoặc ghi đè tệp.

## Bổ sung theo bản báo cáo (5)

- Hình 2 lấy cột via_port của 36 dòng analysis/bounds.csv. Ngân sách là phần nguyên của 240/(2d+1). Mức trễ 2 chỉ dùng để phân tích độ nhạy.
- Hình 3 dùng transport/vehicle_4.csv. Thời điểm ban đầu là before_battery ở hàng đầu tiên của từng mạng. Dừng đường biểu diễn tại EXIT, cạn pin hoặc kết thúc lượt. Các mốc đứng yên sau khi hoàn thành không được nối dài trên biểu đồ.
- Hai cách xem bản đồ dùng cùng dữ liệu demo-data.js. Cột C bổ sung của hai ca phát triển là bản chạy lại 228 và 324 đã đối chiếu cấp lượt. Không cộng các bản chạy này vào tổng số mẫu.
