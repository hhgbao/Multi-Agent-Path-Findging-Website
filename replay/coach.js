/* A reading aid for the seven archived replays. */
(()=>{
 const v=document.documentElement.lang==='vi',t=(vi,en)=>v?vi:en;
 const notes={
 'n0':['101','Đến tick 101, cả 16 robot đã về đích khi dùng Centralized. Tua đến tick 126 để xem D-learn hoàn thành sau bao lâu.','At tick 101 all 16 robots have finished under Centralized. Advance to tick 126 to compare completion times with D-learn.'],
 'n2-main':['240','Ở tick 240, máy chủ đã nhận 2.827 báo cáo nhưng chưa lần nào đủ 17 báo cáo cùng tick để gửi lệnh. Hãy xem mức pin của robot khi đứng chờ.','By tick 240 the server has received 2,827 reports, but never all 17 for one tick. No command has been sent. Check how much energy the waiting robots have lost.'],
 'n4':['7','Đến tick 7 rồi lùi từng bước. Quan sát mục “Bước đã thực hiện” để thấy khoảng thời gian từ lúc máy chủ nhận báo cáo đến lúc robot thực hiện lệnh.','Jump to 7 and step backwards. A report travels up, a command travels back and the world updates. Applied steps reveal why complete messages can still be too slow.'],
 'n5':['40','Ở tick 40, mạng đang gián đoạn. Theo dõi số gói tin bị mất, rồi tiếp tục phát để xem khi nào máy chủ gửi lệnh trở lại.','At 40 the link is down. Watch the lost packet count. Keep playing to see central coordination resume after the outage.'],
 'n2-counterexample':['81','Ở tick 81, D-learn dừng với 11 robot đạt chuẩn. Hãy so với D-rule ở tick 107 và đối chiếu với kịch bản N2 có 4 cổng.','D-learn stops with 11 qualified exits at tick 81. Check D-rule at tick 107, then compare the four-port N2 replay.'],
 'prediction-gain':['25','Theo dõi robot 7 ở tick 25 trong bản BLC rồi bấm +1. Robot còn 19,98% pin, thấp hơn mức 20% cần để nhả cổng. Chuyển sang BPred để xem cùng thời điểm.','Inspect BLC robot 7 at tick 25, then press +1. A 19.98% charge falls short of the 20% release target. Compare BLC with BPred to isolate battery prediction.'],
 'prediction-regression':['56','Khi dùng BPred, robot 0 cạn pin ở tick 56. Chuyển sang BLC và tua về tick 49 để xem thời điểm robot này bắt đầu sạc.','Robot 0 runs out of charge under BPred at tick 56. Switch to BLC and go back to tick 49 to see when the same robot starts charging.']
 };
 const guide=document.createElement('details');guide.className='coach';
 guide.innerHTML='<summary>'+t('Hướng dẫn đọc bản đồ và số liệu','Guide to the map and metrics')+'</summary><div><ol>'+
 '<li>'+t('Chọn kịch bản rồi bấm Phát. Tick là số lần môi trường đã cập nhật. Dùng +1 hoặc −1 để xem từng bước.','Pick a scene and press Play. A tick is one update. Use +1 or −1 to step through the run.')+'</li>'+
 '<li>'+t('Ở chế độ 2D, mỗi cột là một phương pháp. Ở chế độ 3D, đổi phương pháp ngay phía trên bản đồ. Kéo để xoay. Chọn mã robot trong mục Theo dõi.','In 2D, each panel shows one method. In 3D, switch methods above the map, drag to rotate and select a robot to follow.')+'</li>'+
 '<li>'+t('Cổng sạc màu xanh ngọc, EXIT màu cam. Đường màu là đoạn đã đi. Nếu robot biến mất sau khi hoàn thành, nó đã rời kho. Một cột dừng sớm sẽ giữ khung cuối.','Mint means charging port and amber means exit. The trail marks past movement. A completed robot leaves the floor. A stopped run holds its last frame.')+'</li>'+
 '<li>'+t('12/16 nghĩa là 12 trong 16 robot đã đến EXIT với ít nhất 50% pin. Để cả đội đạt chuẩn, mọi robot phải đáp ứng điều kiện này trong 240 tick, không cạn pin hay vi phạm an toàn.','12/16 means 12 qualified exits out of 16 robots. All must exit with at least 50% within 240 ticks, without depletion or physical violations.')+'</li>'+
 '<li>'+t('Bảng máy chủ đếm gói tin theo cả hai chiều. Một kế hoạch có thể gồm nhiều bước. Nếu mục tìm đường ghi “cả lượt”, số lần gọi bộ tìm đường giữ nguyên khi bạn tua.','The server panel counts packets in both directions. One plan may contain several steps. A search count labeled “in run” covers the entire run and stays fixed during playback.')+'</li></ol>'+
 '<p id="coachNote"></p><button type="button" id="coachJump"></button> <a target="_blank" rel="noopener" href="../'+t('vi','index')+'.html#glossary">'+t('Tra thuật ngữ ↗','Glossary ↗')+'</a></div>';
 $('lab').querySelector('.heading').after(guide);
 let last;
 window.updateCoach=()=>{
   if(scene.id===last)return;last=scene.id;
   const entry=notes[last];$('coachNote').textContent=entry[v?1:2];
   $('coachJump').textContent=t('Đến tick ','Jump to tick ')+entry[0];
   $('coachJump').onclick=()=>{
    $('robot').value=String(scene.focus);selectedRobot=scene.focus;
    seek(Number(entry[0]));
    const btns=document.querySelectorAll('.worldActions button');
    if(btns.length)btns[last==='prediction-gain'?1:last==='prediction-regression'?2:0].click();
    guide.open=false;$('lab').querySelector('.controls').scrollIntoView({block:'start'})
   }
 };
 guide.ontoggle=()=>{if(guide.open)pause()};
 window.updateCoach()
})();
