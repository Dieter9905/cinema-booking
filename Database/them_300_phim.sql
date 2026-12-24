-- =====================================================================
--  DỮ LIỆU MẪU BỔ SUNG: 300 PHIM (tên phim hư cấu) + thể loại
--  Chạy SAU file tạo CSDL. Dùng được cho cả PostgreSQL và MySQL.
--  Chạy lại nhiều lần không bị trùng: phim đã có (cùng tên) sẽ được bỏ qua.
-- =====================================================================

INSERT INTO movie (title, description, director, duration_min, age_rating, release_date, status)
SELECT v.title, v.description, v.director, v.duration_min, v.age_rating, CAST(v.release_date AS DATE), v.status FROM (
  SELECT 'Chuyến Đi Biển Sâu' AS title, 'Chuyến phiêu lưu đầy thử thách của chuyến đi biển sâu.' AS description, 'Hoàng Ngọc' AS director, 141 AS duration_min, 'T13' AS age_rating, '2026-01-05' AS release_date, 'STOPPED' AS status
  UNION ALL SELECT 'Lựa Chọn Thứ Hai', 'Bộ phim tâm lý sâu lắng về lựa chọn thứ hai.', 'Phan Long', 132, 'T16', '2026-04-13', 'STOPPED'
  UNION ALL SELECT 'Thám Hiểm Phương Nam', 'Chuyến phiêu lưu đầy thử thách của thám hiểm phương nam.', 'Đặng Huy', 145, 'T13', '2026-06-12', 'STOPPED'
  UNION ALL SELECT 'Chàng Rể Xuyên Tết', 'Tiếng cười rộn ràng cùng chàng rể xuyên tết.', 'Phan Minh', 113, 'P', '2027-03-08', 'COMING_SOON'
  UNION ALL SELECT 'Cơn Mưa Không Quên', 'Câu chuyện tình cảm nhẹ nhàng về cơn mưa không quên.', 'Bùi Linh', 123, 'K', '2026-01-08', 'STOPPED'
  UNION ALL SELECT 'Chú Voi Và Chiếc Ô Thần', 'Câu chuyện hoạt hình ấm áp kể về chú voi và chiếc ô thần.', 'Đỗ Anh', 97, 'P', '2026-11-14', 'NOW_SHOWING'
  UNION ALL SELECT 'Kỷ Nguyên Thứ Chín', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân kỷ nguyên thứ chín.', 'Phan Mai', 152, 'T13', '2026-10-26', 'NOW_SHOWING'
  UNION ALL SELECT 'Siêu Quậy Ngố Tàu', 'Tiếng cười rộn ràng cùng siêu quậy ngố tàu.', 'Nguyễn Mai', 99, 'T13', '2026-03-11', 'STOPPED'
  UNION ALL SELECT 'Cơn Mưa Năm Ấy', 'Câu chuyện tình cảm nhẹ nhàng về cơn mưa năm ấy.', 'Dương Bảo', 117, 'K', '2026-07-19', 'NOW_SHOWING'
  UNION ALL SELECT 'Hành Tinh Thứ Chín', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân hành tinh thứ chín.', 'Lý Huy', 173, 'T13', '2026-06-17', 'STOPPED'
  UNION ALL SELECT 'Người Lạ Đã Mất', 'Bộ phim tâm lý sâu lắng về người lạ đã mất.', 'Võ Anh', 133, 'T13', '2026-03-29', 'STOPPED'
  UNION ALL SELECT 'Bản Đồ Ngàn Năm', 'Chuyến phiêu lưu đầy thử thách của bản đồ ngàn năm.', 'Trần Thảo', 125, 'P', '2026-04-30', 'STOPPED'
  UNION ALL SELECT 'Thương Năm Ấy', 'Câu chuyện tình cảm nhẹ nhàng về thương năm ấy.', 'Phan Duy', 107, 'T16', '2027-03-06', 'COMING_SOON'
  UNION ALL SELECT 'Đặc Vụ Biên Giới', 'Màn hành động nghẹt thở xoay quanh đặc vụ biên giới.', 'Vũ Bảo', 164, 'T13', '2026-09-22', 'NOW_SHOWING'
  UNION ALL SELECT 'Truy Tìm Rừng Già', 'Chuyến phiêu lưu đầy thử thách của truy tìm rừng già.', 'Nguyễn Mai', 119, 'P', '2027-03-21', 'COMING_SOON'
  UNION ALL SELECT 'Kỷ Nguyên Thời Gian', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân kỷ nguyên thời gian.', 'Hoàng Quang', 135, 'T16', '2027-02-04', 'COMING_SOON'
  UNION ALL SELECT 'Mẹ Ơi Bên Kia Sông', 'Bộ phim tâm lý sâu lắng về mẹ ơi bên kia sông.', 'Huỳnh Anh', 114, 'T13', '2027-02-12', 'COMING_SOON'
  UNION ALL SELECT 'Rô-bốt Tí Hon Học Bay', 'Câu chuyện hoạt hình ấm áp kể về rô-bốt tí hon học bay.', 'Lý Thảo', 85, 'P', '2027-02-06', 'COMING_SOON'
  UNION ALL SELECT 'Hẹn Em Đầu Tiên', 'Câu chuyện tình cảm nhẹ nhàng về hẹn em đầu tiên.', 'Trần Trang', 112, 'K', '2026-10-12', 'NOW_SHOWING'
  UNION ALL SELECT 'Căn Phòng Không Lối Thoát 3', 'Những bí ẩn rùng rợn bao trùm căn phòng không lối thoát 3.', 'Đặng Anh', 91, 'T18', '2026-03-29', 'STOPPED'
  UNION ALL SELECT 'Căn Phòng Câm Lặng', 'Những bí ẩn rùng rợn bao trùm căn phòng câm lặng.', 'Lê Long', 119, 'T18', '2026-10-29', 'NOW_SHOWING'
  UNION ALL SELECT 'Tiếng Gọi Không Lối Thoát 3', 'Những bí ẩn rùng rợn bao trùm tiếng gọi không lối thoát 3.', 'Bùi Linh', 91, 'T16', '2027-03-20', 'COMING_SOON'
  UNION ALL SELECT 'Mùa Hè Cuối Phố 3', 'Câu chuyện tình cảm nhẹ nhàng về mùa hè cuối phố 3.', 'Lý Huy', 108, 'K', '2026-06-11', 'STOPPED'
  UNION ALL SELECT 'Vết Nứt Tuổi Thơ', 'Bộ phim tâm lý sâu lắng về vết nứt tuổi thơ.', 'Lê Long', 122, 'T13', '2027-03-17', 'COMING_SOON'
  UNION ALL SELECT 'Hành Trình Biển Sâu', 'Chuyến phiêu lưu đầy thử thách của hành trình biển sâu.', 'Lý Anh', 149, 'K', '2026-05-29', 'STOPPED'
  UNION ALL SELECT 'Vũ Trụ Thứ Chín', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân vũ trụ thứ chín.', 'Đặng Long', 122, 'T13', '2026-06-25', 'STOPPED'
  UNION ALL SELECT 'Cô Bé Và Khu Rừng Kỳ Diệu 3', 'Câu chuyện hoạt hình ấm áp kể về cô bé và khu rừng kỳ diệu 3.', 'Ngô Thảo', 98, 'P', '2026-11-02', 'NOW_SHOWING'
  UNION ALL SELECT 'Người Máy Không Trọng Lực', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân người máy không trọng lực.', 'Hoàng Quang', 149, 'T13', '2027-02-02', 'COMING_SOON'
  UNION ALL SELECT 'Truy Tìm Sơn Đoòng', 'Chuyến phiêu lưu đầy thử thách của truy tìm sơn đoòng.', 'Ngô Linh', 116, 'K', '2026-01-09', 'STOPPED'
  UNION ALL SELECT 'Bệnh Viện Cuối Hẻm', 'Những bí ẩn rùng rợn bao trùm bệnh viện cuối hẻm.', 'Võ Quang', 117, 'T18', '2026-10-11', 'NOW_SHOWING'
  UNION ALL SELECT 'Hố Đen Cuối Cùng 2', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân hố đen cuối cùng 2.', 'Dương Bảo', 129, 'T13', '2026-11-18', 'NOW_SHOWING'
  UNION ALL SELECT 'Vượt Núi Vua Hùng', 'Chuyến phiêu lưu đầy thử thách của vượt núi vua hùng.', 'Lý Trang', 122, 'K', '2026-05-22', 'STOPPED'
  UNION ALL SELECT 'Đại Gia Xuyên Tết', 'Tiếng cười rộn ràng cùng đại gia xuyên tết.', 'Phạm Duy', 116, 'P', '2026-03-20', 'STOPPED'
  UNION ALL SELECT 'Căn Phòng Không Lối Thoát', 'Những bí ẩn rùng rợn bao trùm căn phòng không lối thoát.', 'Đặng Khoa', 113, 'T16', '2027-01-10', 'COMING_SOON'
  UNION ALL SELECT 'Vệ Sĩ Không Khoan Nhượng', 'Màn hành động nghẹt thở xoay quanh vệ sĩ không khoan nhượng.', 'Dương Anh', 135, 'T16', '2026-12-23', 'COMING_SOON'
  UNION ALL SELECT 'Đêm Cuối Hẻm 3', 'Những bí ẩn rùng rợn bao trùm đêm cuối hẻm 3.', 'Dương Anh', 113, 'T16', '2026-06-20', 'STOPPED'
  UNION ALL SELECT 'Tiếng Gọi Không Lối Thoát', 'Những bí ẩn rùng rợn bao trùm tiếng gọi không lối thoát.', 'Nguyễn Mai', 96, 'T16', '2026-07-02', 'STOPPED'
  UNION ALL SELECT 'Vết Nứt Không Nói', 'Bộ phim tâm lý sâu lắng về vết nứt không nói.', 'Đặng Long', 133, 'T13', '2027-02-02', 'COMING_SOON'
  UNION ALL SELECT 'Con Búp Bê Câm Lặng 2', 'Những bí ẩn rùng rợn bao trùm con búp bê câm lặng 2.', 'Lý Trang', 92, 'T18', '2026-03-01', 'STOPPED'
  UNION ALL SELECT 'Đại Gia Miền Tây', 'Tiếng cười rộn ràng cùng đại gia miền tây.', 'Dương Trang', 110, 'K', '2026-11-09', 'NOW_SHOWING'
  UNION ALL SELECT 'Cô Bé Về Nhà', 'Câu chuyện hoạt hình ấm áp kể về cô bé về nhà.', 'Lý Thảo', 95, 'P', '2026-06-04', 'STOPPED'
  UNION ALL SELECT 'Chim Sẻ Siêu Quậy', 'Câu chuyện hoạt hình ấm áp kể về chim sẻ siêu quậy.', 'Dương Quang', 104, 'P', '2026-07-03', 'STOPPED'
  UNION ALL SELECT 'Đứa Con Của Tôi', 'Bộ phim tâm lý sâu lắng về đứa con của tôi.', 'Lý Huy', 127, 'T16', '2026-04-26', 'STOPPED'
  UNION ALL SELECT 'Tín Hiệu Không Trọng Lực', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân tín hiệu không trọng lực.', 'Đỗ Anh', 165, 'T16', '2026-04-11', 'STOPPED'
  UNION ALL SELECT 'Bản Đồ Rừng Già', 'Chuyến phiêu lưu đầy thử thách của bản đồ rừng già.', 'Lê Anh', 121, 'P', '2026-08-15', 'NOW_SHOWING'
  UNION ALL SELECT 'Thành Phố Đỏ', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân thành phố đỏ.', 'Lý Mai', 124, 'T13', '2026-10-07', 'NOW_SHOWING'
  UNION ALL SELECT 'Ông Ngoại Có Võ', 'Tiếng cười rộn ràng cùng ông ngoại có võ.', 'Đặng Anh', 116, 'K', '2026-07-25', 'NOW_SHOWING'
  UNION ALL SELECT 'Rô-bốt Tí Hon Siêu Quậy', 'Câu chuyện hoạt hình ấm áp kể về rô-bốt tí hon siêu quậy.', 'Dương Bảo', 92, 'K', '2026-08-06', 'NOW_SHOWING'
  UNION ALL SELECT 'Ngôi Nhà Không Lối Thoát', 'Những bí ẩn rùng rợn bao trùm ngôi nhà không lối thoát.', 'Lý Mai', 108, 'T18', '2026-05-10', 'STOPPED'
  UNION ALL SELECT 'Người Lạ Không Nói 2', 'Bộ phim tâm lý sâu lắng về người lạ không nói 2.', 'Vũ Bảo', 117, 'T16', '2026-11-22', 'NOW_SHOWING'
  UNION ALL SELECT 'Biệt Kích Mật Danh X', 'Màn hành động nghẹt thở xoay quanh biệt kích mật danh x.', 'Trần Thảo', 154, 'T13', '2026-11-15', 'NOW_SHOWING'
  UNION ALL SELECT 'Sát Thủ Cuối Cùng', 'Màn hành động nghẹt thở xoay quanh sát thủ cuối cùng.', 'Đặng Khoa', 129, 'T13', '2026-04-23', 'STOPPED'
  UNION ALL SELECT 'Thám Hiểm Cổng Trời', 'Chuyến phiêu lưu đầy thử thách của thám hiểm cổng trời.', 'Lê Anh', 126, 'P', '2026-02-25', 'STOPPED'
  UNION ALL SELECT 'Đêm Câm Lặng', 'Những bí ẩn rùng rợn bao trùm đêm câm lặng.', 'Lý Thảo', 100, 'T18', '2026-08-30', 'NOW_SHOWING'
  UNION ALL SELECT 'Chàng Rể Nổi Loạn', 'Tiếng cười rộn ràng cùng chàng rể nổi loạn.', 'Phan Mai', 113, 'K', '2026-01-19', 'STOPPED'
  UNION ALL SELECT 'Tiếng Vọng Không Nói', 'Bộ phim tâm lý sâu lắng về tiếng vọng không nói.', 'Huỳnh Anh', 137, 'T13', '2027-03-08', 'COMING_SOON'
  UNION ALL SELECT 'Kho Báu Kim Tự Tháp', 'Chuyến phiêu lưu đầy thử thách của kho báu kim tự tháp.', 'Võ Mai', 105, 'T13', '2027-01-28', 'COMING_SOON'
  UNION ALL SELECT 'Tín Hiệu Cuối Cùng', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân tín hiệu cuối cùng.', 'Trần Thảo', 170, 'T13', '2026-07-04', 'STOPPED'
  UNION ALL SELECT 'Ba Chàng Miền Tây', 'Tiếng cười rộn ràng cùng ba chàng miền tây.', 'Võ Linh', 103, 'P', '2026-11-19', 'NOW_SHOWING'
  UNION ALL SELECT 'Tiếng Vọng Cuối Đời', 'Bộ phim tâm lý sâu lắng về tiếng vọng cuối đời.', 'Phan Tuấn', 113, 'T16', '2027-03-15', 'COMING_SOON'
  UNION ALL SELECT 'Ký Ức Bên Kia Sông', 'Bộ phim tâm lý sâu lắng về ký ức bên kia sông.', 'Võ Quang', 125, 'T13', '2027-03-15', 'COMING_SOON'
  UNION ALL SELECT 'Bệnh Viện Câm Lặng', 'Những bí ẩn rùng rợn bao trùm bệnh viện câm lặng.', 'Hoàng Minh', 115, 'T16', '2026-03-20', 'STOPPED'
  UNION ALL SELECT 'Kẻ Báo Thù Thép', 'Màn hành động nghẹt thở xoay quanh kẻ báo thù thép.', 'Trần Quang', 154, 'T16', '2026-04-02', 'STOPPED'
  UNION ALL SELECT 'Ngôi Làng Lúc Nửa Đêm', 'Những bí ẩn rùng rợn bao trùm ngôi làng lúc nửa đêm.', 'Đặng Anh', 94, 'T18', '2026-01-28', 'STOPPED'
  UNION ALL SELECT 'Lựa Chọn Vô Hình', 'Bộ phim tâm lý sâu lắng về lựa chọn vô hình.', 'Phan Long', 126, 'T13', '2026-09-21', 'NOW_SHOWING'
  UNION ALL SELECT 'Kỷ Nguyên Mất Tích 2', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân kỷ nguyên mất tích 2.', 'Lý Thảo', 152, 'T16', '2026-01-30', 'STOPPED'
  UNION ALL SELECT 'Hành Tinh Song Song', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân hành tinh song song.', 'Ngô Thảo', 157, 'T16', '2027-03-21', 'COMING_SOON'
  UNION ALL SELECT 'Thương Rực Rỡ', 'Câu chuyện tình cảm nhẹ nhàng về thương rực rỡ.', 'Hoàng Phong', 129, 'T16', '2026-09-11', 'NOW_SHOWING'
  UNION ALL SELECT 'Huyền Thoại Ngàn Năm', 'Chuyến phiêu lưu đầy thử thách của huyền thoại ngàn năm.', 'Huỳnh Anh', 147, 'P', '2026-06-08', 'STOPPED'
  UNION ALL SELECT 'Cô Bé Học Bay', 'Câu chuyện hoạt hình ấm áp kể về cô bé học bay.', 'Hoàng Quang', 86, 'K', '2026-11-15', 'NOW_SHOWING'
  UNION ALL SELECT 'Chuyến Đi Rừng Già 2', 'Chuyến phiêu lưu đầy thử thách của chuyến đi rừng già 2.', 'Đặng Thanh', 123, 'K', '2026-11-28', 'NOW_SHOWING'
  UNION ALL SELECT 'Cuộc Chiến Biên Giới', 'Màn hành động nghẹt thở xoay quanh cuộc chiến biên giới.', 'Hoàng Minh', 116, 'T13', '2026-05-20', 'STOPPED'
  UNION ALL SELECT 'Lá Thư Gửi Em', 'Câu chuyện tình cảm nhẹ nhàng về lá thư gửi em.', 'Đặng Huy', 130, 'T16', '2026-11-21', 'NOW_SHOWING'
  UNION ALL SELECT 'Siêu Quậy Bá Đạo', 'Tiếng cười rộn ràng cùng siêu quậy bá đạo.', 'Lê Anh', 108, 'P', '2026-10-07', 'NOW_SHOWING'
  UNION ALL SELECT 'Chú Voi Và Khu Rừng Kỳ Diệu 3', 'Câu chuyện hoạt hình ấm áp kể về chú voi và khu rừng kỳ diệu 3.', 'Nguyễn Mai', 105, 'K', '2026-10-16', 'NOW_SHOWING'
  UNION ALL SELECT 'Gia Đình Thứ Hai', 'Bộ phim tâm lý sâu lắng về gia đình thứ hai.', 'Bùi Minh', 106, 'T16', '2026-03-20', 'STOPPED'
  UNION ALL SELECT 'Chú Rồng Siêu Quậy', 'Câu chuyện hoạt hình ấm áp kể về chú rồng siêu quậy.', 'Đặng Thanh', 82, 'K', '2026-01-10', 'STOPPED'
  UNION ALL SELECT 'Chú Cá Đi Tìm Mặt Trăng', 'Câu chuyện hoạt hình ấm áp kể về chú cá đi tìm mặt trăng.', 'Đặng Khoa', 94, 'K', '2026-08-30', 'NOW_SHOWING'
  UNION ALL SELECT 'Cơn Mưa Rực Rỡ', 'Câu chuyện tình cảm nhẹ nhàng về cơn mưa rực rỡ.', 'Dương Anh', 126, 'T13', '2027-03-11', 'COMING_SOON'
  UNION ALL SELECT 'Ngôi Làng Bỏ Hoang', 'Những bí ẩn rùng rợn bao trùm ngôi làng bỏ hoang.', 'Phan Mai', 106, 'T16', '2026-10-29', 'NOW_SHOWING'
  UNION ALL SELECT 'Tiếng Vọng Trở Về', 'Bộ phim tâm lý sâu lắng về tiếng vọng trở về.', 'Lê Long', 115, 'T16', '2026-09-29', 'NOW_SHOWING'
  UNION ALL SELECT 'Tấm Cám Có Võ 2', 'Tiếng cười rộn ràng cùng tấm cám có võ 2.', 'Trần Trang', 113, 'P', '2026-09-29', 'NOW_SHOWING'
  UNION ALL SELECT 'Chim Sẻ Đi Tìm Mặt Trăng', 'Câu chuyện hoạt hình ấm áp kể về chim sẻ đi tìm mặt trăng.', 'Dương Trang', 105, 'P', '2027-02-18', 'COMING_SOON'
  UNION ALL SELECT 'Hành Trình Vua Hùng', 'Chuyến phiêu lưu đầy thử thách của hành trình vua hùng.', 'Lý Trang', 105, 'K', '2026-05-15', 'STOPPED'
  UNION ALL SELECT 'Ngôi Nhà Bỏ Hoang', 'Những bí ẩn rùng rợn bao trùm ngôi nhà bỏ hoang.', 'Phan Duy', 107, 'T16', '2026-11-20', 'NOW_SHOWING'
  UNION ALL SELECT 'Tín Hiệu Mất Tích', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân tín hiệu mất tích.', 'Dương Bảo', 133, 'T13', '2026-01-18', 'STOPPED'
  UNION ALL SELECT 'Cô Dâu Bất Đắc Dĩ', 'Tiếng cười rộn ràng cùng cô dâu bất đắc dĩ.', 'Đặng Huy', 124, 'P', '2026-05-13', 'STOPPED'
  UNION ALL SELECT 'Một Ngày Năm Ấy', 'Câu chuyện tình cảm nhẹ nhàng về một ngày năm ấy.', 'Huỳnh Phong', 97, 'T13', '2026-04-27', 'STOPPED'
  UNION ALL SELECT 'Bí Ẩn Kim Tự Tháp 2', 'Chuyến phiêu lưu đầy thử thách của bí ẩn kim tự tháp 2.', 'Trần Thảo', 112, 'T13', '2026-03-29', 'STOPPED'
  UNION ALL SELECT 'Người Máy Thời Gian', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân người máy thời gian.', 'Dương Thanh', 116, 'T16', '2026-12-02', 'NOW_SHOWING'
  UNION ALL SELECT 'Chú Rồng Dưới Đáy Đại Dương', 'Câu chuyện hoạt hình ấm áp kể về chú rồng dưới đáy đại dương.', 'Đặng Huy', 84, 'K', '2027-02-03', 'COMING_SOON'
  UNION ALL SELECT 'Kỷ Nguyên Đỏ', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân kỷ nguyên đỏ.', 'Nguyễn Mai', 120, 'T16', '2026-03-13', 'STOPPED'
  UNION ALL SELECT 'Trạm Không Gian Lượng Tử 3', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân trạm không gian lượng tử 3.', 'Nguyễn Mai', 171, 'T13', '2026-05-02', 'STOPPED'
  UNION ALL SELECT 'Cô Dâu Có Võ', 'Tiếng cười rộn ràng cùng cô dâu có võ.', 'Đặng Thanh', 124, 'P', '2026-10-18', 'NOW_SHOWING'
  UNION ALL SELECT 'Lằn Ranh Cuối Cùng', 'Màn hành động nghẹt thở xoay quanh lằn ranh cuối cùng.', 'Huỳnh Phong', 152, 'T16', '2026-10-30', 'NOW_SHOWING'
  UNION ALL SELECT 'Mẹ Ơi Tuổi Thơ 3', 'Bộ phim tâm lý sâu lắng về mẹ ơi tuổi thơ 3.', 'Bùi Minh', 128, 'T16', '2026-03-17', 'STOPPED'
  UNION ALL SELECT 'Chuyến Xe Số 13', 'Những bí ẩn rùng rợn bao trùm chuyến xe số 13.', 'Huỳnh Hải', 116, 'T18', '2026-03-04', 'STOPPED'
  UNION ALL SELECT 'Mẹ Ơi Trở Về', 'Bộ phim tâm lý sâu lắng về mẹ ơi trở về.', 'Huỳnh Quang', 128, 'T16', '2026-08-13', 'NOW_SHOWING'
  UNION ALL SELECT 'Đứa Con Không Nói', 'Bộ phim tâm lý sâu lắng về đứa con không nói.', 'Huỳnh Anh', 113, 'T16', '2026-02-22', 'STOPPED'
  UNION ALL SELECT 'Chuyến Đi Ngàn Năm', 'Chuyến phiêu lưu đầy thử thách của chuyến đi ngàn năm.', 'Hoàng Minh', 138, 'K', '2026-02-21', 'STOPPED'
  UNION ALL SELECT 'Chuyến Đi Cổng Trời', 'Chuyến phiêu lưu đầy thử thách của chuyến đi cổng trời.', 'Phan Duy', 115, 'P', '2026-10-05', 'NOW_SHOWING'
  UNION ALL SELECT 'Bố Già Có Võ', 'Tiếng cười rộn ràng cùng bố già có võ.', 'Vũ Bảo', 98, 'K', '2026-06-03', 'STOPPED'
  UNION ALL SELECT 'Huyền Thoại Phương Nam', 'Chuyến phiêu lưu đầy thử thách của huyền thoại phương nam.', 'Võ Linh', 132, 'K', '2027-01-13', 'COMING_SOON'
  UNION ALL SELECT 'Tấm Cám Hụt Hơi', 'Tiếng cười rộn ràng cùng tấm cám hụt hơi.', 'Lý Thảo', 114, 'T13', '2026-11-19', 'NOW_SHOWING'
  UNION ALL SELECT 'Mùa Hè Bên Bờ Biển', 'Câu chuyện tình cảm nhẹ nhàng về mùa hè bên bờ biển.', 'Trần Thảo', 119, 'T16', '2026-07-18', 'NOW_SHOWING'
  UNION ALL SELECT 'Sát Thủ Không Khoan Nhượng', 'Màn hành động nghẹt thở xoay quanh sát thủ không khoan nhượng.', 'Ngô Thảo', 142, 'T13', '2026-09-09', 'NOW_SHOWING'
  UNION ALL SELECT 'Hành Tinh Mất Tích 2', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân hành tinh mất tích 2.', 'Hoàng Bảo', 144, 'T16', '2026-03-01', 'STOPPED'
  UNION ALL SELECT 'Thỏ Ngọc Và Chiếc Ô Thần', 'Câu chuyện hoạt hình ấm áp kể về thỏ ngọc và chiếc ô thần.', 'Dương Quang', 104, 'P', '2026-01-02', 'STOPPED'
  UNION ALL SELECT 'Ngôi Làng Rằm Tháng Bảy 2', 'Những bí ẩn rùng rợn bao trùm ngôi làng rằm tháng bảy 2.', 'Trần Thảo', 117, 'T18', '2027-02-28', 'COMING_SOON'
  UNION ALL SELECT 'Vũ Trụ Song Song 3', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân vũ trụ song song 3.', 'Phan Long', 175, 'T13', '2026-05-02', 'STOPPED'
  UNION ALL SELECT 'Đảo Hoang Đảo 3', 'Chuyến phiêu lưu đầy thử thách của đảo hoang đảo 3.', 'Phan Duy', 131, 'P', '2026-08-05', 'NOW_SHOWING'
  UNION ALL SELECT 'Người Lạ Không Nói', 'Bộ phim tâm lý sâu lắng về người lạ không nói.', 'Ngô Thảo', 140, 'T13', '2026-01-25', 'STOPPED'
  UNION ALL SELECT 'Chú Cá Đi Tìm Mặt Trăng 2', 'Câu chuyện hoạt hình ấm áp kể về chú cá đi tìm mặt trăng 2.', 'Đỗ Huy', 105, 'P', '2026-11-05', 'NOW_SHOWING'
  UNION ALL SELECT 'Bạn Nhỏ Học Bay', 'Câu chuyện hoạt hình ấm áp kể về bạn nhỏ học bay.', 'Lý Huy', 93, 'K', '2026-02-08', 'STOPPED'
  UNION ALL SELECT 'Đại Gia Có Võ', 'Tiếng cười rộn ràng cùng đại gia có võ.', 'Trần Thảo', 106, 'T13', '2026-09-28', 'NOW_SHOWING'
  UNION ALL SELECT 'Đứa Con Trở Về', 'Bộ phim tâm lý sâu lắng về đứa con trở về.', 'Đặng Khoa', 137, 'T16', '2027-03-21', 'COMING_SOON'
  UNION ALL SELECT 'Con Búp Bê Câm Lặng', 'Những bí ẩn rùng rợn bao trùm con búp bê câm lặng.', 'Võ Linh', 97, 'T16', '2026-05-16', 'STOPPED'
  UNION ALL SELECT 'Nụ Cười Đầu Tiên', 'Câu chuyện tình cảm nhẹ nhàng về nụ cười đầu tiên.', 'Vũ Bảo', 116, 'T16', '2026-06-12', 'STOPPED'
  UNION ALL SELECT 'Bản Đồ Sa Mạc', 'Chuyến phiêu lưu đầy thử thách của bản đồ sa mạc.', 'Lý Trang', 127, 'T13', '2026-12-12', 'COMING_SOON'
  UNION ALL SELECT 'Gia Đình Không Nói', 'Bộ phim tâm lý sâu lắng về gia đình không nói.', 'Đỗ Anh', 122, 'T16', '2026-07-03', 'STOPPED'
  UNION ALL SELECT 'Thành Phố Đỏ 3', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân thành phố đỏ 3.', 'Võ Linh', 116, 'T16', '2026-08-27', 'NOW_SHOWING'
  UNION ALL SELECT 'Sát Thủ Rực Lửa', 'Màn hành động nghẹt thở xoay quanh sát thủ rực lửa.', 'Huỳnh Quang', 110, 'T13', '2026-07-16', 'NOW_SHOWING'
  UNION ALL SELECT 'Mùa Hè Ở Đà Lạt', 'Câu chuyện tình cảm nhẹ nhàng về mùa hè ở đà lạt.', 'Dương Trang', 129, 'K', '2026-01-26', 'STOPPED'
  UNION ALL SELECT 'Kẻ Báo Thù Cuối Cùng 3', 'Màn hành động nghẹt thở xoay quanh kẻ báo thù cuối cùng 3.', 'Đặng Huy', 114, 'T13', '2026-04-28', 'STOPPED'
  UNION ALL SELECT 'Chú Voi Về Nhà 3', 'Câu chuyện hoạt hình ấm áp kể về chú voi về nhà 3.', 'Đỗ Anh', 104, 'P', '2027-03-03', 'COMING_SOON'
  UNION ALL SELECT 'Vượt Núi Kim Tự Tháp', 'Chuyến phiêu lưu đầy thử thách của vượt núi kim tự tháp.', 'Ngô Linh', 119, 'P', '2027-02-11', 'COMING_SOON'
  UNION ALL SELECT 'Ba Chàng Xuyên Tết', 'Tiếng cười rộn ràng cùng ba chàng xuyên tết.', 'Dương Quang', 119, 'T13', '2027-01-02', 'COMING_SOON'
  UNION ALL SELECT 'Huyền Thoại Sa Mạc', 'Chuyến phiêu lưu đầy thử thách của huyền thoại sa mạc.', 'Lê Long', 149, 'P', '2026-03-17', 'STOPPED'
  UNION ALL SELECT 'Chuyến Xe Bỏ Hoang', 'Những bí ẩn rùng rợn bao trùm chuyến xe bỏ hoang.', 'Huỳnh Anh', 100, 'T16', '2027-01-15', 'COMING_SOON'
  UNION ALL SELECT 'Bố Già Tuổi Teen', 'Tiếng cười rộn ràng cùng bố già tuổi teen.', 'Lý Trang', 115, 'P', '2026-07-17', 'NOW_SHOWING'
  UNION ALL SELECT 'Lằn Ranh Ngàn Cân', 'Màn hành động nghẹt thở xoay quanh lằn ranh ngàn cân.', 'Lý Mai', 126, 'T13', '2026-05-22', 'STOPPED'
  UNION ALL SELECT 'Ba Chàng Miền Tây 2', 'Tiếng cười rộn ràng cùng ba chàng miền tây 2.', 'Trần Thảo', 112, 'P', '2026-12-20', 'COMING_SOON'
  UNION ALL SELECT 'Lời Nguyền Bỏ Hoang', 'Những bí ẩn rùng rợn bao trùm lời nguyền bỏ hoang.', 'Nguyễn Mai', 98, 'T18', '2026-12-16', 'COMING_SOON'
  UNION ALL SELECT 'Cỗ Máy Băng Giá', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân cỗ máy băng giá.', 'Võ Mai', 133, 'T13', '2026-07-04', 'STOPPED'
  UNION ALL SELECT 'Cỗ Máy Thời Gian', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân cỗ máy thời gian.', 'Lê Anh', 144, 'T16', '2026-01-18', 'STOPPED'
  UNION ALL SELECT 'Bạn Nhỏ Ở Xứ Sở Kẹo Ngọt 3', 'Câu chuyện hoạt hình ấm áp kể về bạn nhỏ ở xứ sở kẹo ngọt 3.', 'Lý Anh', 84, 'K', '2026-02-06', 'STOPPED'
  UNION ALL SELECT 'Sát Thủ Thép', 'Màn hành động nghẹt thở xoay quanh sát thủ thép.', 'Hoàng Thảo', 144, 'T13', '2026-02-16', 'STOPPED'
  UNION ALL SELECT 'Lằn Ranh Không Khoan Nhượng 3', 'Màn hành động nghẹt thở xoay quanh lằn ranh không khoan nhượng 3.', 'Phạm Duy', 163, 'T16', '2026-02-18', 'STOPPED'
  UNION ALL SELECT 'Hố Đen Lượng Tử', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân hố đen lượng tử.', 'Dương Bảo', 155, 'T16', '2026-07-03', 'STOPPED'
  UNION ALL SELECT 'Cỗ Máy Mất Tích', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân cỗ máy mất tích.', 'Trần Quang', 170, 'T13', '2026-10-12', 'NOW_SHOWING'
  UNION ALL SELECT 'Truy Sát Mật Danh X', 'Màn hành động nghẹt thở xoay quanh truy sát mật danh x.', 'Phan Mai', 119, 'T18', '2026-01-27', 'STOPPED'
  UNION ALL SELECT 'Trạm Không Gian Thời Gian 3', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân trạm không gian thời gian 3.', 'Huỳnh Anh', 144, 'T13', '2026-04-26', 'STOPPED'
  UNION ALL SELECT 'Chú Mèo Siêu Quậy', 'Câu chuyện hoạt hình ấm áp kể về chú mèo siêu quậy.', 'Đặng Huy', 99, 'P', '2026-03-30', 'STOPPED'
  UNION ALL SELECT 'Tiếng Gọi Rằm Tháng Bảy', 'Những bí ẩn rùng rợn bao trùm tiếng gọi rằm tháng bảy.', 'Hoàng Thảo', 92, 'T18', '2027-02-25', 'COMING_SOON'
  UNION ALL SELECT 'Lá Thư Dịu Dàng 2', 'Câu chuyện tình cảm nhẹ nhàng về lá thư dịu dàng 2.', 'Dương Thanh', 124, 'T13', '2027-01-14', 'COMING_SOON'
  UNION ALL SELECT 'Chuyện Tình Cuối Phố', 'Câu chuyện tình cảm nhẹ nhàng về chuyện tình cuối phố.', 'Đặng Long', 113, 'K', '2026-08-27', 'NOW_SHOWING'
  UNION ALL SELECT 'Chú Mèo Ở Xứ Sở Kẹo Ngọt', 'Câu chuyện hoạt hình ấm áp kể về chú mèo ở xứ sở kẹo ngọt.', 'Đỗ Anh', 92, 'K', '2027-02-03', 'COMING_SOON'
  UNION ALL SELECT 'Vượt Núi Rừng Già 3', 'Chuyến phiêu lưu đầy thử thách của vượt núi rừng già 3.', 'Phạm Duy', 108, 'P', '2026-03-03', 'STOPPED'
  UNION ALL SELECT 'Vũ Trụ Cuối Cùng', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân vũ trụ cuối cùng.', 'Đặng Anh', 133, 'T13', '2026-05-16', 'STOPPED'
  UNION ALL SELECT 'Chàng Rể Đi Lạc', 'Tiếng cười rộn ràng cùng chàng rể đi lạc.', 'Đỗ Huy', 125, 'P', '2026-09-23', 'NOW_SHOWING'
  UNION ALL SELECT 'Ông Ngoại Ngố Tàu 3', 'Tiếng cười rộn ràng cùng ông ngoại ngố tàu 3.', 'Đỗ Anh', 125, 'T13', '2026-02-17', 'STOPPED'
  UNION ALL SELECT 'Vệ Sĩ Bóng Đêm 2', 'Màn hành động nghẹt thở xoay quanh vệ sĩ bóng đêm 2.', 'Võ Phong', 130, 'T18', '2027-01-02', 'COMING_SOON'
  UNION ALL SELECT 'Ngôi Nhà Số 13', 'Những bí ẩn rùng rợn bao trùm ngôi nhà số 13.', 'Võ Anh', 120, 'T16', '2027-01-29', 'COMING_SOON'
  UNION ALL SELECT 'Người Cha Cuối Đời', 'Bộ phim tâm lý sâu lắng về người cha cuối đời.', 'Phan Minh', 112, 'T13', '2026-11-01', 'NOW_SHOWING'
  UNION ALL SELECT 'Lằn Ranh Mật Danh X 2', 'Màn hành động nghẹt thở xoay quanh lằn ranh mật danh x 2.', 'Ngô Linh', 155, 'T16', '2026-06-09', 'STOPPED'
  UNION ALL SELECT 'Cô Bé Ở Xứ Sở Kẹo Ngọt', 'Câu chuyện hoạt hình ấm áp kể về cô bé ở xứ sở kẹo ngọt.', 'Dương Thanh', 80, 'P', '2026-07-02', 'STOPPED'
  UNION ALL SELECT 'Biệt Kích Biên Giới', 'Màn hành động nghẹt thở xoay quanh biệt kích biên giới.', 'Lý Anh', 110, 'T18', '2026-01-20', 'STOPPED'
  UNION ALL SELECT 'Mùa Hè Năm Ấy', 'Câu chuyện tình cảm nhẹ nhàng về mùa hè năm ấy.', 'Dương Thanh', 122, 'T16', '2026-07-19', 'NOW_SHOWING'
  UNION ALL SELECT 'Chú Cá Học Bay', 'Câu chuyện hoạt hình ấm áp kể về chú cá học bay.', 'Dương Thanh', 84, 'P', '2026-10-30', 'NOW_SHOWING'
  UNION ALL SELECT 'Người Cha Bên Kia Sông', 'Bộ phim tâm lý sâu lắng về người cha bên kia sông.', 'Đỗ Huy', 138, 'T16', '2027-02-05', 'COMING_SOON'
  UNION ALL SELECT 'Người Cha Không Nói', 'Bộ phim tâm lý sâu lắng về người cha không nói.', 'Võ Anh', 139, 'T13', '2026-11-06', 'NOW_SHOWING'
  UNION ALL SELECT 'Nụ Cười Dịu Dàng 2', 'Câu chuyện tình cảm nhẹ nhàng về nụ cười dịu dàng 2.', 'Phan Minh', 101, 'K', '2026-04-11', 'STOPPED'
  UNION ALL SELECT 'Kho Báu Ngàn Năm', 'Chuyến phiêu lưu đầy thử thách của kho báu ngàn năm.', 'Lê Long', 131, 'P', '2026-03-03', 'STOPPED'
  UNION ALL SELECT 'Hành Tinh Không Trọng Lực', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân hành tinh không trọng lực.', 'Ngô Anh', 146, 'T16', '2026-04-28', 'STOPPED'
  UNION ALL SELECT 'Con Búp Bê Dưới Giếng', 'Những bí ẩn rùng rợn bao trùm con búp bê dưới giếng.', 'Hoàng Minh', 98, 'T16', '2026-05-11', 'STOPPED'
  UNION ALL SELECT 'Ký Ức Trở Về', 'Bộ phim tâm lý sâu lắng về ký ức trở về.', 'Hoàng Ngọc', 133, 'T13', '2027-02-21', 'COMING_SOON'
  UNION ALL SELECT 'Phi Vụ Cuối Cùng 2', 'Màn hành động nghẹt thở xoay quanh phi vụ cuối cùng 2.', 'Võ Phong', 119, 'T13', '2026-12-27', 'COMING_SOON'
  UNION ALL SELECT 'Hai Thằng Ngố Tàu', 'Tiếng cười rộn ràng cùng hai thằng ngố tàu.', 'Dương Anh', 114, 'P', '2026-04-25', 'STOPPED'
  UNION ALL SELECT 'Người Cha Của Tôi 2', 'Bộ phim tâm lý sâu lắng về người cha của tôi 2.', 'Dương Trang', 114, 'T13', '2026-08-25', 'NOW_SHOWING'
  UNION ALL SELECT 'Con Búp Bê Lúc Nửa Đêm', 'Những bí ẩn rùng rợn bao trùm con búp bê lúc nửa đêm.', 'Võ Quang', 105, 'T16', '2026-07-06', 'STOPPED'
  UNION ALL SELECT 'Vết Nứt Vô Hình', 'Bộ phim tâm lý sâu lắng về vết nứt vô hình.', 'Đặng Huy', 137, 'T16', '2026-03-10', 'STOPPED'
  UNION ALL SELECT 'Chú Rồng Phiêu Lưu Ký', 'Câu chuyện hoạt hình ấm áp kể về chú rồng phiêu lưu ký.', 'Dương Anh', 80, 'P', '2026-06-26', 'STOPPED'
  UNION ALL SELECT 'Bóng Ma Câm Lặng', 'Những bí ẩn rùng rợn bao trùm bóng ma câm lặng.', 'Huỳnh Anh', 98, 'T16', '2027-01-26', 'COMING_SOON'
  UNION ALL SELECT 'Ngôi Làng Không Lối Thoát', 'Những bí ẩn rùng rợn bao trùm ngôi làng không lối thoát.', 'Dương Anh', 92, 'T16', '2027-03-22', 'COMING_SOON'
  UNION ALL SELECT 'Trạm Không Gian Thứ Chín', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân trạm không gian thứ chín.', 'Ngô Thảo', 127, 'T16', '2027-02-16', 'COMING_SOON'
  UNION ALL SELECT 'Rô-bốt Tí Hon Phiêu Lưu Ký', 'Câu chuyện hoạt hình ấm áp kể về rô-bốt tí hon phiêu lưu ký.', 'Huỳnh Hải', 87, 'K', '2026-03-05', 'STOPPED'
  UNION ALL SELECT 'Trạm Không Gian Không Trọng Lực', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân trạm không gian không trọng lực.', 'Võ Linh', 170, 'T16', '2026-07-07', 'STOPPED'
  UNION ALL SELECT 'Thỏ Ngọc Phiêu Lưu Ký 2', 'Câu chuyện hoạt hình ấm áp kể về thỏ ngọc phiêu lưu ký 2.', 'Bùi Linh', 85, 'P', '2026-03-16', 'STOPPED'
  UNION ALL SELECT 'Bệnh Viện Không Lối Thoát', 'Những bí ẩn rùng rợn bao trùm bệnh viện không lối thoát.', 'Lê Long', 93, 'T16', '2027-02-18', 'COMING_SOON'
  UNION ALL SELECT 'Chú Rồng Đi Tìm Mặt Trăng', 'Câu chuyện hoạt hình ấm áp kể về chú rồng đi tìm mặt trăng.', 'Đỗ Khoa', 105, 'K', '2026-04-21', 'STOPPED'
  UNION ALL SELECT 'Người Lạ Trở Về 2', 'Bộ phim tâm lý sâu lắng về người lạ trở về 2.', 'Lê Long', 124, 'T16', '2026-07-04', 'STOPPED'
  UNION ALL SELECT 'Hai Thằng Đi Lạc 3', 'Tiếng cười rộn ràng cùng hai thằng đi lạc 3.', 'Võ Phong', 100, 'T13', '2026-08-09', 'NOW_SHOWING'
  UNION ALL SELECT 'Vết Nứt Trở Về 3', 'Bộ phim tâm lý sâu lắng về vết nứt trở về 3.', 'Võ Mai', 114, 'T16', '2026-02-15', 'STOPPED'
  UNION ALL SELECT 'Lằn Ranh Rực Lửa 3', 'Màn hành động nghẹt thở xoay quanh lằn ranh rực lửa 3.', 'Dương Bảo', 131, 'T16', '2026-07-06', 'STOPPED'
  UNION ALL SELECT 'Đại Gia Hụt Hơi', 'Tiếng cười rộn ràng cùng đại gia hụt hơi.', 'Trần Quang', 120, 'K', '2026-08-27', 'NOW_SHOWING'
  UNION ALL SELECT 'Chú Mèo Dưới Đáy Đại Dương', 'Câu chuyện hoạt hình ấm áp kể về chú mèo dưới đáy đại dương.', 'Lê Long', 92, 'K', '2026-11-04', 'NOW_SHOWING'
  UNION ALL SELECT 'Bố Già Hụt Hơi', 'Tiếng cười rộn ràng cùng bố già hụt hơi.', 'Trần Quang', 105, 'P', '2026-01-14', 'STOPPED'
  UNION ALL SELECT 'Bí Ẩn Phương Nam', 'Chuyến phiêu lưu đầy thử thách của bí ẩn phương nam.', 'Ngô Linh', 146, 'K', '2026-07-19', 'NOW_SHOWING'
  UNION ALL SELECT 'Biệt Kích Ngàn Cân', 'Màn hành động nghẹt thở xoay quanh biệt kích ngàn cân.', 'Võ Anh', 150, 'T18', '2027-02-17', 'COMING_SOON'
  UNION ALL SELECT 'Vết Nứt Đã Mất', 'Bộ phim tâm lý sâu lắng về vết nứt đã mất.', 'Hoàng Bảo', 100, 'T13', '2027-01-07', 'COMING_SOON'
  UNION ALL SELECT 'Vết Nứt Vô Hình 2', 'Bộ phim tâm lý sâu lắng về vết nứt vô hình 2.', 'Phan Minh', 101, 'T13', '2026-03-27', 'STOPPED'
  UNION ALL SELECT 'Bản Đồ Sơn Đoòng', 'Chuyến phiêu lưu đầy thử thách của bản đồ sơn đoòng.', 'Hoàng Quang', 131, 'T13', '2026-09-24', 'NOW_SHOWING'
  UNION ALL SELECT 'Ngôi Nhà Rằm Tháng Bảy', 'Những bí ẩn rùng rợn bao trùm ngôi nhà rằm tháng bảy.', 'Lê Anh', 117, 'T18', '2027-02-20', 'COMING_SOON'
  UNION ALL SELECT 'Hẹn Em Gửi Em', 'Câu chuyện tình cảm nhẹ nhàng về hẹn em gửi em.', 'Huỳnh Anh', 105, 'K', '2026-05-20', 'STOPPED'
  UNION ALL SELECT 'Hẹn Em Bên Bờ Biển', 'Câu chuyện tình cảm nhẹ nhàng về hẹn em bên bờ biển.', 'Lê Long', 100, 'K', '2026-08-14', 'NOW_SHOWING'
  UNION ALL SELECT 'Huyền Thoại Sơn Đoòng', 'Chuyến phiêu lưu đầy thử thách của huyền thoại sơn đoòng.', 'Trần Quang', 137, 'T13', '2027-03-18', 'COMING_SOON'
  UNION ALL SELECT 'Biệt Kích Không Khoan Nhượng', 'Màn hành động nghẹt thở xoay quanh biệt kích không khoan nhượng.', 'Phan Tuấn', 136, 'T18', '2026-03-07', 'STOPPED'
  UNION ALL SELECT 'Lời Nguyền Trong Gương', 'Những bí ẩn rùng rợn bao trùm lời nguyền trong gương.', 'Đỗ Huy', 93, 'T16', '2026-04-23', 'STOPPED'
  UNION ALL SELECT 'Chàng Rể Tuổi Teen', 'Tiếng cười rộn ràng cùng chàng rể tuổi teen.', 'Hoàng Ngọc', 101, 'P', '2026-01-15', 'STOPPED'
  UNION ALL SELECT 'Đứa Con Bị Lãng Quên', 'Bộ phim tâm lý sâu lắng về đứa con bị lãng quên.', 'Phan Mai', 106, 'T16', '2026-06-14', 'STOPPED'
  UNION ALL SELECT 'Hành Trình Rừng Già', 'Chuyến phiêu lưu đầy thử thách của hành trình rừng già.', 'Dương Quang', 104, 'K', '2026-05-13', 'STOPPED'
  UNION ALL SELECT 'Vũ Trụ Thời Gian', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân vũ trụ thời gian.', 'Lý Mai', 162, 'T13', '2027-02-28', 'COMING_SOON'
  UNION ALL SELECT 'Cuộc Chiến Thép', 'Màn hành động nghẹt thở xoay quanh cuộc chiến thép.', 'Lê Long', 144, 'T13', '2026-06-15', 'STOPPED'
  UNION ALL SELECT 'Chú Cá Về Nhà 2', 'Câu chuyện hoạt hình ấm áp kể về chú cá về nhà 2.', 'Phan Tuấn', 103, 'P', '2026-10-11', 'NOW_SHOWING'
  UNION ALL SELECT 'Vũ Trụ Không Trọng Lực 2', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân vũ trụ không trọng lực 2.', 'Hoàng Bảo', 151, 'T16', '2026-02-06', 'STOPPED'
  UNION ALL SELECT 'Ông Ngoại Đi Lạc', 'Tiếng cười rộn ràng cùng ông ngoại đi lạc.', 'Lý Thảo', 121, 'K', '2026-07-07', 'STOPPED'
  UNION ALL SELECT 'Nụ Cười Không Quên', 'Câu chuyện tình cảm nhẹ nhàng về nụ cười không quên.', 'Lê Long', 97, 'K', '2026-01-26', 'STOPPED'
  UNION ALL SELECT 'Kẻ Báo Thù Ngàn Cân', 'Màn hành động nghẹt thở xoay quanh kẻ báo thù ngàn cân.', 'Đỗ Khoa', 129, 'T13', '2026-05-08', 'STOPPED'
  UNION ALL SELECT 'Một Ngày Rực Rỡ', 'Câu chuyện tình cảm nhẹ nhàng về một ngày rực rỡ.', 'Ngô Linh', 128, 'T16', '2026-07-15', 'NOW_SHOWING'
  UNION ALL SELECT 'Hai Thằng Đi Lạc', 'Tiếng cười rộn ràng cùng hai thằng đi lạc.', 'Lý Mai', 107, 'T13', '2026-05-16', 'STOPPED'
  UNION ALL SELECT 'Truy Sát Rực Lửa', 'Màn hành động nghẹt thở xoay quanh truy sát rực lửa.', 'Đặng Thanh', 161, 'T13', '2027-03-12', 'COMING_SOON'
  UNION ALL SELECT 'Kỷ Nguyên Mất Tích', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân kỷ nguyên mất tích.', 'Đặng Khoa', 128, 'T16', '2027-01-31', 'COMING_SOON'
  UNION ALL SELECT 'Lằn Ranh Tốc Độ 3', 'Màn hành động nghẹt thở xoay quanh lằn ranh tốc độ 3.', 'Ngô Linh', 147, 'T18', '2026-09-11', 'NOW_SHOWING'
  UNION ALL SELECT 'Gấu Con Và Chiếc Ô Thần', 'Câu chuyện hoạt hình ấm áp kể về gấu con và chiếc ô thần.', 'Lê Anh', 87, 'K', '2026-08-27', 'NOW_SHOWING'
  UNION ALL SELECT 'Vết Nứt Cuối Đời', 'Bộ phim tâm lý sâu lắng về vết nứt cuối đời.', 'Trần Quang', 100, 'T16', '2027-02-05', 'COMING_SOON'
  UNION ALL SELECT 'Siêu Quậy Miền Tây', 'Tiếng cười rộn ràng cùng siêu quậy miền tây.', 'Dương Anh', 117, 'T13', '2026-02-04', 'STOPPED'
  UNION ALL SELECT 'Người Máy Băng Giá 3', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân người máy băng giá 3.', 'Đặng Long', 140, 'T13', '2026-04-07', 'STOPPED'
  UNION ALL SELECT 'Cuộc Chiến Rực Lửa', 'Màn hành động nghẹt thở xoay quanh cuộc chiến rực lửa.', 'Phan Minh', 119, 'T18', '2026-09-30', 'NOW_SHOWING'
  UNION ALL SELECT 'Tấm Cám Ngố Tàu', 'Tiếng cười rộn ràng cùng tấm cám ngố tàu.', 'Hoàng Quang', 122, 'K', '2026-03-29', 'STOPPED'
  UNION ALL SELECT 'Kỷ Nguyên Cuối Cùng', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân kỷ nguyên cuối cùng.', 'Võ Phong', 144, 'T16', '2026-01-12', 'STOPPED'
  UNION ALL SELECT 'Rô-bốt Tí Hon Về Nhà', 'Câu chuyện hoạt hình ấm áp kể về rô-bốt tí hon về nhà.', 'Đỗ Huy', 101, 'P', '2026-09-10', 'NOW_SHOWING'
  UNION ALL SELECT 'Du Hành Đỏ', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân du hành đỏ.', 'Đặng Thanh', 138, 'T16', '2026-08-08', 'NOW_SHOWING'
  UNION ALL SELECT 'Ba Chàng Hụt Hơi', 'Tiếng cười rộn ràng cùng ba chàng hụt hơi.', 'Trần Quang', 124, 'T13', '2027-01-07', 'COMING_SOON'
  UNION ALL SELECT 'Lựa Chọn Không Nói', 'Bộ phim tâm lý sâu lắng về lựa chọn không nói.', 'Huỳnh Quang', 119, 'T16', '2026-07-20', 'NOW_SHOWING'
  UNION ALL SELECT 'Rô-bốt Tí Hon Và Ngôi Sao Lạc', 'Câu chuyện hoạt hình ấm áp kể về rô-bốt tí hon và ngôi sao lạc.', 'Hoàng Thảo', 84, 'P', '2026-04-13', 'STOPPED'
  UNION ALL SELECT 'Chú Voi Phiêu Lưu Ký', 'Câu chuyện hoạt hình ấm áp kể về chú voi phiêu lưu ký.', 'Huỳnh Anh', 104, 'P', '2027-03-03', 'COMING_SOON'
  UNION ALL SELECT 'Khoảng Lặng Vô Hình', 'Bộ phim tâm lý sâu lắng về khoảng lặng vô hình.', 'Phan Long', 132, 'T16', '2026-01-22', 'STOPPED'
  UNION ALL SELECT 'Nhà Có Bá Đạo', 'Tiếng cười rộn ràng cùng nhà có bá đạo.', 'Nguyễn Mai', 101, 'T13', '2026-01-16', 'STOPPED'
  UNION ALL SELECT 'Tháng Năm Rực Rỡ 2', 'Câu chuyện tình cảm nhẹ nhàng về tháng năm rực rỡ 2.', 'Đỗ Huy', 102, 'K', '2026-09-04', 'NOW_SHOWING'
  UNION ALL SELECT 'Đại Gia Nổi Loạn', 'Tiếng cười rộn ràng cùng đại gia nổi loạn.', 'Phan Minh', 122, 'K', '2026-03-02', 'STOPPED'
  UNION ALL SELECT 'Cơn Mưa Bên Bờ Biển', 'Câu chuyện tình cảm nhẹ nhàng về cơn mưa bên bờ biển.', 'Dương Quang', 114, 'T16', '2027-02-15', 'COMING_SOON'
  UNION ALL SELECT 'Thương Rực Rỡ 3', 'Câu chuyện tình cảm nhẹ nhàng về thương rực rỡ 3.', 'Phan Mai', 102, 'T13', '2026-07-09', 'STOPPED'
  UNION ALL SELECT 'Kẻ Báo Thù Không Khoan Nhượng', 'Màn hành động nghẹt thở xoay quanh kẻ báo thù không khoan nhượng.', 'Phạm Duy', 120, 'T16', '2026-10-20', 'NOW_SHOWING'
  UNION ALL SELECT 'Hẹn Em Cuối Phố', 'Câu chuyện tình cảm nhẹ nhàng về hẹn em cuối phố.', 'Đỗ Khoa', 127, 'T13', '2026-04-11', 'STOPPED'
  UNION ALL SELECT 'Gấu Con Dưới Đáy Đại Dương', 'Câu chuyện hoạt hình ấm áp kể về gấu con dưới đáy đại dương.', 'Dương Quang', 105, 'P', '2027-02-13', 'COMING_SOON'
  UNION ALL SELECT 'Bí Ẩn Sơn Đoòng', 'Chuyến phiêu lưu đầy thử thách của bí ẩn sơn đoòng.', 'Hoàng Minh', 123, 'T13', '2026-08-30', 'NOW_SHOWING'
  UNION ALL SELECT 'Vượt Núi Hoang Đảo 3', 'Chuyến phiêu lưu đầy thử thách của vượt núi hoang đảo 3.', 'Lý Thảo', 147, 'T13', '2026-04-03', 'STOPPED'
  UNION ALL SELECT 'Đặc Vụ Mật Danh X', 'Màn hành động nghẹt thở xoay quanh đặc vụ mật danh x.', 'Trần Quang', 163, 'T16', '2026-01-25', 'STOPPED'
  UNION ALL SELECT 'Du Hành Năm 3000', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân du hành năm 3000.', 'Bùi Minh', 169, 'T13', '2026-11-19', 'NOW_SHOWING'
  UNION ALL SELECT 'Mẹ Ơi Của Tôi', 'Bộ phim tâm lý sâu lắng về mẹ ơi của tôi.', 'Phan Duy', 111, 'T13', '2026-06-17', 'STOPPED'
  UNION ALL SELECT 'Ngày Mai Dịu Dàng', 'Câu chuyện tình cảm nhẹ nhàng về ngày mai dịu dàng.', 'Đỗ Anh', 105, 'T13', '2026-04-29', 'STOPPED'
  UNION ALL SELECT 'Vượt Núi Biển Sâu', 'Chuyến phiêu lưu đầy thử thách của vượt núi biển sâu.', 'Huỳnh Phong', 132, 'K', '2026-01-18', 'STOPPED'
  UNION ALL SELECT 'Mùa Hè Của Anh', 'Câu chuyện tình cảm nhẹ nhàng về mùa hè của anh.', 'Đặng Huy', 122, 'T13', '2026-10-31', 'NOW_SHOWING'
  UNION ALL SELECT 'Lá Thư Cuối Phố', 'Câu chuyện tình cảm nhẹ nhàng về lá thư cuối phố.', 'Phan Minh', 112, 'T16', '2026-05-03', 'STOPPED'
  UNION ALL SELECT 'Trạm Không Gian Lượng Tử', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân trạm không gian lượng tử.', 'Võ Mai', 155, 'T13', '2026-10-17', 'NOW_SHOWING'
  UNION ALL SELECT 'Bệnh Viện Câm Lặng 2', 'Những bí ẩn rùng rợn bao trùm bệnh viện câm lặng 2.', 'Đặng Khoa', 103, 'T16', '2027-01-24', 'COMING_SOON'
  UNION ALL SELECT 'Tháng Năm Gửi Em', 'Câu chuyện tình cảm nhẹ nhàng về tháng năm gửi em.', 'Lý Trang', 104, 'T16', '2026-12-02', 'NOW_SHOWING'
  UNION ALL SELECT 'Lằn Ranh Mật Danh X', 'Màn hành động nghẹt thở xoay quanh lằn ranh mật danh x.', 'Lý Huy', 156, 'T13', '2026-07-28', 'NOW_SHOWING'
  UNION ALL SELECT 'Một Ngày Bên Bờ Biển 3', 'Câu chuyện tình cảm nhẹ nhàng về một ngày bên bờ biển 3.', 'Phan Mai', 115, 'K', '2026-05-03', 'STOPPED'
  UNION ALL SELECT 'Tiếng Vọng Vô Hình', 'Bộ phim tâm lý sâu lắng về tiếng vọng vô hình.', 'Trần Quang', 124, 'T13', '2026-10-19', 'NOW_SHOWING'
  UNION ALL SELECT 'Người Lạ Cuối Đời 3', 'Bộ phim tâm lý sâu lắng về người lạ cuối đời 3.', 'Hoàng Phong', 131, 'T16', '2027-02-24', 'COMING_SOON'
  UNION ALL SELECT 'Cơn Mưa Dịu Dàng', 'Câu chuyện tình cảm nhẹ nhàng về cơn mưa dịu dàng.', 'Dương Anh', 113, 'K', '2026-05-17', 'STOPPED'
  UNION ALL SELECT 'Rô-bốt Tí Hon Đi Tìm Mặt Trăng', 'Câu chuyện hoạt hình ấm áp kể về rô-bốt tí hon đi tìm mặt trăng.', 'Lý Mai', 83, 'P', '2026-05-22', 'STOPPED'
  UNION ALL SELECT 'Căn Phòng Rằm Tháng Bảy', 'Những bí ẩn rùng rợn bao trùm căn phòng rằm tháng bảy.', 'Phan Duy', 113, 'T18', '2026-06-23', 'STOPPED'
  UNION ALL SELECT 'Tháng Năm Rực Rỡ', 'Câu chuyện tình cảm nhẹ nhàng về tháng năm rực rỡ.', 'Phan Duy', 125, 'T13', '2026-10-28', 'NOW_SHOWING'
  UNION ALL SELECT 'Bạn Nhỏ Phiêu Lưu Ký', 'Câu chuyện hoạt hình ấm áp kể về bạn nhỏ phiêu lưu ký.', 'Nguyễn Mai', 81, 'P', '2026-09-13', 'NOW_SHOWING'
  UNION ALL SELECT 'Truy Tìm Biển Sâu', 'Chuyến phiêu lưu đầy thử thách của truy tìm biển sâu.', 'Ngô Thảo', 132, 'T13', '2026-11-01', 'NOW_SHOWING'
  UNION ALL SELECT 'Biệt Kích Thép', 'Màn hành động nghẹt thở xoay quanh biệt kích thép.', 'Đặng Huy', 134, 'T13', '2026-04-08', 'STOPPED'
  UNION ALL SELECT 'Chuyến Xe Câm Lặng', 'Những bí ẩn rùng rợn bao trùm chuyến xe câm lặng.', 'Đặng Thanh', 104, 'T18', '2026-08-13', 'NOW_SHOWING'
  UNION ALL SELECT 'Chú Cá Ở Xứ Sở Kẹo Ngọt', 'Câu chuyện hoạt hình ấm áp kể về chú cá ở xứ sở kẹo ngọt.', 'Võ Phong', 86, 'P', '2026-12-07', 'NOW_SHOWING'
  UNION ALL SELECT 'Đại Gia Ngố Tàu', 'Tiếng cười rộn ràng cùng đại gia ngố tàu.', 'Đỗ Khoa', 109, 'K', '2026-07-19', 'NOW_SHOWING'
  UNION ALL SELECT 'Chim Sẻ Và Chiếc Ô Thần', 'Câu chuyện hoạt hình ấm áp kể về chim sẻ và chiếc ô thần.', 'Lý Huy', 89, 'P', '2026-09-01', 'NOW_SHOWING'
  UNION ALL SELECT 'Cô Dâu Tuổi Teen', 'Tiếng cười rộn ràng cùng cô dâu tuổi teen.', 'Ngô Linh', 122, 'K', '2026-04-03', 'STOPPED'
  UNION ALL SELECT 'Ông Ngoại Hụt Hơi', 'Tiếng cười rộn ràng cùng ông ngoại hụt hơi.', 'Phan Long', 104, 'K', '2026-11-27', 'NOW_SHOWING'
  UNION ALL SELECT 'Khoảng Lặng Tuổi Thơ', 'Bộ phim tâm lý sâu lắng về khoảng lặng tuổi thơ.', 'Lý Trang', 122, 'T16', '2027-01-27', 'COMING_SOON'
  UNION ALL SELECT 'Vượt Núi Hoang Đảo', 'Chuyến phiêu lưu đầy thử thách của vượt núi hoang đảo.', 'Dương Anh', 103, 'P', '2027-01-21', 'COMING_SOON'
  UNION ALL SELECT 'Ngôi Nhà Lúc Nửa Đêm', 'Những bí ẩn rùng rợn bao trùm ngôi nhà lúc nửa đêm.', 'Huỳnh Anh', 103, 'T18', '2026-04-06', 'STOPPED'
  UNION ALL SELECT 'Bí Ẩn Rừng Già', 'Chuyến phiêu lưu đầy thử thách của bí ẩn rừng già.', 'Dương Quang', 127, 'K', '2026-02-07', 'STOPPED'
  UNION ALL SELECT 'Chú Voi Siêu Quậy', 'Câu chuyện hoạt hình ấm áp kể về chú voi siêu quậy.', 'Trần Trang', 102, 'P', '2026-01-16', 'STOPPED'
  UNION ALL SELECT 'Cô Dâu Ngố Tàu', 'Tiếng cười rộn ràng cùng cô dâu ngố tàu.', 'Đặng Thanh', 90, 'P', '2026-03-11', 'STOPPED'
  UNION ALL SELECT 'Ba Chàng Bất Đắc Dĩ', 'Tiếng cười rộn ràng cùng ba chàng bất đắc dĩ.', 'Đỗ Khoa', 112, 'K', '2026-10-09', 'NOW_SHOWING'
  UNION ALL SELECT 'Đứa Con Của Tôi 2', 'Bộ phim tâm lý sâu lắng về đứa con của tôi 2.', 'Dương Trang', 136, 'T16', '2026-06-29', 'STOPPED'
  UNION ALL SELECT 'Cuộc Chiến Tốc Độ', 'Màn hành động nghẹt thở xoay quanh cuộc chiến tốc độ.', 'Lý Thảo', 117, 'T18', '2026-10-01', 'NOW_SHOWING'
  UNION ALL SELECT 'Kẻ Báo Thù Mật Danh X 3', 'Màn hành động nghẹt thở xoay quanh kẻ báo thù mật danh x 3.', 'Đặng Long', 125, 'T16', '2026-07-29', 'NOW_SHOWING'
  UNION ALL SELECT 'Hành Tinh Thời Gian', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân hành tinh thời gian.', 'Hoàng Phong', 157, 'T13', '2026-11-03', 'NOW_SHOWING'
  UNION ALL SELECT 'Đảo Biển Sâu', 'Chuyến phiêu lưu đầy thử thách của đảo biển sâu.', 'Trần Thảo', 132, 'T13', '2026-02-28', 'STOPPED'
  UNION ALL SELECT 'Đêm Không Lối Thoát', 'Những bí ẩn rùng rợn bao trùm đêm không lối thoát.', 'Hoàng Phong', 110, 'T18', '2026-03-07', 'STOPPED'
  UNION ALL SELECT 'Chú Voi Và Ngôi Sao Lạc', 'Câu chuyện hoạt hình ấm áp kể về chú voi và ngôi sao lạc.', 'Lê Long', 86, 'K', '2026-01-23', 'STOPPED'
  UNION ALL SELECT 'Thám Hiểm Vua Hùng', 'Chuyến phiêu lưu đầy thử thách của thám hiểm vua hùng.', 'Phan Tuấn', 106, 'T13', '2027-02-07', 'COMING_SOON'
  UNION ALL SELECT 'Đảo Hoang Đảo', 'Chuyến phiêu lưu đầy thử thách của đảo hoang đảo.', 'Dương Bảo', 115, 'K', '2026-05-14', 'STOPPED'
  UNION ALL SELECT 'Tiếng Gọi Trong Gương', 'Những bí ẩn rùng rợn bao trùm tiếng gọi trong gương.', 'Dương Anh', 91, 'T18', '2026-07-07', 'STOPPED'
  UNION ALL SELECT 'Đặc Vụ Ngàn Cân', 'Màn hành động nghẹt thở xoay quanh đặc vụ ngàn cân.', 'Lý Anh', 142, 'T18', '2026-11-18', 'NOW_SHOWING'
  UNION ALL SELECT 'Lựa Chọn Tuổi Thơ 2', 'Bộ phim tâm lý sâu lắng về lựa chọn tuổi thơ 2.', 'Dương Anh', 108, 'T13', '2026-01-07', 'STOPPED'
  UNION ALL SELECT 'Ngôi Nhà Dưới Giếng', 'Những bí ẩn rùng rợn bao trùm ngôi nhà dưới giếng.', 'Ngô Thảo', 101, 'T18', '2026-04-16', 'STOPPED'
  UNION ALL SELECT 'Người Lạ Tuổi Thơ 2', 'Bộ phim tâm lý sâu lắng về người lạ tuổi thơ 2.', 'Trần Quang', 131, 'T13', '2026-09-12', 'NOW_SHOWING'
  UNION ALL SELECT 'Kẻ Báo Thù Rực Lửa', 'Màn hành động nghẹt thở xoay quanh kẻ báo thù rực lửa.', 'Ngô Anh', 117, 'T18', '2026-05-08', 'STOPPED'
  UNION ALL SELECT 'Gấu Con Ở Xứ Sở Kẹo Ngọt', 'Câu chuyện hoạt hình ấm áp kể về gấu con ở xứ sở kẹo ngọt.', 'Dương Anh', 82, 'P', '2026-04-07', 'STOPPED'
  UNION ALL SELECT 'Chú Rồng Và Khu Rừng Kỳ Diệu', 'Câu chuyện hoạt hình ấm áp kể về chú rồng và khu rừng kỳ diệu.', 'Bùi Linh', 100, 'P', '2026-07-16', 'NOW_SHOWING'
  UNION ALL SELECT 'Vũ Trụ Băng Giá', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân vũ trụ băng giá.', 'Bùi Minh', 146, 'T13', '2026-10-08', 'NOW_SHOWING'
  UNION ALL SELECT 'Gấu Con Về Nhà', 'Câu chuyện hoạt hình ấm áp kể về gấu con về nhà.', 'Hoàng Minh', 93, 'P', '2026-08-02', 'NOW_SHOWING'
  UNION ALL SELECT 'Tiếng Gọi Dưới Giếng 2', 'Những bí ẩn rùng rợn bao trùm tiếng gọi dưới giếng 2.', 'Vũ Bảo', 118, 'T16', '2026-03-04', 'STOPPED'
  UNION ALL SELECT 'Biệt Kích Cuối Cùng', 'Màn hành động nghẹt thở xoay quanh biệt kích cuối cùng.', 'Hoàng Minh', 140, 'T13', '2026-06-22', 'STOPPED'
  UNION ALL SELECT 'Chuyến Đi Vua Hùng', 'Chuyến phiêu lưu đầy thử thách của chuyến đi vua hùng.', 'Dương Anh', 103, 'P', '2026-03-13', 'STOPPED'
  UNION ALL SELECT 'Cô Dâu Xuyên Tết', 'Tiếng cười rộn ràng cùng cô dâu xuyên tết.', 'Lê Anh', 105, 'P', '2026-06-04', 'STOPPED'
  UNION ALL SELECT 'Căn Phòng Số 13', 'Những bí ẩn rùng rợn bao trùm căn phòng số 13.', 'Đặng Khoa', 115, 'T18', '2026-10-09', 'NOW_SHOWING'
  UNION ALL SELECT 'Gia Đình Đã Mất', 'Bộ phim tâm lý sâu lắng về gia đình đã mất.', 'Võ Mai', 120, 'T13', '2027-03-18', 'COMING_SOON'
  UNION ALL SELECT 'Phi Vụ Rực Lửa', 'Màn hành động nghẹt thở xoay quanh phi vụ rực lửa.', 'Đỗ Huy', 115, 'T13', '2026-03-02', 'STOPPED'
  UNION ALL SELECT 'Thám Hiểm Sa Mạc', 'Chuyến phiêu lưu đầy thử thách của thám hiểm sa mạc.', 'Dương Anh', 106, 'T13', '2026-10-10', 'NOW_SHOWING'
  UNION ALL SELECT 'Người Máy Đỏ', 'Cuộc phiêu lưu viễn tưởng đưa khán giả theo chân người máy đỏ.', 'Hoàng Quang', 158, 'T13', '2027-03-24', 'COMING_SOON'
  UNION ALL SELECT 'Thỏ Ngọc Siêu Quậy', 'Câu chuyện hoạt hình ấm áp kể về thỏ ngọc siêu quậy.', 'Võ Phong', 82, 'K', '2026-06-29', 'STOPPED'
) v WHERE NOT EXISTS (SELECT 1 FROM movie m WHERE m.title = v.title);

