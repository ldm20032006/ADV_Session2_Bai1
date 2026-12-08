/**
 * Phần D. Dòng ba thẻ lọc của màn hình; thẻ đang chọn đặt trong ngoặc vuông.
 * @param {Array} tasks danh sách việc
 * @param {string} current thẻ đang chọn: 'all', 'active' hoặc 'done'
 * @returns {string} ví dụ '[Tất cả (6)] · Đang làm (5) · Đã xong (1)'
 */
function renderTabs(tasks, current) {
  const normalized = typeof current === 'string' ? current.trim().toLowerCase() : '';
  const selected = normalized === 'active' || normalized === 'done' ? normalized : 'all';

  const total = tasks.length;
  const doneCount = tasks.filter(t => t.done === true).length;
  const activeCount = total - doneCount;

  const tabs = [
    { key: 'all', text: `Tất cả (${total})` },
    { key: 'active', text: `Đang làm (${activeCount})` },
    { key: 'done', text: `Đã xong (${doneCount})` },
  ];

  return tabs
    .map(tab => (tab.key === selected ? `[${tab.text}]` : tab.text))
    .join(' · ');
}
module.exports = { renderTabs };
