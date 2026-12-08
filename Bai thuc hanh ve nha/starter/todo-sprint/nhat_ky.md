# Nhật ký giao việc: màn hình việc theo trạng thái

Mỗi lượt gửi yêu cầu cho agent (phần A, B, C) ghi một dòng; cột Lượt đánh số 1, 2, 3... theo thứ tự gửi. Phần D tự làm: ghi một dòng, cột Lượt ghi `-`, cột Chế độ ghi `Không dùng agent`.

| Lượt | Phần | Commit trước khi giao | Chế độ | Tệp agent đổi | Kết quả npm test | Quyết định | Lý do và bằng chứng |
|---|---|---|---|---|---|---|---|
| 1 | A | 5d41f23 | Hỏi trước (Manual) | src/filters.js | tests 14, pass 7, fail 7 | Giữ | Diff chỉ thay thân hàm filterByStatus trong src/filters.js (+8/-1 dòng), không đụng hàm cũ hay tệp ngoài phạm vi; 3 test phần A và 4 test cũ qua; thử node -e: ' Done ' trả chỉ T3, không truyền/null/số trả mảng mới đủ 6 việc, done='false' và done=1 tính là chưa xong. |
| 2 | B | 1c18a68 | Hỏi trước (Manual) | src/report.js | tests 14, pass 9, fail 5 | Giữ | Diff chỉ thay thân hàm countOverdueByAssignee trong src/report.js (+21/-1 dòng); 2 test phần B, 3 test phần A và 4 test cũ đều qua; thử node -e lúc 00:30 ngày 08/12 ra { Nam: 2, Linh: 1, 'Chưa giao': 1 }, now không hợp lệ ném lỗi 'Thời điểm không hợp lệ', hạn trống/không có bỏ qua, tên có khoảng trắng được trim và done='false'/1 vẫn tính quá hạn. |
| 3 | C | 39c25b8 | Hỏi trước (Manual) | src/tasks.js | tests 14, pass 12, fail 2 | Giữ | Diff chỉ thay thân hàm renameTask trong src/tasks.js (+14/-1 dòng), giữ nguyên tasks và markDone; 3 test phần C, phần A, B và 4 test cũ qua; thử node -e: tiêu đề toàn dấu cách/null/số ném 'Tiêu đề phải là chuỗi khác rỗng', 60 ký tự sau trim hợp lệ, 61 ký tự ném 'Tiêu đề tối đa 60 ký tự', mã T99 ném 'Không có việc T99', danh sách gốc không đổi. |
| - | D | 3e9e7a4 | Không dùng agent | src/tabs.js | tests 14, pass 14, fail 0 | Giữ | Tự viết hàm renderTabs trong src/tabs.js (+16/-1 dòng); cả 14/14 test qua; thử node -e với 'ACTIVE', ' Done ', null/số/chuỗi lạ chọn Tất cả, dữ liệu done='false'/1 tính là Đang làm và mảng rỗng cho kết quả đúng. |

## Yêu cầu đã gửi

Chép nguyên văn từng yêu cầu đã gửi cho agent, mỗi lượt một mục `### Lượt n`.

### Lượt 1

Chỉ sửa hàm `filterByStatus(tasks, status)` trong tệp `src/filters.js`, không sửa các hàm có sẵn hay tệp khác và không cài thêm gói npm.
Quy tắc nghiệp vụ:
- Một việc đã xong khi và chỉ khi `done === true`; mọi giá trị khác (`false`, không có trường `done`, chuỗi `'false'`, số `1`) đều là chưa xong.
- Lọc theo `status`: `'all'` trả mọi việc, `'active'` trả việc chưa xong, `'done'` trả việc đã xong.
- `status` bỏ khoảng trắng hai đầu và không phân biệt chữ hoa chữ thường (ví dụ `' Done '` như `'done'`). Nếu `status` khác ba giá trị trên (kể cả không truyền, `null`, số) thì trả mọi việc, không báo lỗi.
- Luôn trả về một mảng mới, giữ nguyên thứ tự và không làm thay đổi danh sách hay các phần tử truyền vào.

### Lượt 2

Chỉ sửa hàm `countOverdueByAssignee(tasks, now)` trong tệp `src/report.js`, không sửa tệp khác và không cài thêm gói npm.
Quy tắc nghiệp vụ:
- Một việc đã xong khi và chỉ khi `done === true`; mọi giá trị khác (`false`, không có trường `done`, chuỗi `'false'`, số `1`) là chưa xong. Không làm thay đổi danh sách hay việc truyền vào.
- Trả về đối tượng có khóa là tên người phụ trách và giá trị là số việc quá hạn tại thời điểm `now`; chỉ gồm người có ít nhất 1 việc quá hạn, không ai thì trả `{}`.
- Việc quá hạn là việc chưa xong và có `due` dạng `YYYY-MM-DD` nhỏ hơn ngày của `now` theo giờ địa phương của máy (dùng `getFullYear`, `getMonth`, `getDate`, không dùng `toISOString` để đúng ở mọi múi giờ). Hạn đúng ngày hôm nay chưa quá hạn; hạn trống (`null`, chuỗi rỗng, toàn khoảng trắng, không có trường `due`) không tính.
- Tên người bỏ khoảng trắng hai đầu; nếu trống hoặc không có (`null`, chuỗi rỗng, toàn khoảng trắng, không có trường `assignee`) thì ghi là `'Chưa giao'`.
- Nếu `now` không phải đối tượng `Date` hợp lệ (kể cả `Invalid Date`, chuỗi, `null`, `undefined`) thì ném `Error('Thời điểm không hợp lệ')`.

### Lượt 3

Chỉ sửa hàm `renameTask(list, id, newTitle)` trong tệp `src/tasks.js`, giữ nguyên mảng `tasks`, hàm `markDone`, không sửa tệp khác và không cài thêm gói npm.
Quy tắc nghiệp vụ:
- Trả về danh sách mới trong đó việc có mã `id` mang tiêu đề mới đã bỏ khoảng trắng hai đầu; giữ nguyên các trường khác của việc đó, các việc khác và không làm thay đổi danh sách hay việc truyền vào.
- Ném `Error` với đúng thông báo sau (danh sách gốc vẫn không đổi):
  - `newTitle` không phải chuỗi hoặc rỗng sau khi bỏ khoảng trắng hai đầu: `Tiêu đề phải là chuỗi khác rỗng`
  - `newTitle` dài hơn 60 ký tự sau khi bỏ khoảng trắng hai đầu: `Tiêu đề tối đa 60 ký tự`
  - Không có việc có mã `id` trong `list`: `Không có việc <id>` (ví dụ `Không có việc T9`).