INSERT INTO movie_genre (movie_id, genre_id)
SELECT m.movie_id, x.genre_id FROM (
  SELECT 'Chuyến Đi Biển Sâu' AS title, 7 AS genre_id
  UNION ALL SELECT 'Lựa Chọn Thứ Hai', 4
  UNION ALL SELECT 'Lựa Chọn Thứ Hai', 8
  UNION ALL SELECT 'Thám Hiểm Phương Nam', 1
  UNION ALL SELECT 'Thám Hiểm Phương Nam', 2
  UNION ALL SELECT 'Thám Hiểm Phương Nam', 7
  UNION ALL SELECT 'Chàng Rể Xuyên Tết', 2
  UNION ALL SELECT 'Chàng Rể Xuyên Tết', 4
  UNION ALL SELECT 'Chàng Rể Xuyên Tết', 5
  UNION ALL SELECT 'Cơn Mưa Không Quên', 4
  UNION ALL SELECT 'Chú Voi Và Chiếc Ô Thần', 2
  UNION ALL SELECT 'Kỷ Nguyên Thứ Chín', 1
  UNION ALL SELECT 'Kỷ Nguyên Thứ Chín', 6
  UNION ALL SELECT 'Kỷ Nguyên Thứ Chín', 7
  UNION ALL SELECT 'Siêu Quậy Ngố Tàu', 2
  UNION ALL SELECT 'Siêu Quậy Ngố Tàu', 5
  UNION ALL SELECT 'Cơn Mưa Năm Ấy', 4
  UNION ALL SELECT 'Hành Tinh Thứ Chín', 6
  UNION ALL SELECT 'Hành Tinh Thứ Chín', 7
  UNION ALL SELECT 'Người Lạ Đã Mất', 8
  UNION ALL SELECT 'Bản Đồ Ngàn Năm', 7
  UNION ALL SELECT 'Thương Năm Ấy', 4
  UNION ALL SELECT 'Đặc Vụ Biên Giới', 1
  UNION ALL SELECT 'Đặc Vụ Biên Giới', 7
  UNION ALL SELECT 'Truy Tìm Rừng Già', 7
  UNION ALL SELECT 'Kỷ Nguyên Thời Gian', 1
  UNION ALL SELECT 'Kỷ Nguyên Thời Gian', 6
  UNION ALL SELECT 'Kỷ Nguyên Thời Gian', 7
  UNION ALL SELECT 'Mẹ Ơi Bên Kia Sông', 4
  UNION ALL SELECT 'Mẹ Ơi Bên Kia Sông', 8
  UNION ALL SELECT 'Rô-bốt Tí Hon Học Bay', 2
  UNION ALL SELECT 'Rô-bốt Tí Hon Học Bay', 7
  UNION ALL SELECT 'Hẹn Em Đầu Tiên', 4
  UNION ALL SELECT 'Hẹn Em Đầu Tiên', 5
  UNION ALL SELECT 'Căn Phòng Không Lối Thoát 3', 3
  UNION ALL SELECT 'Căn Phòng Câm Lặng', 3
  UNION ALL SELECT 'Tiếng Gọi Không Lối Thoát 3', 3
  UNION ALL SELECT 'Tiếng Gọi Không Lối Thoát 3', 8
  UNION ALL SELECT 'Mùa Hè Cuối Phố 3', 4
  UNION ALL SELECT 'Mùa Hè Cuối Phố 3', 5
  UNION ALL SELECT 'Mùa Hè Cuối Phố 3', 8
  UNION ALL SELECT 'Vết Nứt Tuổi Thơ', 4
  UNION ALL SELECT 'Vết Nứt Tuổi Thơ', 8
  UNION ALL SELECT 'Hành Trình Biển Sâu', 7
  UNION ALL SELECT 'Vũ Trụ Thứ Chín', 1
  UNION ALL SELECT 'Vũ Trụ Thứ Chín', 6
  UNION ALL SELECT 'Cô Bé Và Khu Rừng Kỳ Diệu 3', 2
  UNION ALL SELECT 'Cô Bé Và Khu Rừng Kỳ Diệu 3', 7
  UNION ALL SELECT 'Người Máy Không Trọng Lực', 1
  UNION ALL SELECT 'Người Máy Không Trọng Lực', 6
  UNION ALL SELECT 'Người Máy Không Trọng Lực', 7
  UNION ALL SELECT 'Truy Tìm Sơn Đoòng', 2
  UNION ALL SELECT 'Truy Tìm Sơn Đoòng', 7
  UNION ALL SELECT 'Bệnh Viện Cuối Hẻm', 3
  UNION ALL SELECT 'Hố Đen Cuối Cùng 2', 6
  UNION ALL SELECT 'Hố Đen Cuối Cùng 2', 7
  UNION ALL SELECT 'Vượt Núi Vua Hùng', 1
  UNION ALL SELECT 'Vượt Núi Vua Hùng', 7
  UNION ALL SELECT 'Đại Gia Xuyên Tết', 2
  UNION ALL SELECT 'Đại Gia Xuyên Tết', 4
  UNION ALL SELECT 'Đại Gia Xuyên Tết', 5
  UNION ALL SELECT 'Căn Phòng Không Lối Thoát', 3
  UNION ALL SELECT 'Căn Phòng Không Lối Thoát', 8
  UNION ALL SELECT 'Vệ Sĩ Không Khoan Nhượng', 1
  UNION ALL SELECT 'Vệ Sĩ Không Khoan Nhượng', 8
  UNION ALL SELECT 'Đêm Cuối Hẻm 3', 3
  UNION ALL SELECT 'Đêm Cuối Hẻm 3', 8
  UNION ALL SELECT 'Tiếng Gọi Không Lối Thoát', 3
  UNION ALL SELECT 'Vết Nứt Không Nói', 8
  UNION ALL SELECT 'Con Búp Bê Câm Lặng 2', 3
  UNION ALL SELECT 'Đại Gia Miền Tây', 4
  UNION ALL SELECT 'Đại Gia Miền Tây', 5
  UNION ALL SELECT 'Cô Bé Về Nhà', 2
  UNION ALL SELECT 'Chim Sẻ Siêu Quậy', 2
  UNION ALL SELECT 'Chim Sẻ Siêu Quậy', 5
  UNION ALL SELECT 'Chim Sẻ Siêu Quậy', 7
  UNION ALL SELECT 'Đứa Con Của Tôi', 8
  UNION ALL SELECT 'Tín Hiệu Không Trọng Lực', 1
  UNION ALL SELECT 'Tín Hiệu Không Trọng Lực', 6
  UNION ALL SELECT 'Tín Hiệu Không Trọng Lực', 7
  UNION ALL SELECT 'Bản Đồ Rừng Già', 2
  UNION ALL SELECT 'Bản Đồ Rừng Già', 7
  UNION ALL SELECT 'Thành Phố Đỏ', 1
  UNION ALL SELECT 'Thành Phố Đỏ', 6
  UNION ALL SELECT 'Ông Ngoại Có Võ', 2
  UNION ALL SELECT 'Ông Ngoại Có Võ', 4
  UNION ALL SELECT 'Ông Ngoại Có Võ', 5
  UNION ALL SELECT 'Rô-bốt Tí Hon Siêu Quậy', 2
  UNION ALL SELECT 'Rô-bốt Tí Hon Siêu Quậy', 5
  UNION ALL SELECT 'Ngôi Nhà Không Lối Thoát', 3
  UNION ALL SELECT 'Người Lạ Không Nói 2', 8
  UNION ALL SELECT 'Biệt Kích Mật Danh X', 1
  UNION ALL SELECT 'Biệt Kích Mật Danh X', 7
  UNION ALL SELECT 'Sát Thủ Cuối Cùng', 1
  UNION ALL SELECT 'Sát Thủ Cuối Cùng', 7
  UNION ALL SELECT 'Sát Thủ Cuối Cùng', 8
  UNION ALL SELECT 'Thám Hiểm Cổng Trời', 7
  UNION ALL SELECT 'Đêm Câm Lặng', 3
  UNION ALL SELECT 'Đêm Câm Lặng', 8
  UNION ALL SELECT 'Chàng Rể Nổi Loạn', 2
  UNION ALL SELECT 'Chàng Rể Nổi Loạn', 4
  UNION ALL SELECT 'Chàng Rể Nổi Loạn', 5
  UNION ALL SELECT 'Tiếng Vọng Không Nói', 4
  UNION ALL SELECT 'Tiếng Vọng Không Nói', 8
  UNION ALL SELECT 'Kho Báu Kim Tự Tháp', 2
  UNION ALL SELECT 'Kho Báu Kim Tự Tháp', 7
  UNION ALL SELECT 'Tín Hiệu Cuối Cùng', 1
  UNION ALL SELECT 'Tín Hiệu Cuối Cùng', 6
  UNION ALL SELECT 'Ba Chàng Miền Tây', 5
  UNION ALL SELECT 'Tiếng Vọng Cuối Đời', 8
  UNION ALL SELECT 'Ký Ức Bên Kia Sông', 4
  UNION ALL SELECT 'Ký Ức Bên Kia Sông', 8
  UNION ALL SELECT 'Bệnh Viện Câm Lặng', 3
  UNION ALL SELECT 'Kẻ Báo Thù Thép', 1
  UNION ALL SELECT 'Kẻ Báo Thù Thép', 6
  UNION ALL SELECT 'Ngôi Làng Lúc Nửa Đêm', 3
  UNION ALL SELECT 'Lựa Chọn Vô Hình', 4
  UNION ALL SELECT 'Lựa Chọn Vô Hình', 8
  UNION ALL SELECT 'Kỷ Nguyên Mất Tích 2', 6
  UNION ALL SELECT 'Hành Tinh Song Song', 6
  UNION ALL SELECT 'Thương Rực Rỡ', 4
  UNION ALL SELECT 'Thương Rực Rỡ', 5
  UNION ALL SELECT 'Huyền Thoại Ngàn Năm', 1
  UNION ALL SELECT 'Huyền Thoại Ngàn Năm', 2
  UNION ALL SELECT 'Huyền Thoại Ngàn Năm', 7
  UNION ALL SELECT 'Cô Bé Học Bay', 2
  UNION ALL SELECT 'Cô Bé Học Bay', 7
  UNION ALL SELECT 'Chuyến Đi Rừng Già 2', 2
  UNION ALL SELECT 'Chuyến Đi Rừng Già 2', 7
  UNION ALL SELECT 'Cuộc Chiến Biên Giới', 1
  UNION ALL SELECT 'Cuộc Chiến Biên Giới', 6
  UNION ALL SELECT 'Lá Thư Gửi Em', 4
  UNION ALL SELECT 'Siêu Quậy Bá Đạo', 5
  UNION ALL SELECT 'Chú Voi Và Khu Rừng Kỳ Diệu 3', 2
  UNION ALL SELECT 'Gia Đình Thứ Hai', 4
  UNION ALL SELECT 'Gia Đình Thứ Hai', 8
  UNION ALL SELECT 'Chú Rồng Siêu Quậy', 2
  UNION ALL SELECT 'Chú Cá Đi Tìm Mặt Trăng', 2
  UNION ALL SELECT 'Chú Cá Đi Tìm Mặt Trăng', 5
  UNION ALL SELECT 'Cơn Mưa Rực Rỡ', 4
  UNION ALL SELECT 'Cơn Mưa Rực Rỡ', 5
  UNION ALL SELECT 'Ngôi Làng Bỏ Hoang', 3
  UNION ALL SELECT 'Ngôi Làng Bỏ Hoang', 8
  UNION ALL SELECT 'Tiếng Vọng Trở Về', 4
  UNION ALL SELECT 'Tiếng Vọng Trở Về', 8
  UNION ALL SELECT 'Tấm Cám Có Võ 2', 5
  UNION ALL SELECT 'Chim Sẻ Đi Tìm Mặt Trăng', 2
  UNION ALL SELECT 'Hành Trình Vua Hùng', 2
  UNION ALL SELECT 'Hành Trình Vua Hùng', 7
  UNION ALL SELECT 'Ngôi Nhà Bỏ Hoang', 3
  UNION ALL SELECT 'Tín Hiệu Mất Tích', 6
  UNION ALL SELECT 'Tín Hiệu Mất Tích', 7
  UNION ALL SELECT 'Cô Dâu Bất Đắc Dĩ', 5
  UNION ALL SELECT 'Một Ngày Năm Ấy', 4
  UNION ALL SELECT 'Một Ngày Năm Ấy', 5
  UNION ALL SELECT 'Một Ngày Năm Ấy', 8
  UNION ALL SELECT 'Bí Ẩn Kim Tự Tháp 2', 1
  UNION ALL SELECT 'Bí Ẩn Kim Tự Tháp 2', 7
  UNION ALL SELECT 'Người Máy Thời Gian', 6
  UNION ALL SELECT 'Người Máy Thời Gian', 7
  UNION ALL SELECT 'Chú Rồng Dưới Đáy Đại Dương', 2
  UNION ALL SELECT 'Chú Rồng Dưới Đáy Đại Dương', 5
  UNION ALL SELECT 'Kỷ Nguyên Đỏ', 6
  UNION ALL SELECT 'Trạm Không Gian Lượng Tử 3', 6
  UNION ALL SELECT 'Cô Dâu Có Võ', 2
  UNION ALL SELECT 'Cô Dâu Có Võ', 5
  UNION ALL SELECT 'Lằn Ranh Cuối Cùng', 1
  UNION ALL SELECT 'Mẹ Ơi Tuổi Thơ 3', 4
  UNION ALL SELECT 'Mẹ Ơi Tuổi Thơ 3', 8
  UNION ALL SELECT 'Chuyến Xe Số 13', 3
  UNION ALL SELECT 'Mẹ Ơi Trở Về', 4
  UNION ALL SELECT 'Mẹ Ơi Trở Về', 8
  UNION ALL SELECT 'Đứa Con Không Nói', 8
  UNION ALL SELECT 'Chuyến Đi Ngàn Năm', 2
  UNION ALL SELECT 'Chuyến Đi Ngàn Năm', 7
  UNION ALL SELECT 'Chuyến Đi Cổng Trời', 1
  UNION ALL SELECT 'Chuyến Đi Cổng Trời', 2
  UNION ALL SELECT 'Chuyến Đi Cổng Trời', 7
  UNION ALL SELECT 'Bố Già Có Võ', 2
  UNION ALL SELECT 'Bố Già Có Võ', 5
  UNION ALL SELECT 'Huyền Thoại Phương Nam', 7
  UNION ALL SELECT 'Tấm Cám Hụt Hơi', 2
  UNION ALL SELECT 'Tấm Cám Hụt Hơi', 5
  UNION ALL SELECT 'Mùa Hè Bên Bờ Biển', 4
  UNION ALL SELECT 'Mùa Hè Bên Bờ Biển', 8
  UNION ALL SELECT 'Sát Thủ Không Khoan Nhượng', 1
  UNION ALL SELECT 'Sát Thủ Không Khoan Nhượng', 6
  UNION ALL SELECT 'Sát Thủ Không Khoan Nhượng', 7
  UNION ALL SELECT 'Hành Tinh Mất Tích 2', 6
  UNION ALL SELECT 'Hành Tinh Mất Tích 2', 7
  UNION ALL SELECT 'Thỏ Ngọc Và Chiếc Ô Thần', 2
  UNION ALL SELECT 'Ngôi Làng Rằm Tháng Bảy 2', 3
  UNION ALL SELECT 'Vũ Trụ Song Song 3', 6
  UNION ALL SELECT 'Vũ Trụ Song Song 3', 7
  UNION ALL SELECT 'Đảo Hoang Đảo 3', 7
  UNION ALL SELECT 'Người Lạ Không Nói', 4
  UNION ALL SELECT 'Người Lạ Không Nói', 8
  UNION ALL SELECT 'Chú Cá Đi Tìm Mặt Trăng 2', 2
  UNION ALL SELECT 'Chú Cá Đi Tìm Mặt Trăng 2', 5
  UNION ALL SELECT 'Bạn Nhỏ Học Bay', 2
  UNION ALL SELECT 'Bạn Nhỏ Học Bay', 5
  UNION ALL SELECT 'Bạn Nhỏ Học Bay', 7
  UNION ALL SELECT 'Đại Gia Có Võ', 2
  UNION ALL SELECT 'Đại Gia Có Võ', 4
  UNION ALL SELECT 'Đại Gia Có Võ', 5
  UNION ALL SELECT 'Đứa Con Trở Về', 4
  UNION ALL SELECT 'Đứa Con Trở Về', 8
  UNION ALL SELECT 'Con Búp Bê Câm Lặng', 3
  UNION ALL SELECT 'Con Búp Bê Câm Lặng', 8
  UNION ALL SELECT 'Nụ Cười Đầu Tiên', 4
  UNION ALL SELECT 'Bản Đồ Sa Mạc', 7
  UNION ALL SELECT 'Gia Đình Không Nói', 8
  UNION ALL SELECT 'Thành Phố Đỏ 3', 6
  UNION ALL SELECT 'Sát Thủ Rực Lửa', 1
  UNION ALL SELECT 'Sát Thủ Rực Lửa', 8
  UNION ALL SELECT 'Mùa Hè Ở Đà Lạt', 4
  UNION ALL SELECT 'Mùa Hè Ở Đà Lạt', 5
  UNION ALL SELECT 'Kẻ Báo Thù Cuối Cùng 3', 1
  UNION ALL SELECT 'Chú Voi Về Nhà 3', 2
  UNION ALL SELECT 'Vượt Núi Kim Tự Tháp', 1
  UNION ALL SELECT 'Vượt Núi Kim Tự Tháp', 2
  UNION ALL SELECT 'Vượt Núi Kim Tự Tháp', 7
  UNION ALL SELECT 'Ba Chàng Xuyên Tết', 5
  UNION ALL SELECT 'Huyền Thoại Sa Mạc', 7
  UNION ALL SELECT 'Chuyến Xe Bỏ Hoang', 3
  UNION ALL SELECT 'Chuyến Xe Bỏ Hoang', 8
  UNION ALL SELECT 'Bố Già Tuổi Teen', 5
  UNION ALL SELECT 'Lằn Ranh Ngàn Cân', 1
  UNION ALL SELECT 'Lằn Ranh Ngàn Cân', 7
  UNION ALL SELECT 'Ba Chàng Miền Tây 2', 2
  UNION ALL SELECT 'Ba Chàng Miền Tây 2', 5
  UNION ALL SELECT 'Lời Nguyền Bỏ Hoang', 3
  UNION ALL SELECT 'Cỗ Máy Băng Giá', 1
  UNION ALL SELECT 'Cỗ Máy Băng Giá', 6
  UNION ALL SELECT 'Cỗ Máy Băng Giá', 7
  UNION ALL SELECT 'Cỗ Máy Thời Gian', 1
  UNION ALL SELECT 'Cỗ Máy Thời Gian', 6
  UNION ALL SELECT 'Bạn Nhỏ Ở Xứ Sở Kẹo Ngọt 3', 2
  UNION ALL SELECT 'Bạn Nhỏ Ở Xứ Sở Kẹo Ngọt 3', 5
  UNION ALL SELECT 'Bạn Nhỏ Ở Xứ Sở Kẹo Ngọt 3', 7
  UNION ALL SELECT 'Sát Thủ Thép', 1
  UNION ALL SELECT 'Sát Thủ Thép', 8
  UNION ALL SELECT 'Lằn Ranh Không Khoan Nhượng 3', 1
  UNION ALL SELECT 'Lằn Ranh Không Khoan Nhượng 3', 6
  UNION ALL SELECT 'Hố Đen Lượng Tử', 1
  UNION ALL SELECT 'Hố Đen Lượng Tử', 6
  UNION ALL SELECT 'Hố Đen Lượng Tử', 7
  UNION ALL SELECT 'Cỗ Máy Mất Tích', 6
  UNION ALL SELECT 'Cỗ Máy Mất Tích', 7
  UNION ALL SELECT 'Truy Sát Mật Danh X', 1
  UNION ALL SELECT 'Trạm Không Gian Thời Gian 3', 6
  UNION ALL SELECT 'Trạm Không Gian Thời Gian 3', 7
  UNION ALL SELECT 'Chú Mèo Siêu Quậy', 2
  UNION ALL SELECT 'Chú Mèo Siêu Quậy', 5
  UNION ALL SELECT 'Chú Mèo Siêu Quậy', 7
  UNION ALL SELECT 'Tiếng Gọi Rằm Tháng Bảy', 3
  UNION ALL SELECT 'Tiếng Gọi Rằm Tháng Bảy', 8
  UNION ALL SELECT 'Lá Thư Dịu Dàng 2', 4
  UNION ALL SELECT 'Lá Thư Dịu Dàng 2', 8
  UNION ALL SELECT 'Chuyện Tình Cuối Phố', 4
  UNION ALL SELECT 'Chuyện Tình Cuối Phố', 5
  UNION ALL SELECT 'Chuyện Tình Cuối Phố', 8
  UNION ALL SELECT 'Chú Mèo Ở Xứ Sở Kẹo Ngọt', 2
  UNION ALL SELECT 'Chú Mèo Ở Xứ Sở Kẹo Ngọt', 5
  UNION ALL SELECT 'Chú Mèo Ở Xứ Sở Kẹo Ngọt', 7
  UNION ALL SELECT 'Vượt Núi Rừng Già 3', 7
  UNION ALL SELECT 'Vũ Trụ Cuối Cùng', 1
  UNION ALL SELECT 'Vũ Trụ Cuối Cùng', 6
  UNION ALL SELECT 'Chàng Rể Đi Lạc', 5
  UNION ALL SELECT 'Ông Ngoại Ngố Tàu 3', 2
  UNION ALL SELECT 'Ông Ngoại Ngố Tàu 3', 5
  UNION ALL SELECT 'Vệ Sĩ Bóng Đêm 2', 1
  UNION ALL SELECT 'Ngôi Nhà Số 13', 3
  UNION ALL SELECT 'Người Cha Cuối Đời', 8
  UNION ALL SELECT 'Lằn Ranh Mật Danh X 2', 1
  UNION ALL SELECT 'Lằn Ranh Mật Danh X 2', 6
  UNION ALL SELECT 'Lằn Ranh Mật Danh X 2', 7
  UNION ALL SELECT 'Cô Bé Ở Xứ Sở Kẹo Ngọt', 2
  UNION ALL SELECT 'Biệt Kích Biên Giới', 1
  UNION ALL SELECT 'Mùa Hè Năm Ấy', 4
  UNION ALL SELECT 'Mùa Hè Năm Ấy', 5
  UNION ALL SELECT 'Chú Cá Học Bay', 2
  UNION ALL SELECT 'Chú Cá Học Bay', 7
  UNION ALL SELECT 'Người Cha Bên Kia Sông', 8
  UNION ALL SELECT 'Người Cha Không Nói', 8
  UNION ALL SELECT 'Nụ Cười Dịu Dàng 2', 4
  UNION ALL SELECT 'Nụ Cười Dịu Dàng 2', 5
  UNION ALL SELECT 'Nụ Cười Dịu Dàng 2', 8
  UNION ALL SELECT 'Kho Báu Ngàn Năm', 1
  UNION ALL SELECT 'Kho Báu Ngàn Năm', 7
  UNION ALL SELECT 'Hành Tinh Không Trọng Lực', 1
  UNION ALL SELECT 'Hành Tinh Không Trọng Lực', 6
  UNION ALL SELECT 'Con Búp Bê Dưới Giếng', 3
  UNION ALL SELECT 'Ký Ức Trở Về', 4
  UNION ALL SELECT 'Ký Ức Trở Về', 8
  UNION ALL SELECT 'Phi Vụ Cuối Cùng 2', 1
  UNION ALL SELECT 'Phi Vụ Cuối Cùng 2', 7
  UNION ALL SELECT 'Hai Thằng Ngố Tàu', 2
  UNION ALL SELECT 'Hai Thằng Ngố Tàu', 4
  UNION ALL SELECT 'Hai Thằng Ngố Tàu', 5
  UNION ALL SELECT 'Người Cha Của Tôi 2', 8
  UNION ALL SELECT 'Con Búp Bê Lúc Nửa Đêm', 3
  UNION ALL SELECT 'Con Búp Bê Lúc Nửa Đêm', 8
  UNION ALL SELECT 'Vết Nứt Vô Hình', 8
  UNION ALL SELECT 'Chú Rồng Phiêu Lưu Ký', 2
  UNION ALL SELECT 'Chú Rồng Phiêu Lưu Ký', 5
  UNION ALL SELECT 'Chú Rồng Phiêu Lưu Ký', 7
  UNION ALL SELECT 'Bóng Ma Câm Lặng', 3
  UNION ALL SELECT 'Bóng Ma Câm Lặng', 8
  UNION ALL SELECT 'Ngôi Làng Không Lối Thoát', 3
  UNION ALL SELECT 'Ngôi Làng Không Lối Thoát', 8
  UNION ALL SELECT 'Trạm Không Gian Thứ Chín', 6
  UNION ALL SELECT 'Rô-bốt Tí Hon Phiêu Lưu Ký', 2
  UNION ALL SELECT 'Rô-bốt Tí Hon Phiêu Lưu Ký', 5
  UNION ALL SELECT 'Trạm Không Gian Không Trọng Lực', 6
  UNION ALL SELECT 'Thỏ Ngọc Phiêu Lưu Ký 2', 2
  UNION ALL SELECT 'Thỏ Ngọc Phiêu Lưu Ký 2', 5
  UNION ALL SELECT 'Bệnh Viện Không Lối Thoát', 3
  UNION ALL SELECT 'Chú Rồng Đi Tìm Mặt Trăng', 2
  UNION ALL SELECT 'Chú Rồng Đi Tìm Mặt Trăng', 5
  UNION ALL SELECT 'Chú Rồng Đi Tìm Mặt Trăng', 7
  UNION ALL SELECT 'Người Lạ Trở Về 2', 4
  UNION ALL SELECT 'Người Lạ Trở Về 2', 8
  UNION ALL SELECT 'Hai Thằng Đi Lạc 3', 4
  UNION ALL SELECT 'Hai Thằng Đi Lạc 3', 5
  UNION ALL SELECT 'Vết Nứt Trở Về 3', 8
  UNION ALL SELECT 'Lằn Ranh Rực Lửa 3', 1
  UNION ALL SELECT 'Lằn Ranh Rực Lửa 3', 6
  UNION ALL SELECT 'Lằn Ranh Rực Lửa 3', 7
  UNION ALL SELECT 'Đại Gia Hụt Hơi', 2
  UNION ALL SELECT 'Đại Gia Hụt Hơi', 5
  UNION ALL SELECT 'Chú Mèo Dưới Đáy Đại Dương', 2
  UNION ALL SELECT 'Chú Mèo Dưới Đáy Đại Dương', 5
  UNION ALL SELECT 'Chú Mèo Dưới Đáy Đại Dương', 7
  UNION ALL SELECT 'Bố Già Hụt Hơi', 2
  UNION ALL SELECT 'Bố Già Hụt Hơi', 5
  UNION ALL SELECT 'Bí Ẩn Phương Nam', 1
  UNION ALL SELECT 'Bí Ẩn Phương Nam', 2
  UNION ALL SELECT 'Bí Ẩn Phương Nam', 7
  UNION ALL SELECT 'Biệt Kích Ngàn Cân', 1
  UNION ALL SELECT 'Biệt Kích Ngàn Cân', 7
  UNION ALL SELECT 'Vết Nứt Đã Mất', 4
  UNION ALL SELECT 'Vết Nứt Đã Mất', 8
  UNION ALL SELECT 'Vết Nứt Vô Hình 2', 8
  UNION ALL SELECT 'Bản Đồ Sơn Đoòng', 2
  UNION ALL SELECT 'Bản Đồ Sơn Đoòng', 7
  UNION ALL SELECT 'Ngôi Nhà Rằm Tháng Bảy', 3
  UNION ALL SELECT 'Hẹn Em Gửi Em', 4
  UNION ALL SELECT 'Hẹn Em Gửi Em', 5
  UNION ALL SELECT 'Hẹn Em Gửi Em', 8
  UNION ALL SELECT 'Hẹn Em Bên Bờ Biển', 4
  UNION ALL SELECT 'Hẹn Em Bên Bờ Biển', 5
  UNION ALL SELECT 'Hẹn Em Bên Bờ Biển', 8
  UNION ALL SELECT 'Huyền Thoại Sơn Đoòng', 1
  UNION ALL SELECT 'Huyền Thoại Sơn Đoòng', 7
  UNION ALL SELECT 'Biệt Kích Không Khoan Nhượng', 1
  UNION ALL SELECT 'Biệt Kích Không Khoan Nhượng', 6
  UNION ALL SELECT 'Biệt Kích Không Khoan Nhượng', 8
  UNION ALL SELECT 'Lời Nguyền Trong Gương', 3
  UNION ALL SELECT 'Chàng Rể Tuổi Teen', 2
  UNION ALL SELECT 'Chàng Rể Tuổi Teen', 5
  UNION ALL SELECT 'Đứa Con Bị Lãng Quên', 4
  UNION ALL SELECT 'Đứa Con Bị Lãng Quên', 8
  UNION ALL SELECT 'Hành Trình Rừng Già', 1
  UNION ALL SELECT 'Hành Trình Rừng Già', 7
  UNION ALL SELECT 'Vũ Trụ Thời Gian', 1
  UNION ALL SELECT 'Vũ Trụ Thời Gian', 6
  UNION ALL SELECT 'Vũ Trụ Thời Gian', 7
  UNION ALL SELECT 'Cuộc Chiến Thép', 1
  UNION ALL SELECT 'Chú Cá Về Nhà 2', 2
  UNION ALL SELECT 'Chú Cá Về Nhà 2', 5
  UNION ALL SELECT 'Vũ Trụ Không Trọng Lực 2', 6
  UNION ALL SELECT 'Ông Ngoại Đi Lạc', 5
  UNION ALL SELECT 'Nụ Cười Không Quên', 4
  UNION ALL SELECT 'Nụ Cười Không Quên', 5
  UNION ALL SELECT 'Kẻ Báo Thù Ngàn Cân', 1
  UNION ALL SELECT 'Một Ngày Rực Rỡ', 4
  UNION ALL SELECT 'Một Ngày Rực Rỡ', 5
  UNION ALL SELECT 'Một Ngày Rực Rỡ', 8
  UNION ALL SELECT 'Hai Thằng Đi Lạc', 5
  UNION ALL SELECT 'Truy Sát Rực Lửa', 1
  UNION ALL SELECT 'Truy Sát Rực Lửa', 6
  UNION ALL SELECT 'Kỷ Nguyên Mất Tích', 1
  UNION ALL SELECT 'Kỷ Nguyên Mất Tích', 6
  UNION ALL SELECT 'Kỷ Nguyên Mất Tích', 7
  UNION ALL SELECT 'Lằn Ranh Tốc Độ 3', 1
  UNION ALL SELECT 'Lằn Ranh Tốc Độ 3', 7
  UNION ALL SELECT 'Gấu Con Và Chiếc Ô Thần', 2
  UNION ALL SELECT 'Vết Nứt Cuối Đời', 4
  UNION ALL SELECT 'Vết Nứt Cuối Đời', 8
  UNION ALL SELECT 'Siêu Quậy Miền Tây', 2
  UNION ALL SELECT 'Siêu Quậy Miền Tây', 5
  UNION ALL SELECT 'Người Máy Băng Giá 3', 6
  UNION ALL SELECT 'Người Máy Băng Giá 3', 7
  UNION ALL SELECT 'Cuộc Chiến Rực Lửa', 1
  UNION ALL SELECT 'Tấm Cám Ngố Tàu', 4
  UNION ALL SELECT 'Tấm Cám Ngố Tàu', 5
  UNION ALL SELECT 'Kỷ Nguyên Cuối Cùng', 6
  UNION ALL SELECT 'Kỷ Nguyên Cuối Cùng', 7
  UNION ALL SELECT 'Rô-bốt Tí Hon Về Nhà', 2
  UNION ALL SELECT 'Rô-bốt Tí Hon Về Nhà', 5
  UNION ALL SELECT 'Du Hành Đỏ', 6
  UNION ALL SELECT 'Ba Chàng Hụt Hơi', 2
  UNION ALL SELECT 'Ba Chàng Hụt Hơi', 4
  UNION ALL SELECT 'Ba Chàng Hụt Hơi', 5
  UNION ALL SELECT 'Lựa Chọn Không Nói', 8
  UNION ALL SELECT 'Rô-bốt Tí Hon Và Ngôi Sao Lạc', 2
  UNION ALL SELECT 'Rô-bốt Tí Hon Và Ngôi Sao Lạc', 5
  UNION ALL SELECT 'Rô-bốt Tí Hon Và Ngôi Sao Lạc', 7
  UNION ALL SELECT 'Chú Voi Phiêu Lưu Ký', 2
  UNION ALL SELECT 'Chú Voi Phiêu Lưu Ký', 7
  UNION ALL SELECT 'Khoảng Lặng Vô Hình', 4
  UNION ALL SELECT 'Khoảng Lặng Vô Hình', 8
  UNION ALL SELECT 'Nhà Có Bá Đạo', 5
  UNION ALL SELECT 'Tháng Năm Rực Rỡ 2', 4
  UNION ALL SELECT 'Tháng Năm Rực Rỡ 2', 5
  UNION ALL SELECT 'Đại Gia Nổi Loạn', 4
  UNION ALL SELECT 'Đại Gia Nổi Loạn', 5
  UNION ALL SELECT 'Cơn Mưa Bên Bờ Biển', 4
  UNION ALL SELECT 'Cơn Mưa Bên Bờ Biển', 5
  UNION ALL SELECT 'Thương Rực Rỡ 3', 4
  UNION ALL SELECT 'Thương Rực Rỡ 3', 5
  UNION ALL SELECT 'Kẻ Báo Thù Không Khoan Nhượng', 1
  UNION ALL SELECT 'Kẻ Báo Thù Không Khoan Nhượng', 6
  UNION ALL SELECT 'Kẻ Báo Thù Không Khoan Nhượng', 7
  UNION ALL SELECT 'Hẹn Em Cuối Phố', 4
  UNION ALL SELECT 'Hẹn Em Cuối Phố', 8
  UNION ALL SELECT 'Gấu Con Dưới Đáy Đại Dương', 2
  UNION ALL SELECT 'Gấu Con Dưới Đáy Đại Dương', 5
  UNION ALL SELECT 'Gấu Con Dưới Đáy Đại Dương', 7
  UNION ALL SELECT 'Bí Ẩn Sơn Đoòng', 7
  UNION ALL SELECT 'Vượt Núi Hoang Đảo 3', 1
  UNION ALL SELECT 'Vượt Núi Hoang Đảo 3', 2
  UNION ALL SELECT 'Vượt Núi Hoang Đảo 3', 7
  UNION ALL SELECT 'Đặc Vụ Mật Danh X', 1
  UNION ALL SELECT 'Đặc Vụ Mật Danh X', 7
  UNION ALL SELECT 'Du Hành Năm 3000', 1
  UNION ALL SELECT 'Du Hành Năm 3000', 6
  UNION ALL SELECT 'Mẹ Ơi Của Tôi', 4
  UNION ALL SELECT 'Mẹ Ơi Của Tôi', 8
  UNION ALL SELECT 'Ngày Mai Dịu Dàng', 4
  UNION ALL SELECT 'Vượt Núi Biển Sâu', 1
  UNION ALL SELECT 'Vượt Núi Biển Sâu', 7
  UNION ALL SELECT 'Mùa Hè Của Anh', 4
  UNION ALL SELECT 'Lá Thư Cuối Phố', 4
  UNION ALL SELECT 'Lá Thư Cuối Phố', 5
  UNION ALL SELECT 'Trạm Không Gian Lượng Tử', 6
  UNION ALL SELECT 'Trạm Không Gian Lượng Tử', 7
  UNION ALL SELECT 'Bệnh Viện Câm Lặng 2', 3
  UNION ALL SELECT 'Tháng Năm Gửi Em', 4
  UNION ALL SELECT 'Tháng Năm Gửi Em', 5
  UNION ALL SELECT 'Lằn Ranh Mật Danh X', 1
  UNION ALL SELECT 'Một Ngày Bên Bờ Biển 3', 4
  UNION ALL SELECT 'Một Ngày Bên Bờ Biển 3', 5
  UNION ALL SELECT 'Tiếng Vọng Vô Hình', 8
  UNION ALL SELECT 'Người Lạ Cuối Đời 3', 4
  UNION ALL SELECT 'Người Lạ Cuối Đời 3', 8
  UNION ALL SELECT 'Cơn Mưa Dịu Dàng', 4
  UNION ALL SELECT 'Cơn Mưa Dịu Dàng', 8
  UNION ALL SELECT 'Rô-bốt Tí Hon Đi Tìm Mặt Trăng', 2
  UNION ALL SELECT 'Rô-bốt Tí Hon Đi Tìm Mặt Trăng', 7
  UNION ALL SELECT 'Căn Phòng Rằm Tháng Bảy', 3
  UNION ALL SELECT 'Căn Phòng Rằm Tháng Bảy', 8
  UNION ALL SELECT 'Tháng Năm Rực Rỡ', 4
  UNION ALL SELECT 'Bạn Nhỏ Phiêu Lưu Ký', 2
  UNION ALL SELECT 'Truy Tìm Biển Sâu', 1
  UNION ALL SELECT 'Truy Tìm Biển Sâu', 2
  UNION ALL SELECT 'Truy Tìm Biển Sâu', 7
  UNION ALL SELECT 'Biệt Kích Thép', 1
  UNION ALL SELECT 'Biệt Kích Thép', 6
  UNION ALL SELECT 'Biệt Kích Thép', 8
  UNION ALL SELECT 'Chuyến Xe Câm Lặng', 3
  UNION ALL SELECT 'Chuyến Xe Câm Lặng', 8
  UNION ALL SELECT 'Chú Cá Ở Xứ Sở Kẹo Ngọt', 2
  UNION ALL SELECT 'Chú Cá Ở Xứ Sở Kẹo Ngọt', 7
  UNION ALL SELECT 'Đại Gia Ngố Tàu', 4
  UNION ALL SELECT 'Đại Gia Ngố Tàu', 5
  UNION ALL SELECT 'Chim Sẻ Và Chiếc Ô Thần', 2
  UNION ALL SELECT 'Chim Sẻ Và Chiếc Ô Thần', 7
  UNION ALL SELECT 'Cô Dâu Tuổi Teen', 5
  UNION ALL SELECT 'Ông Ngoại Hụt Hơi', 5
  UNION ALL SELECT 'Khoảng Lặng Tuổi Thơ', 4
  UNION ALL SELECT 'Khoảng Lặng Tuổi Thơ', 8
  UNION ALL SELECT 'Vượt Núi Hoang Đảo', 1
  UNION ALL SELECT 'Vượt Núi Hoang Đảo', 2
  UNION ALL SELECT 'Vượt Núi Hoang Đảo', 7
  UNION ALL SELECT 'Ngôi Nhà Lúc Nửa Đêm', 3
  UNION ALL SELECT 'Ngôi Nhà Lúc Nửa Đêm', 8
  UNION ALL SELECT 'Bí Ẩn Rừng Già', 1
  UNION ALL SELECT 'Bí Ẩn Rừng Già', 2
  UNION ALL SELECT 'Bí Ẩn Rừng Già', 7
  UNION ALL SELECT 'Chú Voi Siêu Quậy', 2
  UNION ALL SELECT 'Chú Voi Siêu Quậy', 5
  UNION ALL SELECT 'Cô Dâu Ngố Tàu', 2
  UNION ALL SELECT 'Cô Dâu Ngố Tàu', 5
  UNION ALL SELECT 'Ba Chàng Bất Đắc Dĩ', 2
  UNION ALL SELECT 'Ba Chàng Bất Đắc Dĩ', 5
  UNION ALL SELECT 'Đứa Con Của Tôi 2', 8
  UNION ALL SELECT 'Cuộc Chiến Tốc Độ', 1
  UNION ALL SELECT 'Cuộc Chiến Tốc Độ', 6
  UNION ALL SELECT 'Cuộc Chiến Tốc Độ', 7
  UNION ALL SELECT 'Kẻ Báo Thù Mật Danh X 3', 1
  UNION ALL SELECT 'Hành Tinh Thời Gian', 1
  UNION ALL SELECT 'Hành Tinh Thời Gian', 6
  UNION ALL SELECT 'Hành Tinh Thời Gian', 7
  UNION ALL SELECT 'Đảo Biển Sâu', 1
  UNION ALL SELECT 'Đảo Biển Sâu', 2
  UNION ALL SELECT 'Đảo Biển Sâu', 7
  UNION ALL SELECT 'Đêm Không Lối Thoát', 3
  UNION ALL SELECT 'Chú Voi Và Ngôi Sao Lạc', 2
  UNION ALL SELECT 'Chú Voi Và Ngôi Sao Lạc', 7
  UNION ALL SELECT 'Thám Hiểm Vua Hùng', 2
  UNION ALL SELECT 'Thám Hiểm Vua Hùng', 7
  UNION ALL SELECT 'Đảo Hoang Đảo', 7
  UNION ALL SELECT 'Tiếng Gọi Trong Gương', 3
  UNION ALL SELECT 'Đặc Vụ Ngàn Cân', 1
  UNION ALL SELECT 'Đặc Vụ Ngàn Cân', 6
  UNION ALL SELECT 'Đặc Vụ Ngàn Cân', 8
  UNION ALL SELECT 'Lựa Chọn Tuổi Thơ 2', 8
  UNION ALL SELECT 'Ngôi Nhà Dưới Giếng', 3
  UNION ALL SELECT 'Người Lạ Tuổi Thơ 2', 4
  UNION ALL SELECT 'Người Lạ Tuổi Thơ 2', 8
  UNION ALL SELECT 'Kẻ Báo Thù Rực Lửa', 1
  UNION ALL SELECT 'Kẻ Báo Thù Rực Lửa', 7
  UNION ALL SELECT 'Gấu Con Ở Xứ Sở Kẹo Ngọt', 2
  UNION ALL SELECT 'Gấu Con Ở Xứ Sở Kẹo Ngọt', 5
  UNION ALL SELECT 'Gấu Con Ở Xứ Sở Kẹo Ngọt', 7
  UNION ALL SELECT 'Chú Rồng Và Khu Rừng Kỳ Diệu', 2
  UNION ALL SELECT 'Chú Rồng Và Khu Rừng Kỳ Diệu', 5
  UNION ALL SELECT 'Chú Rồng Và Khu Rừng Kỳ Diệu', 7
  UNION ALL SELECT 'Vũ Trụ Băng Giá', 6
  UNION ALL SELECT 'Vũ Trụ Băng Giá', 7
  UNION ALL SELECT 'Gấu Con Về Nhà', 2
  UNION ALL SELECT 'Tiếng Gọi Dưới Giếng 2', 3
  UNION ALL SELECT 'Tiếng Gọi Dưới Giếng 2', 8
  UNION ALL SELECT 'Biệt Kích Cuối Cùng', 1
  UNION ALL SELECT 'Biệt Kích Cuối Cùng', 8
  UNION ALL SELECT 'Chuyến Đi Vua Hùng', 1
  UNION ALL SELECT 'Chuyến Đi Vua Hùng', 7
  UNION ALL SELECT 'Cô Dâu Xuyên Tết', 4
  UNION ALL SELECT 'Cô Dâu Xuyên Tết', 5
  UNION ALL SELECT 'Căn Phòng Số 13', 3
  UNION ALL SELECT 'Gia Đình Đã Mất', 4
  UNION ALL SELECT 'Gia Đình Đã Mất', 8
  UNION ALL SELECT 'Phi Vụ Rực Lửa', 1
  UNION ALL SELECT 'Thám Hiểm Sa Mạc', 2
  UNION ALL SELECT 'Thám Hiểm Sa Mạc', 7
  UNION ALL SELECT 'Người Máy Đỏ', 1
  UNION ALL SELECT 'Người Máy Đỏ', 6
  UNION ALL SELECT 'Người Máy Đỏ', 7
  UNION ALL SELECT 'Thỏ Ngọc Siêu Quậy', 2
  UNION ALL SELECT 'Thỏ Ngọc Siêu Quậy', 5
) x JOIN movie m ON m.title = x.title
WHERE NOT EXISTS (SELECT 1 FROM movie_genre mg WHERE mg.movie_id = m.movie_id AND mg.genre_id = x.genre_id);
