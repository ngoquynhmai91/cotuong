{
const X = window.XQ;
const $ = id => document.getElementById(id);
const sq = (r, c) => r * 9 + c;
const HAN = { K: '帥', A: '仕', B: '相', N: '傌', R: '俥', C: '炮', P: '兵', k: '將', a: '士', b: '象', n: '馬', r: '車', c: '砲', p: '卒' };
const RULE = {
  K: 'Đi 1 ô ngang hoặc dọc, chỉ ở trong cung (ô vuông có đường chéo). Hai Tướng không được đứng đối mặt trên cùng một cột mà không có quân nào chắn giữa.',
  A: 'Đi chéo 1 ô và chỉ ở trong cung. Nhiệm vụ chính là che chắn cho Tướng.',
  B: 'Đi chéo đúng 2 ô (như đường chéo hình chữ "điền"). Không được qua sông. Nếu ô ở giữa có quân thì bị chặn, gọi là "cản mắt Tượng".',
  R: 'Đi ngang hoặc dọc bao nhiêu ô cũng được, miễn không có quân cản. Là quân mạnh nhất bàn cờ.',
  C: 'Khi không ăn quân thì đi giống Xe. Khi ăn, Pháo phải nhảy qua đúng 1 quân ở giữa (gọi là "ngòi").',
  N: 'Đi hình chữ L: 1 ô thẳng rồi 1 ô chéo. Nếu ô sát bên theo hướng đi thẳng có quân thì bị chặn, gọi là "cản chân Mã".',
  P: 'Đi thẳng 1 ô về phía trước. Sau khi qua sông được đi thêm sang ngang. Tốt không bao giờ đi lùi.'
};
const LESSON = {
  K: { sel: [8, 4], pos: [['K', 8, 4], ['k', 0, 3], ['A', 9, 3]], note: 'Tướng chỉ đi trong 9 điểm của cung. Ô có Sĩ của mình thì không đi vào được.' },
  A: { sel: [8, 4], pos: [['A', 8, 4], ['K', 9, 3], ['k', 0, 5]], note: 'Sĩ đứng giữa cung đi được 4 góc. Đứng ở góc thì chỉ về được giữa cung.' },
  B: { sel: [7, 4], pos: [['B', 7, 4], ['P', 6, 5], ['K', 9, 3], ['k', 0, 5]], note: 'Tốt đỏ đứng ở ô giữa phía trên bên phải nên Tượng không đi được hướng đó: cản mắt Tượng.' },
  R: { sel: [5, 4], pos: [['R', 5, 4], ['n', 5, 7], ['P', 2, 4], ['K', 9, 3], ['k', 0, 5]], note: 'Xe ăn được Mã đen nhưng không đi xuyên qua Tốt của mình.' },
  C: { sel: [7, 4], pos: [['C', 7, 4], ['P', 5, 4], ['n', 2, 4], ['p', 7, 7], ['K', 9, 3], ['k', 0, 5]], note: 'Pháo nhảy qua Tốt đỏ (ngòi) để ăn Mã đen. Tốt đen ở cùng hàng không có ngòi nên Pháo không ăn được.' },
  N: { sel: [5, 4], pos: [['N', 5, 4], ['P', 4, 4], ['K', 9, 3], ['k', 0, 5]], note: 'Tốt đỏ đứng sát phía trên nên Mã bị cản chân, không nhảy lên được 2 ô phía trên.' },
  P: { sel: [3, 6], pos: [['P', 6, 2], ['P', 3, 6], ['K', 9, 3], ['k', 0, 5]], note: 'Tốt bên trái chưa qua sông, chỉ đi thẳng. Tốt bên phải đã qua sông, đi được cả sang ngang. Bấm thử cả hai.' }
};
const OPEN = [
  { n: 'Pháo đầu đối Bình phong mã', d: 'Khai cuộc phổ biến nhất. Đỏ tấn công vào giữa, Đen dùng hai Mã che chắn.',
    m: [[[7, 7], [7, 4], 'Đỏ đưa Pháo vào cột giữa, nhắm thẳng vào Tốt giữa và Tướng của Đen.'],
        [[0, 7], [2, 6], 'Đen nhảy Mã lên để bảo vệ Tốt giữa.'],
        [[9, 7], [7, 6], 'Đỏ ra Mã, vừa giữ Tốt vừa mở đường cho Xe.'],
        [[0, 1], [2, 2], 'Đen ra Mã còn lại. Hai Mã đứng như bức bình phong che trung lộ.'],
        [[9, 8], [9, 7], 'Đỏ ra Xe sang cột 2. Xe đã sẵn sàng hoạt động.'],
        [[0, 8], [0, 7], 'Đen cũng ra Xe. Hai bên phát triển cân bằng, bước vào trung cuộc.']] },
  { n: 'Thuận pháo', d: 'Cả hai bên cùng đặt Pháo giữa, đi cùng một hướng. Thế cờ đối công sôi nổi.',
    m: [[[7, 7], [7, 4], 'Đỏ đặt Pháo giữa.'],
        [[2, 7], [2, 4], 'Đen cũng đặt Pháo giữa, Pháo đi từ cùng phía với Pháo đỏ: gọi là Thuận pháo.'],
        [[9, 7], [7, 6], 'Đỏ ra Mã bảo vệ Tốt giữa.'],
        [[0, 7], [2, 6], 'Đen ra Mã bảo vệ Tốt giữa.'],
        [[9, 8], [9, 7], 'Đỏ ra Xe.'],
        [[0, 8], [0, 7], 'Đen ra Xe. Cả hai bên đều nhanh chóng đưa quân mạnh vào trận.']] },
  { n: 'Liệt pháo', d: 'Đen đặt Pháo giữa từ phía ngược lại. Thế cờ rất quyết liệt, dễ có đòn sớm.',
    m: [[[7, 7], [7, 4], 'Đỏ đặt Pháo giữa.'],
        [[2, 1], [2, 4], 'Đen đặt Pháo giữa từ phía đối diện: gọi là Liệt pháo (nghịch pháo).'],
        [[9, 7], [7, 6], 'Đỏ ra Mã giữ Tốt giữa.'],
        [[0, 1], [2, 2], 'Đen ra Mã giữ Tốt giữa.'],
        [[9, 8], [9, 7], 'Đỏ ra Xe.'],
        [[0, 0], [0, 1], 'Đen ra Xe sang cột 2. Cả hai đều chuẩn bị tấn công.']] },
  { n: 'Phi tượng', d: 'Đỏ lên Tượng giữa trước: chắc chắn, phòng thủ tốt rồi mới phản công.',
    m: [[[9, 6], [7, 4], 'Đỏ lên Tượng vào giữa. Thế cờ vững, khó bị tấn công trung lộ.'],
        [[0, 1], [2, 2], 'Đen ra Mã.'],
        [[9, 1], [7, 2], 'Đỏ ra Mã bên trái.'],
        [[0, 0], [0, 1], 'Đen ra Xe.'],
        [[9, 0], [9, 1], 'Đỏ ra Xe theo.']] },
  { n: 'Tiên nhân chỉ lộ', d: 'Đỏ mở đầu bằng nước đẩy Tốt, thăm dò ý đồ của Đen ("tiên nhân chỉ đường").',
    m: [[[6, 2], [5, 2], 'Đỏ đẩy Tốt cột 7, mở đường cho Mã và Tượng.'],
        [[3, 6], [4, 6], 'Đen đáp lại bằng nước đẩy Tốt tương tự: thế "Tốt đối Tốt".'],
        [[9, 1], [7, 2], 'Đỏ nhảy Mã lên ngay sau Tốt vừa đẩy.'],
        [[0, 1], [2, 2], 'Đen ra Mã.'],
        [[9, 7], [7, 6], 'Đỏ ra nốt Mã còn lại.'],
        [[0, 7], [2, 6], 'Đen cũng ra đủ hai Mã. Thế cờ cân bằng.']] }
];
// Cờ thế (tàn cuộc): n tên, g mục tiêu (win/draw), f thế cờ, Đỏ đi trước. Đã kiểm tra bằng Pikafish.
const STUDY = [
  { n: 'Xe thắng Sĩ Tượng toàn', g: 'win', f: '4ka3/4a4/8b/9/6b2/4R4/9/9/9/3K5' },
  { n: 'Xe thắng Sĩ Tượng toàn', g: 'win', f: '2bk1ab2/9/5a3/9/9/9/6R2/5K3/9/9' },
  { n: 'Xe Tốt thắng Xe', g: 'win', f: '5k3/9/3P3r1/9/2R6/9/9/9/9/3K5' },
  { n: 'Xe Tốt thắng Xe', g: 'win', f: '9/9/4k4/3P5/2r6/9/3R5/9/9/3K5' },
  { n: 'Xe Mã thắng Xe Sĩ', g: 'win', f: '1N1k5/4r4/5a3/4R4/9/9/9/9/4K4/9' },
  { n: 'Xe Mã thắng Xe Sĩ', g: 'win', f: '3a5/1r7/4k4/9/9/9/7R1/3K4N/9/9' },
  { n: 'Xe Pháo thắng Xe Sĩ', g: 'win', f: '3r1a3/9/3k5/9/9/9/3C5/9/R2K5/9' },
  { n: 'Xe Pháo thắng Xe Sĩ', g: 'win', f: '1R3a3/7r1/4k4/9/9/9/3C5/9/3K5/9' },
  { n: 'Mã Pháo thắng Sĩ Tượng toàn', g: 'win', f: '5a3/3k5/5a3/9/2b2Cb2/9/1N7/9/4K4/9' },
  { n: 'Mã Pháo thắng Sĩ Tượng toàn', g: 'win', f: '2b6/4a4/4ka3/1C7/2b6/9/4N4/9/4K4/9' },
  { n: 'Pháo Tốt Sĩ thắng Sĩ', g: 'win', f: '3k5/4a4/3C5/9/9/9/2P6/3K5/9/3A5' },
  { n: 'Pháo Tốt Sĩ thắng Sĩ', g: 'win', f: '1P7/4kC3/5a3/9/9/9/9/9/4A4/5K3' },
  { n: 'Mã Tốt thắng Sĩ Tượng', g: 'win', f: '5k3/4a4/b2N5/9/4P4/9/9/4K4/9/9' },
  { n: 'Mã Tốt thắng Sĩ Tượng', g: 'win', f: '6b2/5k3/3a4P/9/9/4N4/9/9/3K5/9' },
  { n: 'Song Tốt thắng Sĩ Tượng', g: 'win', f: '4k4/4a4/4bP2P/9/9/9/9/3K5/9/9' },
  { n: 'Song Tốt thắng Sĩ Tượng', g: 'win', f: '6b2/4k4/2Pa3P1/9/9/9/9/9/5K3/9' },
  { n: 'Sĩ Tượng toàn và Xe chống Xe Tốt', g: 'draw', f: '9/9/5k3/9/9/7r1/2p6/B4A3/5K3/R4AB2' },
  { n: 'Sĩ Tượng toàn và Xe chống Xe Tốt', g: 'draw', f: '6r2/4k4/2R6/p8/9/2B6/9/3K5/4A4/2BA5' },
  { n: 'Xe Sĩ Tượng chống Xe Pháo', g: 'draw', f: '9/4k4/9/8r/9/9/2c6/5A2B/3K5/R8' },
  { n: 'Xe Sĩ Tượng chống Xe Pháo', g: 'draw', f: '6R2/9/4k4/9/7r1/6B2/9/1c1K5/4A4/9' },
  { n: 'Xe chống Xe Tốt', g: 'draw', f: '5k3/9/9/7r1/9/9/5p3/9/9/3K1R3' },
  { n: 'Xe chống Xe Tốt', g: 'draw', f: '9/9/3k5/9/2p6/R8/9/5K3/9/7r1' },
  { n: 'Pháo Sĩ Tượng toàn chống Xe', g: 'draw', f: '9/4r4/3k5/9/9/9/9/3A4B/3K5/1CB2A3' },
  { n: 'Pháo Sĩ Tượng toàn chống Xe', g: 'draw', f: '9/4k4/9/9/9/6B2/9/5K3/8r/2BA1A1C1' },
  { n: 'Sĩ Tượng toàn chống Mã Tốt', g: 'draw', f: '9/9/5k3/6p2/9/9/9/3AB4/4A3n/3K2B2' },
  { n: 'Sĩ Tượng toàn chống Mã Tốt', g: 'draw', f: '5k3/9/9/9/9/2B3B2/9/1n3A2p/5K3/5A3' },
  { n: 'Mã Sĩ Tượng toàn chống Xe', g: 'draw', f: '9/4k4/9/9/9/6B2/9/N2A5/5K3/4rAB2' },
  { n: 'Mã Sĩ Tượng toàn chống Xe', g: 'draw', f: '9/5k3/9/9/9/r1B1N4/9/3A5/4A4/3K2B2' }
];
const PUZ = [
  { k: 1, sol: ['b4e4'], n: 'Mã hậu pháo', d: 'Mã đã đứng sẵn ngay trước Tướng đen. Hãy dùng Pháo để kết liễu.',
    pos: [['K', 9, 3], ['k', 0, 4], ['N', 2, 4], ['C', 5, 1], ['p', 6, 0], ['p', 6, 8], ['p', 3, 2], ['p', 3, 6]] },
  { k: 1, sol: ['a4a9'], n: 'Song xe', d: 'Một Xe đã khóa hàng thứ hai. Xe còn lại sẽ làm gì?',
    pos: [['K', 9, 3], ['k', 0, 4], ['R', 1, 8], ['R', 5, 0], ['p', 6, 2], ['p', 3, 4]] },
  { k: 1, sol: ['i5i9'], n: 'Lộ mặt tướng', d: 'Tướng đỏ đang khóa cột giữa. Hãy tận dụng điều đó.',
    pos: [['K', 9, 4], ['k', 0, 3], ['R', 4, 8], ['P', 2, 3], ['p', 6, 6]] },
  { k: 1, sol: ['b2e2'], n: 'Pháo trùng', d: 'Hai Sĩ đen tự chặn đường thoát của Tướng. Một Pháo đã ở cột giữa.',
    pos: [['K', 9, 3], ['k', 0, 4], ['a', 0, 3], ['a', 0, 5], ['C', 4, 4], ['C', 7, 1], ['p', 3, 0]] },
  { k: 1, f: '9/2N1ak3/4Pa3/9/9/2Pp2B1p/8P/4BA3/5C3/3AK4', sol: 'f2e1'.split(' '), d: 'Thế cờ thực chiến.' },
  { k: 1, f: 'C3ka3/4a4/2N1b4/3R4p/2b1p1P2/9/P1r1P4/9/4K4/3c1A3', sol: 'd6d9'.split(' '), d: 'Thế cờ thực chiến.' },
  { k: 1, f: '2C1ka3/4a4/2n1b4/p2R2N2/8p/6Pc1/Pr7/8B/3KC4/5A3', sol: 'd6d9'.split(' '), d: 'Thế cờ thực chiến.' },
  { k: 1, f: '3a1k3/4a4/b3R4/p7p/4C4/Pc3CP2/4P3P/9/9/2BAKcB2', sol: 'e7f7'.split(' '), d: 'Thế cờ thực chiến.' },
  { k: 1, f: '4R4/3k4r/5a2n/p3p4/2p3P1p/2P5P/Pr6R/3C5/4A4/3AK1B2', sol: 'i3d3'.split(' '), d: 'Thế cờ thực chiến.' },
  { k: 1, f: '2bakab2/8n/1C7/2R1C4/p1P3p2/4p4/P5PrP/3A5/4A4/c3KNB2', sol: 'b7e7'.split(' '), d: 'Thế cờ thực chiến.' },
  { k: 1, f: '3k1ab2/6N2/n3baC2/p6Rp/9/2p6/Pr6P/3CB2R1/3cA4/2BAK4', sol: 'h6d6'.split(' '), d: 'Thế cờ thực chiến.' },
  { k: 1, f: '2bak3C/4a1r2/n1c1b4/5R1P1/pc3R3/3pp2p1/P5rn1/N1C1B1N2/4A4/4KAB2', sol: 'f6f9'.split(' '), d: 'Thế cờ thực chiến.' },
  { k: 2, f: '3k1N3/9/3a1N3/3P4c/2P6/2P6/4P4/4B4/4A4/4KAB2', sol: 'd6d7 i6d6 d7d8'.split(' '), d: 'Thế cờ thực chiến. Phải tính 3 nước (2 nước Đỏ, 1 nước Đen).' },
  { k: 2, f: '3k5/4P4/4NP3/p8/9/P1p2nB2/9/4p4/2nCA4/4K4', sol: 'e7d5 e2d2 d5c7'.split(' '), d: 'Thế cờ thực chiến. Phải tính 3 nước (2 nước Đỏ, 1 nước Đen).' },
  { k: 2, f: 'C4a3/5k3/3a5/5N3/1P6p/9/5R3/4B4/c3A4/2BAK4', sol: 'a9a4 f8f7 f6d5'.split(' '), d: 'Thế cờ thực chiến. Phải tính 3 nước (2 nước Đỏ, 1 nước Đen).' },
  { k: 2, f: '1C2kab2/2P1a4/br7/9/9/6B2/1n7/9/3R5/3AKAB2', sol: 'c8c9 b7b9 d1d9'.split(' '), d: 'Thế cờ thực chiến. Phải tính 3 nước (2 nước Đỏ, 1 nước Đen).' },
  { k: 2, f: '4ka3/3na4/P2N5/8p/9/2R6/4P3P/9/3C5/3AKABr1', sol: 'd1e1 h0h4 c4c9'.split(' '), d: 'Thế cờ thực chiến. Phải tính 3 nước (2 nước Đỏ, 1 nước Đen).' },
  { k: 2, f: '2bR5/1C2k4/2P6/4NrN2/2c2P3/9/4P4/4B4/4A4/2BAK4', sol: 'e6d8 e8e7 d9e9'.split(' '), d: 'Thế cờ thực chiến. Phải tính 3 nước (2 nước Đỏ, 1 nước Đen).' },
  { k: 2, f: '3n1k2C/4a4/9/p1P1p4/7R1/6C1p/P8/4N3B/4A4/1rBAK4', sol: 'h5h8 d9f8 h8h9'.split(' '), d: 'Thế cờ thực chiến. Phải tính 3 nước (2 nước Đỏ, 1 nước Đen).' },
  { k: 2, f: 'r1b1ka3/7r1/4ba3/1N4R2/9/1CP1p2p1/6C2/3RB4/4A4/c3KAB2', sol: 'b4e4 e7g5 g3e3'.split(' '), d: 'Thế cờ thực chiến. Phải tính 3 nước (2 nước Đỏ, 1 nước Đen).' },
  { k: 2, f: '2n1kab2/2R2P3/3Rb4/1r2p4/2P5p/9/P1r1P3P/4B3B/4A4/4KA3', sol: 'f8f9 e9f9 d7d9'.split(' '), d: 'Thế cờ thực chiến. Phải tính 3 nước (2 nước Đỏ, 1 nước Đen).' },
  { k: 2, f: '2ba1kr2/2N1a4/7cb/p6R1/2pn1C3/3r2p2/P7P/3AB4/9/3RKAB2', sol: 'h6f6 h7f7 f6f7'.split(' '), d: 'Thế cờ thực chiến. Phải tính 3 nước (2 nước Đỏ, 1 nước Đen).' },
  { k: 3, f: '3k5/5R3/4P1n1b/9/8P/9/4C4/1p2B4/4A4/2BA1K3', sol: 'f8f6 g7f9 e7e8 f9d8 f6f9'.split(' '), d: 'Thế cờ thực chiến. Cần tính kỹ các cách đỡ của Đen.' },
  { k: 3, f: '3k5/6N2/1rRab1P2/9/2b6/2P3B2/9/9/4A4/2BK1A3', sol: 'c7b7 d9d8 b7d7 d8e8 d7d8'.split(' '), d: 'Thế cờ thực chiến. Cần tính kỹ các cách đỡ của Đen.' },
  { k: 3, f: '1C1ark3/3P5/N4a3/6R2/9/8P/9/7p1/4A4/2B1KA3', sol: 'd8e8 f7e8 g6f6 e8f7 f6f7'.split(' '), d: 'Thế cờ thực chiến. Cần tính kỹ các cách đỡ của Đen.' },
  { k: 3, f: '3ak4/4a4/1c5R1/4P4/6N2/1r7/P8/4BA3/5C3/2B1KA3', sol: 'h7h9 e8f9 g5f7 e9e8 h9h8'.split(' '), d: 'Thế cờ thực chiến. Cần tính kỹ các cách đỡ của Đen.' },
  { k: 3, f: '5k3/4a4/1P3a2b/9/4C2N1/2Bn1N3/c7p/B2A1A3/9/3K5', sol: 'h5g7 f9f8 f4e6 d4e6 e5f5'.split(' '), d: 'Thế cờ thực chiến. Cần tính kỹ các cách đỡ của Đen.' },
  { k: 3, f: '2ck5/4P4/9/9/2P6/5p2R/P3c3P/4B4/4A2r1/2BAK1R2', sol: 'i4i9 h1h9 i9h9 c9h9 g0g9'.split(' '), d: 'Thế cờ thực chiến. Cần tính kỹ các cách đỡ của Đen.' },
  { k: 3, f: '2Nk1abC1/4a4/9/1np6/8C/p1B3P2/2P1R1c2/9/4K4/5AB2', sol: 'e3d3 d9e9 c9d7 e9d9 i5d5'.split(' '), d: 'Thế cờ thực chiến. Cần tính kỹ các cách đỡ của Đen.' },
  { k: 3, f: 'r1bakabC1/1R3R3/4c4/p1p3p2/5r2p/2PN2P2/P3P3P/9/4A4/2B1KAB2', sol: 'd4f5 d9e8 b8e8 e9d9 f8f9'.split(' '), d: 'Thế cờ thực chiến. Cần tính kỹ các cách đỡ của Đen.' },
  { k: 3, f: '3ak4/1R2a2R1/b3b1n2/p2Npr2p/9/P3P3P/4N1p2/n1C6/1cC6/2BAKAB2', sol: 'c2c9 e7c9 d6c8 e9f9 c1c9'.split(' '), d: 'Thế cờ thực chiến. Cần tính kỹ các cách đỡ của Đen.' },
  { k: 4, f: '2ba5/9/b2ak4/6P2/p2c5/7R1/9/9/3K5/2B2A3', sol: 'h4e4 e7f7 d1e1 f7f8 e4f4 d5f5 f4f5'.split(' '), d: 'Thế cờ thực chiến. Thế cờ dài: hãy tìm chuỗi nước chiếu liên tục hoặc nước dọn đường.' },
  { k: 4, f: '5k3/3P5/9/R8/6b2/P1N1P4/9/r1c6/3KA4/5p3', sol: 'd8e8 a2a1 d1d2 a1d1 d2d1 c2a2 a6f6'.split(' '), d: 'Thế cờ thực chiến. Thế cờ dài: hãy tìm chuỗi nước chiếu liên tục hoặc nước dọn đường.' },
  { k: 4, f: '3k1a3/4a4/8b/pC2p4/2R6/P3C4/9/Bc7/4A4/4KAB2', sol: 'c5d5 d9e9 e0d0 b2d2 d5d2 e6e5 d2d9'.split(' '), d: 'Thế cờ thực chiến. Thế cờ dài: hãy tìm chuỗi nước chiếu liên tục hoặc nước dọn đường.' },
  { k: 4, f: '5ab2/4k4/9/9/2r6/R4NPp1/2r5P/4C1N1B/4A4/3CKA3', sol: 'f4e6 c5e5 e6g7 e8f8 a4f4 e5f5 f4f5'.split(' '), d: 'Thế cờ thực chiến. Thế cờ dài: hãy tìm chuỗi nước chiếu liên tục hoặc nước dọn đường.' },
  { k: 4, f: '1c3R3/C2k5/b8/p2Np4/6P2/8P/P1n6/5A3/6n2/2BA1K3', sol: 'f9b9 c3d1 f2e1 d1b2 d6c8 d8d7 b9d9'.split(' '), d: 'Thế cờ thực chiến. Thế cờ dài: hãy tìm chuỗi nước chiếu liên tục hoặc nước dọn đường.' },
  { k: 5, f: '3k2b2/4aP3/4P4/9/r7p/4CR3/9/2p6/4K4/5A3', sol: 'f8e8 a5a1 e1e0 a1a0 e0e1 a0e0 e1e0 g9e7 f4f9'.split(' '), d: 'Thế cờ thực chiến. Thế cờ dài: hãy tìm chuỗi nước chiếu liên tục hoặc nước dọn đường.' },
  { k: 5, f: '6b2/3ka4/2N6/2P3N1p/9/3C5/4P3P/4BA1c1/4K4/5A3', sol: 'c6d6 e8d7 d6d7 d8e8 d7e7 e8e9 e7e8 e9f9 g6h8'.split(' '), d: 'Thế cờ thực chiến. Thế cờ dài: hãy tìm chuỗi nước chiếu liên tục hoặc nước dọn đường.' },
  { k: 5, f: '2b2k3/4a4/5a2b/4CR3/4C1P2/1c7/2N5P/2r1B3B/4A4/3AK2c1', sol: 'e5f5 b4b0 e2c0 c9e7 f6h6 f9e9 h6h9 i7g9 h9g9'.split(' '), d: 'Thế cờ thực chiến. Thế cờ dài: hãy tìm chuỗi nước chiếu liên tục hoặc nước dọn đường.' },
  { k: 6, f: '2bR2R2/4k4/2P4cr/p3n2C1/4pr1Pp/9/c3P3P/4B3N/4A4/2BAK4', sol: 'd9e9 e8d8 c7c8 d8d7 e9e6 a3d3 g9g7 f5f7 g7f7 c9e7 f7e7'.split(' '), d: 'Thế cờ thực chiến. Thế cờ dài: hãy tìm chuỗi nước chiếu liên tục hoặc nước dọn đường.' }
];
// [giá trị, tên, mức máy dự phòng, thời gian nghĩ (ms), độ sâu (0 = không giới hạn), số phương án, biên độ chọn (điểm)]
// [mã, tên, skill (máy dự phòng), thời gian ms, độ sâu (0 = tính hết sức), số nước xét, độ lệch cho phép khi chọn ngẫu nhiên (cp)]
const LEVELS = [
  ['1', 'Cấp 1: Mới học', 0, 300, 1, 6, 300], ['2', 'Cấp 2: Làm quen', 2, 400, 2, 5, 200], ['3', 'Cấp 3: Sơ cấp', 4, 500, 3, 4, 140],
  ['4', 'Cấp 4: Trung bình', 6, 600, 4, 4, 90], ['5', 'Cấp 5: Khá', 9, 800, 6, 3, 55], ['6', 'Cấp 6: Giỏi', 12, 1000, 8, 2, 30],
  ['7', 'Cấp 7: Rất giỏi', 15, 1500, 11, 2, 12], ['8', 'Cấp 8: Kiện tướng (~2 giây/nước)', 20, 2000, 0, 1, 0],
  ['9', 'Cấp 9: Đại kiện tướng (~5 giây/nước)', 20, 5000, 0, 1, 0], ['10', 'Cấp 10: Tối đa (~15 giây, nước khó tới 30 giây)', 20, 15000, 0, 1, 0]];
const lvl = () => { const l = LEVELS.find(x => x[0] === S.lvl) || LEVELS[7]; return { skill: l[2], ms: l[3], depth: l[4], mpv: l[5], win: l[6], full: !l[4] }; };

/* ---------- máy cờ Pikafish ---------- */
// Tọa độ UCI của Pikafish: cột a-i từ trái sang, hàng 0 (phía Đỏ) tới 9 (phía Đen)
const U = i => 'abcdefghi'[i % 9] + (9 - ((i / 9) | 0));
const toU = m => U(m[0]) + U(m[1]);
const fromU = s => {
  const x = /^([a-i])(\d)([a-i])(\d)/.exec(s || '');
  if (!x) return null;
  const f = (a, n) => (9 - +n) * 9 + a.charCodeAt(0) - 97;
  return [f(x[1], x[2]), f(x[3], x[4])];
};
const NET_MB = 48;
const E = { sf: null, on: false, job: null, q: [], state: 'init', mpv: 1, pct: 0 };
const send = c => E.sf.ccall('wasm_post', null, ['string'], [c]);
const toCp = (t, n) => t === 'mate' ? (n > 0 ? 20000 - n : -20000 - n) : n;
function onLine(l) {
  if (l === 'readyok' && E.ready) { const r = E.ready; E.ready = null; r(); return; }
  const j = E.job;
  if (!j) return;
  if (l.startsWith('info ') && l.includes(' pv ')) {
    const sc = / score (cp|mate) (-?\d+)/.exec(l);
    if (!sc) return;
    const k = +(/ multipv (\d+)/.exec(l) || [0, 1])[1], n = +sc[2];
    const pv = l.split(' pv ')[1].trim().split(/\s+/);
    j.mp[k - 1] = { cp: toCp(sc[1], n), best: pv[0] };
    if (k !== 1) return;
    j.info = { depth: +(/ depth (\d+)/.exec(l) || [0, 0])[1], cp: toCp(sc[1], n), mate: sc[1] === 'mate' ? n : null, pv };
    if (j.tm) { const t = j.tm; if (pv[0] !== t.best) { t.best = pv[0]; t.chg = j.info.depth; } t.cps[j.info.depth] = j.info.cp; }
    if (j.onInfo) j.onInfo(j.info);
  } else if (l.startsWith('bestmove')) {
    E.job = null; if (j.tm) clearInterval(j.tm.iv);
    let best = l.split(/\s+/)[1];
    best = best && best !== '(none)' ? best : null;
    const out = Object.assign({}, j.info || {}, { best });
    // Mức yếu: chọn ngẫu nhiên trong các phương án không kém nước tốt nhất quá "win" điểm
    if (best && j.win && j.mp.length > 1) {
      const top = j.mp[0].cp, ok = j.mp.filter(x => x && x.best && x.cp >= top - j.win);
      if (ok.length) { const c = ok[(Math.random() * ok.length) | 0]; out.best = c.best; out.cp = c.cp; out.pv = [c.best]; out.mate = null; }
    }
    j.res(out);
    pump();
  }
}
function pump() {
  if (E.job || !E.q.length) return;
  const j = E.q.shift();
  E.job = j; j.info = null; j.mp = [];
  const mpv = j.mpv || 1;
  if (mpv !== E.mpv) { send('setoption name MultiPV value ' + mpv); E.mpv = mpv; }
  // Cấp 10 khi chơi với máy: dùng hết các nhân của máy
  const th = S.mode === 'play' && S.lvl === '10' ? E.thMax : E.th;
  if (th !== E.thCur) { send('setoption name Threads value ' + th); E.thCur = th; }
  send((j.base || 'position startpos') + (j.moves.length ? ' moves ' + j.moves.join(' ') : ''));
  if (j.tm) { // chia thời gian thông minh: nước dễ đi nhanh, nước khó nghĩ lâu
    const t = j.tm; t.t0 = Date.now(); t.best = null; t.chg = 0; t.cps = {};
    send('go movetime ' + t.hard);
    t.iv = setInterval(() => { if (E.job === j && Date.now() - t.t0 >= tmLimit(j)) { clearInterval(t.iv); send('stop'); } }, 50);
    return;
  }
  send(j.depth ? 'go depth ' + j.depth + ' movetime ' + Math.max(j.ms || 0, 3000) : j.ms ? 'go movetime ' + j.ms : 'go infinite');
}
// Thời điểm nên dừng (ms): soft là thời gian trung bình của cấp, hard là mức tối đa cho nước khó
function tmLimit(j) {
  const t = j.tm, i = j.info, d = i ? i.depth : 0;
  if (!i || d < 6) return t.hard;
  const stab = d - t.chg; // số tầng liên tiếp nước tốt nhất không đổi
  const old = t.cps[d - 3], falling = old != null && i.cp < old - 35;
  // Nước dễ: ăn lại quân vừa bị ăn, hoặc nước tốt nhất không đổi từ những tầng đầu → đi trong 1-2 giây
  if (!falling && t.recap && t.best && t.best.slice(2, 4) === t.recap && stab >= 4 && d >= 8) return Math.min(t.hard, 1200);
  if (!falling && t.chg <= 6 && stab >= 8 && d >= 12) return Math.min(t.hard, Math.max(1500, t.soft * 0.12));
  let f = 1;
  if (i.mate != null && i.mate > 0 && stab >= 2) f = 0.15; // đã thấy đường chiếu hết
  else if (stab >= 10) f = 0.3; // nước rõ ràng (ăn lại quân, nước khai cuộc quen…)
  else if (stab >= 6) f = 0.55;
  else if (stab >= 3) f = 0.9;
  else f = 1.7; // nước tốt nhất vừa đổi: phải nghĩ thêm
  if (falling) f *= 1.6; // đánh giá đang tụt: thế khó
  return Math.min(t.hard, Math.max(250, t.soft * f));
}
function search(moves, opt = {}) {
  return new Promise(res => {
    for (const o of E.q) o.res(null);
    E.q = [Object.assign({ moves: moves.slice() }, opt, { res })];
    if (E.job) send('stop'); else pump();
  });
}
function stopEngine() { for (const o of E.q) o.res(null); E.q = []; if (E.job) { if (E.job.tm) clearInterval(E.job.tm.iv); send('stop'); } }
// Máy dự phòng (ai-worker.js) khi không chạy được Pikafish
const J = { w: null, id: 0, cur: null };
function jsCancel() { if (J.cur) { const c = J.cur; J.cur = null; if (J.w) J.w.terminate(); J.w = null; c.res(c.last || null); } }
function jsRun(b, side, ms, skill, onInfo, hist) {
  return new Promise(res => {
    jsCancel();
    if (!J.w) {
      try { J.w = new Worker('ai-worker.js?v=10'); } catch (e) { return res(null); }
      J.w.onmessage = ev => {
        const d = ev.data, c = J.cur;
        if (!c || d.id !== c.id) return;
        if (d.info) { c.last = d.info; if (c.onInfo) c.onInfo(d.info); }
        if ('done' in d) { J.cur = null; c.res(d.done || c.last || null); }
      };
      J.w.onerror = () => { const c = J.cur; J.cur = null; J.w = null; if (c) c.res(c.last || null); };
    }
    const id = ++J.id;
    J.cur = { id, res, onInfo, last: null };
    J.w.postMessage({ id, board: b, side, ms, skill, hist });
  });
}
const histOf = (uci, g) => { let b = startOf(g), s = t0Of(g); const h = []; for (const u of uci) { h.push([X.enc(b), s]); b = X.make(b, fromU(u)); s = X.opp(s); } return h; };
// Hỏi máy (Pikafish nếu có, không thì dự phòng). pos: {b, side, uci}. o: {ms, lv (mức chơi), onInfo}
// Kết quả: {best, cp, mate, pv, depth}
function think(pos, o = {}) {
  const lv = o.lv;
  if (E.on) return search(pos.uci, { base: BASE(pos.g), ms: o.ms, tm: o.tm ? Object.assign({}, o.tm) : null, onInfo: o.onInfo, depth: lv && lv.depth, mpv: lv && lv.mpv, win: lv && lv.win });
  if (o.tm) { // máy dự phòng cũng chia thời gian theo độ khó
    const j = { tm: Object.assign({}, o.tm, { t0: Date.now(), best: null, chg: 0, cps: {} }), info: null };
    const onI = i => { const t = j.tm; j.info = i; if (i.best !== t.best) { t.best = i.best; t.chg = i.depth; } t.cps[i.depth] = i.cp; if (o.onInfo) o.onInfo(i); };
    const p = jsRun(pos.b, pos.side, o.tm.hard, 20, onI, histOf(pos.uci, pos.g));
    const iv = setInterval(() => { if (Date.now() - j.tm.t0 >= tmLimit(j)) { clearInterval(iv); jsCancel(); } }, 50);
    return p.finally(() => clearInterval(iv));
  }
  return jsRun(pos.b, pos.side, o.ms || 20000, lv ? lv.skill : 20, o.onInfo, histOf(pos.uci, pos.g));
}
function stopAll() { if (E.on) stopEngine(); jsCancel(); }
const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
async function fetchNet() {
  const r = await fetch('pikafish.nnue');
  if (!r.ok) throw new Error('net ' + r.status);
  const total = +r.headers.get('content-length') || NET_MB * 1048576;
  if (!r.body || !r.body.getReader) return new Uint8Array(await r.arrayBuffer());
  const rd = r.body.getReader(), parts = [];
  let got = 0, shown = -1;
  for (;;) {
    const { done, value } = await rd.read();
    if (done) break;
    parts.push(value); got += value.length;
    const p = Math.min(99, Math.floor(got * 100 / total));
    if (p !== shown) { shown = p; E.pct = p; const n = document.querySelector('.engNote'); if (n) n.innerHTML = engineNoteText(); renderEngBar(); }
  }
  const out = new Uint8Array(got);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
async function initEngine() {
  if (E.on || E.state === 'loading' || E.state === 'loading2' || E.state === 'starting') return E.on;
  if (!('serviceWorker' in navigator) && !self.crossOriginIsolated) { E.state = 'off'; E.why = 'nosw'; return false; }
  if (!self.crossOriginIsolated) { E.state = 'off'; E.why = 'iso'; return false; }
  if (typeof WebAssembly !== 'object' || typeof SharedArrayBuffer !== 'function') { E.state = 'off'; E.why = 'sab'; return false; }
  try {
    E.state = E.tries ? 'loading2' : 'loading'; E.tries = (E.tries || 0) + 1; renderEngBar();
    const [net] = await Promise.all([fetchNet(), window.Pikafish ? null : loadScript('pikafish.js?v=2')]);
    E.state = 'starting'; renderEngBar(); const n = document.querySelector('.engNote'); if (n) n.innerHTML = engineNoteText();
    const timeout = new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 60000));
    E.sf = await Promise.race([window.Pikafish({
      locateFile: f => f.endsWith('.wasm') ? 'pikafish.wasm?v=2' : f,
      preRun: [M => M.FS.writeFile('/pikafish.nnue', net)],
      print: onLine, printErr: () => {}
    }), timeout]);
    // Dùng gần hết nhân xử lý của máy: càng nhiều luồng, Pikafish tính càng sâu
    const hc = navigator.hardwareConcurrency || 2, th = hc <= 4 ? hc : Math.min(6, hc - 1); // iPhone thường chỉ báo 4 nhân dù có 6
    send('uci');
    send('setoption name Threads value ' + th); E.th = E.thCur = th; E.thMax = Math.min(hc, 8);
    send('setoption name Hash value 128');
    await Promise.race([new Promise(r => { E.ready = r; send('isready'); }), timeout]);
    try { E.sf.FS.unlink('/pikafish.nnue'); } catch (e) {}
    E.on = true; E.state = 'on'; E.why = null; renderEngBar();
    return true;
  } catch (e) { E.state = 'off'; E.why = e && e.message === 'timeout' ? 'timeout' : /^net/.test(e && e.message) ? 'net' : 'err'; renderEngBar(); return false; }
}
// Thanh báo trạng thái máy cờ: báo rõ khi đang dùng máy dự phòng yếu hơn, có nút thử lại
const WHY = {
  nosw: 'trình duyệt này không hỗ trợ (hãy mở bằng Safari, hoặc mở ứng dụng đã cài trên màn hình chính, không mở trong Zalo/Facebook)',
  iso: 'trang chưa được thiết lập xong',
  sab: 'trình duyệt chưa hỗ trợ tính nhiều luồng',
  timeout: 'khởi động quá lâu',
  net: 'chưa tải được mạng nơ-ron (kiểm tra kết nối mạng)',
  err: 'gặp lỗi khi khởi động'
};
function renderEngBar() {
  const el = $('engBar'); if (!el) return;
  let h = '';
  if (E.state === 'off') h = `<b>Đang dùng máy dự phòng (yếu hơn nhiều).</b> Máy cờ mạnh Pikafish chưa chạy được: ${WHY[E.why] || WHY.err}. <button class="b" id="engRetry">Thử lại</button>`;
  else if (E.state === 'loading' || E.state === 'loading2') h = `Đang tải máy cờ mạnh Pikafish: ${Math.round(E.pct * NET_MB / 100)}/${NET_MB} MB (chỉ tải một lần). Trong lúc chờ, máy dự phòng sẽ chơi.`;
  else if (E.state === 'starting') h = 'Đang khởi động máy cờ mạnh Pikafish…';
  el.className = 'engbar' + (E.state === 'off' ? ' bad' : '');
  el.innerHTML = h; el.style.display = h ? '' : 'none';
  const b = $('engRetry'); if (b) b.onclick = () => retryEngine(true);
}
// Thử khởi động lại Pikafish: trang chưa "cách ly" thì tải lại trang một lần, còn lại thì khởi động lại máy cờ
async function retryEngine(manual) {
  if (E.on || busy) return;
  if (E.why === 'iso' && 'serviceWorker' in navigator) {
    if (!manual && S.play.clk && S.play.clk.run) return; // đang đánh có tính giờ: chờ anh bấm "Thử lại"
    try { sessionStorage.removeItem('coi-reload'); } catch (e) {}
    try { await navigator.serviceWorker.register('sw.js'); } catch (e) {}
    location.reload(); return;
  }
  if (E.why === 'nosw' || E.why === 'sab') { if (manual) renderEngBar(); return; }
  if (await initEngine()) engineUp();
}
function engineUp() {
  render();
  if (S.mode === 'ana') anaGo();
  else if (S.mode === 'play' && S.play.turn === ME() && !busy) redTurnStart();
}

/* ---------- trạng thái ---------- */
// Thế cờ xuất phát của một ván: fen (null = thế ban đầu) và t0 (bên đi trước)
const startOf = g => X.parse((g && g.fen) || X.START);
const t0Of = g => (g && g.t0) || 'r';
const BASE = g => g && g.fen ? `position fen ${g.fen} ${g.t0 === 'b' ? 'b' : 'w'} - - 0 1` : 'position startpos';
const toFen = b => { const rows = []; for (let r = 0; r < 10; r++) { let t = '', e = 0; for (let c = 0; c < 9; c++) { const p = b[r * 9 + c]; if (p) { if (e) t += e; e = 0; t += p; } else e++; } if (e) t += e; rows.push(t); } return rows.join('/'); };
// Bài tập: f = thế cờ (Đỏ đi trước), k = số nước chiếu hết, sol = lời giải (đã kiểm tra bằng Pikafish)
for (const P of PUZ) if (!P.f) P.f = toFen(X.place(P.pos));
const PUZG = Z => ({ fen: Z.f, t0: 'r' });
const newPuz = (k, solved = {}) => ({ k, b: X.parse(PUZ[k].f), uci: [], left: PUZ[k].k || 1, last: null, done: false, msg: null, solved });
const playIntro = (me, opp, fen) => opp === 'human'
  ? '<p><b>Hai người chơi trên một máy.</b> Đến lượt bên nào thì bên đó bấm quân để đi. Có thể bấm "Gợi ý nước đi" cho bên đang đi.</p>'
  : fen ? `<p>Chơi tiếp từ thế cờ đã xếp. Bạn cầm quân <b>${me === 'r' ? 'Đỏ' : 'Đen'}</b>.</p>`
  : me === 'r' ? '<p>Bạn cầm quân <b>Đỏ</b> và đi trước. Bấm vào một quân để xem nó đi được những ô nào.</p>'
  : '<p>Bạn cầm quân <b>Đen</b> và đi sau, máy cầm Đỏ đi trước. Bàn cờ đã xoay để quân của bạn ở phía dưới.</p>';
const kingsOnly = () => { const b = Array(90).fill(''); b[85] = 'K'; b[3] = 'k'; return b; }; // hai Tướng lệch cột để không đối mặt
const newPlay = (me = 'r', opp = 'ai', fen = null, t0 = 'r') => ({ b: X.parse(fen || X.START), turn: t0, me, opp, fen, t0, stack: [], moves: [], uci: [], last: null, msg: ['', playIntro(me, opp, fen)] });
const newAna = (fen = null, t0 = 'r') => ({ b: X.parse(fen || X.START), turn: t0, fen, t0, stack: [], moves: [], uci: [], last: null });
const S = {
  mode: 'play', lab: 'han', labV: 2, thr: true, lvl: '8', lvV: 2, side: 'r', opp: 'ai', tc: 'r15', tcV: 1,
  play: newPlay(), ana: newAna(),
  setup: { b: X.parse(X.START), turn: 'r', pick: 'R', last: null, msg: null },
  study: null, stSolved: {},
  sted: { on: true, b: kingsOnly(), turn: 'r', me: 'r', pick: 'R', msg: null },
  pieces: { k: 'R', b: X.place(LESSON.R.pos), last: null },
  open: { k: 0, step: 0 },
  puz: null
};
let sel = null, hint = null, busy = false;
const RT = { preP: null, ana: null, anaT: 0, stPre: null, aiT0: 0, pd: null, pred: null, ponT: 0 };

try {
  let d = JSON.parse(localStorage.getItem('cotuong-v3') || 'null');
  if (!d) { // dữ liệu bản cũ: tọa độ hàng 1-10 → 0-9
    d = JSON.parse(localStorage.getItem('cotuong-v2') || 'null');
    const fix = u => u.replace(/^([a-i])(\d+)([a-i])(\d+)/, (_, a, x, c, y) => a + (x - 1) + c + (y - 1));
    if (d && d.play && d.play.uci && d.ana) { d.play.uci = d.play.uci.map(fix); d.ana.uci = d.ana.uci.map(fix); }
  }
  if (d && d.play && d.play.uci && d.ana) Object.assign(S, d);
} catch (e) {}
if (S.labV !== 2) { S.lab = 'han'; S.labV = 2; }
if (S.lvV !== 2) { S.lvl = ({ 1: '1', 2: '4', 3: '7', 4: '8', 5: '9', 6: '10' })[S.lvl] || '8'; S.lvV = 2; } // 6 mức cũ → 10 cấp
if (S.tcV !== 1) { S.tc = 'r15'; S.tcV = 1; } // mặc định 15 phút + 10 giây/nước
if (!S.sted || !Array.isArray(S.sted.b)) S.sted = { on: !S.study, b: kingsOnly(), turn: 'r', me: 'r', pick: 'R', msg: null };
// Bộ "Đi lại" lưu bàn cờ trước mỗi nước (bản cũ chỉ lưu trước nước của người chơi): dựng lại cho chắc
try { let b = startOf(S.play); S.play.stack = S.play.uci.map(u => { const e = X.enc(b); b = X.make(b, fromU(u)); return e; }); } catch (e) { S.play = newPlay(); }
if (!S.puz || !Array.isArray(S.puz.uci) || !PUZ[S.puz.k]) S.puz = newPuz(S.puz && PUZ[S.puz.k] ? S.puz.k : 0, (S.puz && S.puz.solved) || {});
if (S.play.clk && S.play.clk.run) { S.play.clk.paused = S.play.clk.run; S.play.clk.run = null; }
const save = () => { try { localStorage.setItem('cotuong-v3', JSON.stringify(S)); } catch (e) {} };

const openBoard = () => { let b = X.parse(X.START); const o = OPEN[S.open.k]; for (let i = 0; i < S.open.step; i++) b = X.make(b, [sq(...o.m[i][0]), sq(...o.m[i][1])]); return b; };
const STED = () => S.mode === 'study' && (S.sted.on || !S.study);
const cur = () => S.mode === 'study' ? (STED() ? S.sted.b : S.study.b) : ({ play: S.play.b, ana: S.ana.b, pieces: S.pieces.b, open: null, puz: S.puz.b, setup: S.setup.b })[S.mode] || openBoard();
const lastMove = () => {
  if (S.mode === 'study') return STED() ? null : S.study.last;
  if (S.mode === 'open') { const o = OPEN[S.open.k]; return S.open.step ? [sq(...o.m[S.open.step - 1][0]), sq(...o.m[S.open.step - 1][1])] : null; }
  return S[S.mode].last;
};
// Bên người chơi cầm trong chế độ "Chơi với máy" ('r' Đỏ / 'b' Đen) và bên của máy
// Khi hai người chơi: "người chơi" là bên đang tới lượt
const HUMAN = () => S.play.opp === 'human';
const ME = () => HUMAN() ? (S.play.turn === 'b' ? 'b' : 'r') : (S.play.me || 'r'), AI = () => X.opp(ME());
const SIDE = s => s === 'r' ? 'Đỏ' : 'Đen';
const moverSide = () => S.mode === 'ana' ? S.ana.turn : S.mode === 'play' ? ME() : S.mode === 'setup' ? S.setup.turn : S.mode === 'study' ? (STED() ? S.sted.turn : S.study.me) : 'r';
// Xoay bàn cờ khi người chơi cầm Đen
const FLIP = () => (S.mode === 'play' && !HUMAN() && ME() === 'b') || (S.mode === 'study' && (STED() ? S.sted.me : S.study.me) === 'b');
const toRed = (v, me) => me === 'r' ? v : (v == null ? v : -v);

const HANMODE = () => S.lab === 'han';
// Ký hiệu ngắn (danh sách nước) và dài (kèm cách đọc) theo kiểu chữ đang chọn
const NM = (b, f, t) => HANMODE() ? X.notaCN(b, f, t)[0] : X.nota(b, f, t);
const NML = (b, f, t) => { if (HANMODE()) { const [c, v] = X.notaCN(b, f, t); return `<b>${c}</b> (${v})`; } return `<b>${X.nota(b, f, t)}</b> (${X.words(b, f, t).toLowerCase()})`; };
const PN = k => HANMODE() ? `${X.NAME[k.toUpperCase()]} ${HAN[k]}` : X.NAME[k.toUpperCase()];
const listFromUci = (uci, g) => { let b = startOf(g); const l = uci.map(u => { const m = fromU(u), n = NM(b, ...m); b = X.make(b, m); return n; }); return t0Of(g) === 'b' ? ['…'].concat(l) : l; };

/* ---------- đánh giá và diễn biến ---------- */
function evalTxt(cpRed, mateRed) {
  if (mateRed != null) {
    const n = Math.abs(mateRed);
    return mateRed > 0 ? `Đỏ chiếu hết sau ${n} nước` : `Đen chiếu hết sau ${n} nước`;
  }
  const a = Math.abs(cpRed), side = cpRed > 0 ? 'Đỏ' : 'Đen';
  const r1 = (a / 100).toFixed(1), num = (r1 === '0.0' ? '' : cpRed > 0 ? '+' : '−') + r1.replace('.', ',');
  if (a < 40) return `Cân bằng (${num})`;
  if (a < 150) return `${side} nhỉnh hơn (${num})`;
  if (a < 400) return `${side} ưu thế (${num})`;
  return `${side} thắng thế (${num})`;
}
function pvLine(b, pv, side, n = 10) {
  const out = [];
  let bb = b, s = side;
  for (const u of (pv || []).slice(0, n)) {
    const m = fromU(u);
    if (!m || !bb[m[0]]) break;
    out.push(`<b style="color:${s === 'r' ? 'var(--red)' : 'inherit'}">${NM(bb, m[0], m[1])}</b>`);
    bb = X.make(bb, m); s = X.opp(s);
  }
  return out.join(' ');
}
const isLegal = (b, side, m) => !!m && X.legal(b, side).some(x => x[0] === m[0] && x[1] === m[1]);

/* ---------- vẽ bàn cờ ---------- */
let gridFlip = false;
const XY = i => { if (FLIP()) i = 89 - i; return [50 + (i % 9) * 100, 50 + ((i / 9) | 0) * 100]; };
function drawGrid() {
  gridFlip = FLIP();
  const L = (x1, y1, x2, y2, w = 3) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#5e3b17" stroke-width="${w}" stroke-linecap="round"/>`;
  let s = `<rect x="30" y="30" width="840" height="940" fill="none" stroke="#5e3b17" stroke-width="6" rx="4"/>`;
  for (let r = 0; r < 10; r++) s += L(50, 50 + r * 100, 850, 50 + r * 100);
  for (let c = 0; c < 9; c++) {
    const x = 50 + c * 100;
    if (c === 0 || c === 8) s += L(x, 50, x, 950); else { s += L(x, 50, x, 450); s += L(x, 550, x, 950); }
  }
  s += L(350, 50, 550, 250, 2.5) + L(550, 50, 350, 250, 2.5) + L(350, 750, 550, 950, 2.5) + L(550, 750, 350, 950, 2.5);
  const mk = (r, c) => {
    const x = 50 + c * 100, y = 50 + r * 100, g = 9, l = 20;
    let o = '';
    for (const sx of [-1, 1]) {
      if ((sx < 0 && c === 0) || (sx > 0 && c === 8)) continue;
      for (const sy of [-1, 1]) o += `<path d="M${x + sx * g} ${y + sy * (g + l)}V${y + sy * g}H${x + sx * (g + l)}" fill="none" stroke="#5e3b17" stroke-width="2.5"/>`;
    }
    return o;
  };
  for (const [r, c] of [[2, 1], [2, 7], [7, 1], [7, 7]]) s += mk(r, c);
  for (const c of [0, 2, 4, 6, 8]) { s += mk(3, c); s += mk(6, c); }
  const han = S.lab === 'han', CN = '九八七六五四三二一';
  // Chữ giữa sông: "Cờ Tướng Nhật Tân · Mãi Mãi Trường Tồn"
  const T = (x, t) => `<text x="${x}" y="512" text-anchor="middle" font-size="35" font-weight="600" fill="#5e3b17" opacity=".78" letter-spacing="1.5" font-family="Be Vietnam Pro,sans-serif">${t}</text>`;
  s += T(250, 'Cờ Tướng Nhật Tân') + T(650, 'Mãi Mãi Trường Tồn');
  // Số cột: Đen đánh số 1-9 từ phải sang theo hướng nhìn của Đen, Đỏ đánh số theo hướng của Đỏ
  const blk = (c, y, w) => `<text x="${50 + (gridFlip ? 8 - c : c) * 100}" y="${y}" text-anchor="middle" font-size="28" font-weight="${w}" fill="#2a2420" font-family="Be Vietnam Pro,sans-serif">${c + 1}</text>`;
  const red = (c, y) => `<text x="${50 + (gridFlip ? 8 - c : c) * 100}" y="${y}" text-anchor="middle" font-size="28" font-weight="800" fill="#9b1c16" font-family="${han ? 'Noto Serif SC,WenQuanYi Zen Hei,serif' : 'Be Vietnam Pro,sans-serif'}">${han ? CN[c] : 9 - c}</text>`;
  for (let c = 0; c < 9; c++) s += gridFlip ? red(c, -14) + blk(c, 1034, 800) : blk(c, -14, 600) + red(c, 1034);
  $('grid').innerHTML = s;
}

function overInfo() {
  let b, stm;
  if (S.mode === 'play') {
    const g = S.play; if (g.turn !== 'over') return null;
    if (g.clk && g.clk.flag) { const w = X.opp(g.clk.flag); return { k: -1, title: 'HẾT GIỜ!', who: HUMAN() ? `${SIDE(w)} thắng` : w === ME() ? 'Bạn thắng!' : 'Máy thắng' }; }
    b = g.b; stm = sideAt(g, g.moves.length);
  }
  else if (S.mode === 'ana') { b = S.ana.b; stm = S.ana.turn; }
  else if (S.mode === 'puz') { if (!S.puz.done) return null; b = S.puz.b; stm = 'b'; }
  else if (S.mode === 'study') { const d = !STED() && S.study.done; return d ? { k: d.k == null ? -1 : d.k, title: d.title, who: d.who } : null; }
  else return null;
  if (X.legal(b, stm).length) return null;
  const win = X.opp(stm), mate = X.inCheck(b, stm);
  let who = `${SIDE(win)} thắng`;
  if (S.mode === 'play' && !HUMAN()) who = win === ME() ? `Bạn thắng! (${SIDE(win)})` : `Máy thắng (${SIDE(win)})`;
  if (S.mode === 'puz') who = 'Bạn đã giải xong bài!';
  return { k: b.indexOf(stm === 'r' ? 'K' : 'k'), title: mate ? 'CHIẾU HẾT!' : 'HẾT NƯỚC ĐI!', who };
}
function selMoves(b) {
  if (sel == null || !b[sel]) return [];
  const side = X.isRed(b[sel]) ? 'r' : 'b';
  return X.legal(b, side).filter(m => m[0] === sel);
}

function drawPieces() {
  if (FLIP() !== gridFlip) drawGrid();
  const b = cur(), lm = lastMove();
  let marks = '';
  if (lm) for (const i of lm) { const [x, y] = XY(i); marks += `<rect x="${x - 48}" y="${y - 48}" width="96" height="96" rx="12" fill="rgba(240,183,58,.35)" stroke="#b9801b" stroke-width="3"/>`; }
  const side = S.mode === 'play' ? S.play.turn : moverSide();
  const threat = S.mode === 'play' && S.thr && S.play.turn === ME();
  const checkK = (side === 'r' || side === 'b') && X.inCheck(b, side) ? b.indexOf(side === 'r' ? 'K' : 'k') : -1;
  const han = S.lab === 'han';
  let pcs = '';
  for (let i = 0; i < 90; i++) {
    const p = b[i];
    if (!p) continue;
    const [x, y] = XY(i), red = X.isRed(p), col = red ? '#b3221b' : '#1e1a18', T = p.toUpperCase();
    const lift = i === sel ? -6 : 0;
    const lab = han ? HAN[p] : X.NAME[T];
    const fs = han ? 52 : (lab.length > 4 ? 19 : 24);
    let ring = '';
    if (i === sel) ring = `<circle r="50" fill="none" stroke="#f0b73a" stroke-width="7"/>`;
    else if (i === checkK) ring = `<circle r="50" fill="none" stroke="#e11d1d" stroke-width="7"/>`;
    else if (threat && red === (ME() === 'r') && X.threatened(b, i, ME())) ring = `<circle r="50" fill="none" stroke="#f97316" stroke-width="6" stroke-dasharray="14 8"/>`;
    pcs += `<g class="pc" transform="translate(${x},${y + lift})"><circle cx="3" cy="${8 - lift}" r="44" fill="rgba(70,35,10,.35)"/><circle r="44" fill="url(#ivo)" stroke="${col}" stroke-width="3"/><circle r="36" fill="none" stroke="${col}" stroke-width="2.5"/><text y="${han ? 2 : 1}" dominant-baseline="central" text-anchor="middle" font-size="${fs}" font-weight="${han ? 900 : 800}" fill="${col}" font-family="${han ? 'Noto Serif SC,WenQuanYi Zen Hei,serif' : 'Be Vietnam Pro,sans-serif'}">${lab}</text>${ring}</g>`;
  }
  let over = '';
  const ms = selMoves(b);
  const own = sel != null && b[sel] && X.isRed(b[sel]) === (moverSide() === 'r');
  const dot = own ? '#167a46' : '#9b1c16';
  for (const [, t] of ms) {
    const [x, y] = XY(t);
    over += b[t] ? `<circle cx="${x}" cy="${y}" r="47" fill="none" stroke="${dot}" stroke-width="7" opacity=".9"/>` : `<circle cx="${x}" cy="${y}" r="15" fill="${dot}" opacity=".85"/>`;
  }
  if (hint && b[hint[0]]) {
    const [x1, y1] = XY(hint[0]), [x2, y2] = XY(hint[1]);
    const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), k = (d - 40) / d;
    over += `<line x1="${x1}" y1="${y1}" x2="${x1 + dx * k}" y2="${y1 + dy * k}" stroke="#167a46" stroke-width="16" stroke-linecap="round" opacity=".85" marker-end="url(#arr)"/>`;
  }
  // Ván đã kết thúc: đánh dấu Tướng bị hạ và hiện bảng thông báo giữa bàn cờ
  const ov = overInfo();
  if (ov) {
    const [kx, ky] = XY(Math.max(0, ov.k)), F = 'Be Vietnam Pro,sans-serif';
    if (ov.k >= 0) over += `<circle cx="${kx}" cy="${ky}" r="52" fill="none" stroke="#e11d1d" stroke-width="9"/><path d="M${kx - 30} ${ky - 30}L${kx + 30} ${ky + 30}M${kx + 30} ${ky - 30}L${kx - 30} ${ky + 30}" stroke="#e11d1d" stroke-width="9" stroke-linecap="round" opacity=".8"/>`;
    over += `<g class="banner"><rect x="80" y="400" width="740" height="200" rx="26" fill="rgba(40,12,8,.88)" stroke="#f0b73a" stroke-width="6"/><text x="450" y="492" text-anchor="middle" font-size="86" font-weight="900" fill="#f0b73a" font-family="${F}">${ov.title}</text><text x="450" y="562" text-anchor="middle" font-size="46" font-weight="700" fill="#fff3dd" font-family="${F}">${ov.who}</text></g>`;
  }
  $('marks').innerHTML = marks; $('pcs').innerHTML = pcs; $('over').innerHTML = over;

  let t;
  if (S.mode === 'play') t = S.play.turn === 'over' ? 'Ván cờ đã kết thúc' : HUMAN() ? `${SIDE(S.play.turn)} đi` : S.play.turn === ME() ? `Lượt của bạn (${SIDE(ME())})` : `Máy (${SIDE(AI())}) đang nghĩ…`;
  else if (S.mode === 'setup') t = `Xếp quân · ${SIDE(S.setup.turn)} đi tiếp`;
  else if (S.mode === 'study') t = STED() ? `Xếp thế cờ · ${SIDE(S.sted.turn)} đi trước · bạn cầm ${SIDE(S.sted.me)}` : S.study.done ? 'Đã kết thúc' : S.study.turn === S.study.me ? `Lượt của bạn (${SIDE(S.study.me)})` : 'Máy đang đáp…';
  else if (S.mode === 'ana') t = S.ana.turn === 'r' ? 'Đỏ đi' : 'Đen đi';
  else if (S.mode === 'open') t = `Nước ${S.open.step}/${OPEN[S.open.k].m.length}`;
  else if (S.mode === 'puz') t = S.puz.done ? 'Đã giải xong' : `Đỏ đi · còn ${S.puz.left} nước để chiếu hết`;
  else t = 'Bấm vào quân đỏ để đi thử';
  $('turn').textContent = t;
  $('labVi').classList.toggle('on', !han); $('labHan').classList.toggle('on', han);
}

/* ---------- bảng điều khiển ---------- */
const msgBox = m => m ? `<div class="msg ${m[0]}">${m[1]}</div>` : '';
function selInfo(b) {
  if (sel == null || !b[sel]) return '';
  const p = b[sel], T = p.toUpperCase(), own = X.isRed(p) === (moverSide() === 'r');
  return `<p class="small"><b>${PN(p)} ${X.isRed(p) ? 'đỏ' : 'đen'}:</b> ${RULE[T]}${own ? '' : ' (Chấm đỏ là các ô quân này có thể đi tới.)'}</p>`;
}
const moveList = mv => { let s = ''; for (let i = 0; i < mv.length; i += 2) s += `<span>${i / 2 + 1}. <b>${mv[i]}</b> ${mv[i + 1] || ''}</span>`; return s; };
const engineNoteText = () => E.state === 'on' ? `Máy cờ: <b>Pikafish</b> (mạng nơ-ron NNUE), máy cờ tướng mã nguồn mở mạnh nhất. Đang dùng ${E.th} luồng tính.`
  : E.state === 'loading' ? `Đang tải máy cờ Pikafish: ${Math.round(E.pct * NET_MB / 100)}/${NET_MB} MB (chỉ tải một lần). Trong lúc chờ, máy dự phòng sẽ chơi.`
  : E.state === 'starting' || E.state === 'init' ? 'Đang khởi động Pikafish…'
  : 'Máy cờ: máy dự phòng chạy ngay trên thiết bị (nghĩ sâu khoảng 8 đến 11 nước). Mở ứng dụng từ địa chỉ GitHub Pages để dùng Pikafish mạnh hơn nhiều.';
const engineNote = () => `<p class="small engNote">${engineNoteText()}</p>`;
function anaHTML() {
  const a = S.ana, i = RT.ana;
  if (!X.legal(a.b, a.turn).length) return `<p><b>${a.turn === 'r' ? 'Đỏ' : 'Đen'} đã bị chiếu hết.</b></p>`;
  if (!i) return '<p>Máy đang phân tích…</p>';
  const cpRed = a.turn === 'r' ? i.cp : -i.cp, mateRed = i.mate == null ? null : (a.turn === 'r' ? i.mate : -i.mate);
  const pct = mateRed != null ? (mateRed > 0 ? 100 : 0) : 50 + 50 * Math.tanh(cpRed / 600);
  return `<p style="font-size:20px;font-weight:800;margin-bottom:6px">${evalTxt(cpRed, mateRed)}</p>
    <div style="height:12px;border-radius:6px;background:#1e1a18;overflow:hidden;margin-bottom:10px"><div style="height:100%;width:${pct.toFixed(1)}%;background:var(--red)"></div></div>
    <p><span class="small">Diễn biến tốt nhất (độ sâu ${i.depth}):</span><br>${pvLine(a.b, i.pv, a.turn)}</p>`;
}
// Thanh điều khiển ngay dưới bàn cờ: các nút dùng khi đang chơi và lời nhắn mới nhất
function dockHTML() {
  if (S.mode === 'play') {
    const g = S.play;
    return `<div class="row">
        <button class="b pri" data-a="hint" ${g.turn !== ME() || busy ? 'disabled' : ''}>Gợi ý</button>
        <button class="b" data-a="undo" ${!undoBack(g) || busy ? 'disabled' : ''}>Đi lại</button>
        <button class="b" data-a="new" ${busy ? 'disabled' : ''}>Ván mới</button>
      </div>${msgBox(g.msg)}`;
  }
  if (S.mode === 'ana') {
    const a = S.ana;
    return `<div class="msg hint" id="anaOut">${anaHTML()}</div>
      <div class="row">
        <button class="b pri" data-a="anaplay" ${RT.ana && RT.ana.pv ? '' : 'disabled'}>Đi nước máy chọn</button>
        <button class="b" data-a="anaback" ${a.stack.length ? '' : 'disabled'}>Lùi lại</button>
        <button class="b" data-a="anareset">${a.fen ? 'Về thế đã xếp' : 'Thế ban đầu'}</button>
      </div>`;
  }
  if (S.mode === 'open') {
    const o = OPEN[S.open.k], st = S.open.step;
    let bb = X.parse(X.START), nm = '';
    for (let i = 0; i < st; i++) { const [f, t] = o.m[i]; nm = NM(bb, sq(...f), sq(...t)); bb = X.make(bb, [sq(...f), sq(...t)]); }
    return `<div class="row">
        <button class="b" data-a="o0" ${st ? '' : 'disabled'}>Về đầu</button>
        <button class="b" data-a="oprev" ${st ? '' : 'disabled'}>← Trước</button>
        <button class="b pri" data-a="onext" ${st < o.m.length ? '' : 'disabled'}>Nước sau →</button>
      </div>${msgBox(st ? ['hint', `<p><b>${o.n}: ${st % 2 ? 'Đỏ' : 'Đen'} ${nm}</b>. ${o.m[st - 1][2]}</p>`] : ['', `<p><b>${o.n}.</b> Bấm "Nước sau" để xem từng nước, kèm lời giải thích.</p>`])}`;
  }
  if (S.mode === 'puz') {
    const Z = PUZ[S.puz.k], P = S.puz;
    return `<div class="row"><button class="b pri" data-a="phint" ${P.done || busy ? 'disabled' : ''}>Gợi ý</button><button class="b" data-a="psol" ${busy ? 'disabled' : ''}>Lời giải</button><button class="b" data-a="preset" ${busy ? 'disabled' : ''}>Làm lại</button><button class="b" data-a="pnext" ${busy ? 'disabled' : ''}>Bài tiếp →</button></div>
      ${msgBox(P.msg || ['hint', `<p><b>Bài ${P.k + 1}${Z.n ? ': ' + Z.n : ''}.</b> Đỏ đi trước, chiếu hết trong ${Z.k || 1} nước.</p>`])}`;
  }
  if (S.mode === 'study') return studyDock();
  if (S.mode === 'setup') return setupDock();
  if (S.mode === 'pieces') return `<div class="row"><button class="b" data-a="reset">Đặt lại bàn tập</button></div>`;
  return '';
}
function paneHTML() {
  const b = cur();
  if (S.mode === 'play') {
    const g = S.play;
    return `<h2>Cài đặt ván cờ</h2>
      <div class="row"><label for="opp">Đối thủ</label>
        <select id="opp" ${busy ? 'disabled' : ''}><option value="ai" ${!HUMAN() ? 'selected' : ''}>Máy</option><option value="human" ${HUMAN() ? 'selected' : ''}>Người (2 người trên 1 máy)</option></select></div>
      ${HUMAN() ? '' : `<div class="row"><label for="side">Bạn cầm quân</label>
        <select id="side"><option value="r" ${S.side !== 'b' ? 'selected' : ''}>Đỏ (đi trước)</option><option value="b" ${S.side === 'b' ? 'selected' : ''}>Đen (đi sau)</option></select></div>
      <div class="row"><label for="lvl">Sức mạnh của máy</label>
        <select id="lvl">${LEVELS.map(([v, n]) => `<option value="${v}" ${S.lvl === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>`}
      <div class="row"><label for="tc">Tính giờ</label>
        <select id="tc">${Object.entries(TC).map(([k, v]) => `<option value="${k}" ${S.tc === k ? 'selected' : ''}>${v[2]}</option>`).join('')}</select></div>
      <label class="chk"><input type="checkbox" id="thr" ${S.thr ? 'checked' : ''}> Báo quân đang bị dọa (vòng cam)</label>
      ${selInfo(b)}
      ${g.moves.length ? `<h3>Các nước đã đi</h3><div class="moves">${moveList(listFromUci(g.uci, g))}</div><div class="row" style="margin-top:8px"><button class="b" data-a="toana" ${busy ? 'disabled' : ''}>Phân tích ván này</button></div>` : ''}${engineNote()}`;
  }
  if (S.mode === 'setup') return setupHTML();
  if (S.mode === 'study') return studyHTML();
  if (S.mode === 'ana') {
    const a = S.ana;
    return `<h2>Bàn phân tích</h2>
      ${selInfo(b)}
      ${a.moves.length ? `<h3>Các nước</h3><div class="moves">${moveList(listFromUci(a.uci, a))}</div>` : ''}
      <p class="small">Đi quân cho cả hai bên. Máy phân tích liên tục, mũi tên xanh là nước tốt nhất.</p>${engineNote()}`;
  }
  if (S.mode === 'pieces') {
    const L = LESSON[S.pieces.k];
    return `<h2>Cách đi của từng quân</h2>
      <div class="pieces">${'KABRCNP'.split('').map(k => `<button data-piece="${k}" class="${S.pieces.k === k ? 'on' : ''}">${X.NAME[k]} <span style="font-family:Noto Serif SC,serif">${HAN[k]}</span></button>`).join('')}</div>
      <h3>${PN(S.pieces.k)}</h3><p>${RULE[S.pieces.k]}</p>
      <div class="msg hint"><p>${L.note}</p></div>
      <p class="small">Chấm xanh là ô quân đang chọn đi được. Bấm vào chấm để đi thử, bấm quân khác để xem quân đó.</p>`;
  }
  if (S.mode === 'open') {
    const o = OPEN[S.open.k], st = S.open.step;
    let bb = X.parse(X.START);
    const names = o.m.map(([f, t]) => { const n = NM(bb, sq(...f), sq(...t)); bb = X.make(bb, [sq(...f), sq(...t)]); return n; });
    return `<h2>Khai cuộc</h2>
      <div class="list">${OPEN.map((x, i) => `<button data-open="${i}" class="${S.open.k === i ? 'on' : ''}">${x.n}<small>${x.d}</small></button>`).join('')}</div>
      <div class="steps">${names.map((n, i) => `<button data-step="${i + 1}" class="${st === i + 1 ? 'on' : ''}">${i % 2 ? 'Đen' : 'Đỏ'} ${n}</button>`).join('')}</div>
      ${st === o.m.length ? '<div class="row"><button class="b" data-a="opana">Phân tích tiếp thế cờ này</button></div>' : ''}`;
  }
  const Z = PUZ[S.puz.k], P = S.puz;
  const LV = [[1, 'Dễ: chiếu hết 1 nước'], [2, 'Vừa: chiếu hết 2 nước'], [3, 'Khó: chiếu hết 3 nước'], [4, 'Rất khó: 4 nước trở lên']];
  const grp = LV.map(([k, t]) => {
    const items = PUZ.map((x, i) => [x, i]).filter(([x]) => Math.min(4, x.k || 1) === k);
    return items.length ? `<h3>${t}</h3><div class="plist">${items.map(([x, i]) => `<button data-puz="${i}" class="${P.k === i ? 'on' : ''}">${P.solved[i] ? '✓ ' : ''}${i + 1}</button>`).join('')}</div>` : '';
  }).join('');
  const done = Object.keys(P.solved).length;
  return `<h2>Bài tập chiếu hết</h2>
    <p class="small">Đã giải ${done}/${PUZ.length} bài. Đỏ đi trước; Đen do máy cầm sẽ đỡ bằng nước tốt nhất.</p>
    ${Z.d ? `<p class="small">${Z.d}</p>` : ''}${selInfo(b)}
    ${grp}`;
}
function render() {
  drawPieces(); drawClocks(); renderEngBar();
  $('dock').innerHTML = dockHTML();
  $('pane').innerHTML = paneHTML();
  for (const bt of $('tabs').children) bt.classList.toggle('on', bt.dataset.mode === S.mode);
  save();
}

/* ---------- đồng hồ ---------- */
// Thể thức tính giờ (Fischer: cộng thêm giây sau mỗi nước). Tiêu chuẩn và cờ nhanh theo giải vô địch thế giới của WXF.
const TC = {
  off: [0, 0, 'Không tính giờ'],
  wxf: [60 * 60e3, 30e3, 'Tiêu chuẩn WXF: 60 phút + 30 giây/nước'],
  rapid: [10 * 60e3, 5e3, 'Cờ nhanh WXF: 10 phút + 5 giây/nước'],
  r15: [15 * 60e3, 10e3, 'Cờ nhanh: 15 phút + 10 giây/nước'],
  b5: [5 * 60e3, 3e3, 'Cờ chớp: 5 phút + 3 giây/nước'],
  b3: [3 * 60e3, 2e3, 'Cờ chớp: 3 phút + 2 giây/nước']
};
const newClock = k => { const t = TC[k]; return t && t[0] ? { r: t[0], b: t[0], inc: t[1], run: null, at: 0, flag: null, paused: null } : null; };
const clkLeft = (c, s) => c[s] - (c.run === s ? Date.now() - c.at : 0);
function clkPress(g, mover) { // mover vừa đi xong: dừng giờ của mình, cộng giây thưởng, bấm giờ bên kia
  const c = g.clk; if (!c || c.flag) return;
  if (c.run === mover) c[mover] = clkLeft(c, mover);
  c[mover] += c.inc; c.paused = null;
  c.run = g.turn === 'over' ? null : X.opp(mover); c.at = Date.now();
}
function clkPause(g) { const c = g && g.clk; if (c && c.run) { c[c.run] = clkLeft(c, c.run); c.paused = c.run; c.run = null; } }
function clkResume(g) { const c = g && g.clk; if (c && c.paused && !c.flag && g.turn !== 'over') { c.run = c.paused; c.paused = null; c.at = Date.now(); } }
const fmtClk = ms => { ms = Math.max(0, ms); if (ms < 10e3) return (ms / 1e3).toFixed(1); const t = Math.ceil(ms / 1e3), h = (t / 3600) | 0, m = ((t % 3600) / 60) | 0, x = t % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
function drawClocks() {
  const g = S.play, c = g.clk, show = S.mode === 'play' && c;
  for (const id of ['clkTop', 'clkBot']) { const el = $(id); if (el) el.style.display = show ? '' : 'none'; }
  if (!show) return;
  const bot = FLIP() ? 'b' : 'r', top = X.opp(bot);
  const put = (id, side) => {
    const el = $(id), left = clkLeft(c, side), on = c.run === side || (c.paused === side);
    el.className = 'clk' + (on ? ' on' : '') + (left < 30e3 ? ' low' : '') + (c.flag === side ? ' flag' : '');
    el.innerHTML = `<span>${HUMAN() ? SIDE(side) : side === ME() ? 'Bạn (' + SIDE(side) + ')' : 'Máy (' + SIDE(side) + ')'}</span><b>${fmtClk(left)}</b>`;
  };
  put('clkTop', top); put('clkBot', bot);
}
function flagFall(side) {
  const g = S.play, c = g.clk;
  c[side] = 0; c.flag = side; c.run = null;
  stopAll(); busy = false; RT.preP = null; sel = null; hint = null;
  g.turn = 'over';
  const win = X.opp(side);
  g.msg = HUMAN() ? ['ok', `<p><b>${SIDE(side)} hết giờ. ${SIDE(win)} thắng ván này.</b></p>`]
    : side === ME() ? ['bad', '<p><b>Bạn đã hết giờ, thua ván này.</b> Bấm "Ván mới" để chơi tiếp.</p>'] : ['ok', '<p><b>Máy hết giờ. Bạn thắng!</b></p>'];
  render();
}
setInterval(() => {
  const g = S.play, c = g && g.clk;
  if (!c) return;
  if (S.mode !== 'play') { clkPause(g); return; }
  if (g.turn === 'over' && c.run) { clkPause(g); c.paused = null; }
  if (c.run && clkLeft(c, c.run) <= 0) return flagFall(c.run);
  drawClocks();
}, 200);
document.addEventListener('visibilitychange', () => { if (document.hidden) clkPause(S.play); else if (S.mode === 'play') clkResume(S.play); });
// Thời gian máy được nghĩ khi có đồng hồ: không vượt quá phần thời gian còn lại
// Cấp 8-10: thời gian trung bình (soft) và tối đa cho nước khó (hard); có đồng hồ thì chia theo giờ còn lại
const HARD = { '8': 6000, '9': 15000, '10': 30000 };
function aiTM(L, recap) {
  let soft = L.ms, hard = HARD[S.lvl] || L.ms * 3;
  const c = S.play.clk;
  if (c) { const left = clkLeft(c, AI()); soft = Math.max(300, Math.min(soft, left / 25 + c.inc * 0.7)); hard = Math.max(soft, Math.min(hard, left / 8 + c.inc * 0.5)); }
  return { soft, hard, recap: recap || null };
}
// Sổ khai cuộc (book.json): nước của Pikafish tính sâu trên máy tính cho các thế khai cuộc thường gặp
let BOOK = null;
function loadBook() { if (!BOOK) fetch('book.json?v=' + APP_VER).then(r => r.ok ? r.json() : null).then(b => { if (b) BOOK = b; }).catch(() => {}); }
function bookMove(b, side) {
  if (!BOOK) return null;
  const u = BOOK[toFen(b) + ' ' + (side === 'r' ? 'w' : 'b')], m = u && fromU(u);
  return m && isLegal(b, side, m) ? u : null;
}
const aiMs = L => { const c = S.play.clk; if (!c) return L.ms; return Math.max(300, Math.min(L.ms, clkLeft(c, AI()) / 25 + c.inc * 0.7)); };

/* ---------- chơi với máy ---------- */
const clampV = v => Math.max(-3000, Math.min(3000, v));
function redTurnStart() {
  const g = S.play;
  RT.preP = null; RT.pd = null;
  if (!(E.on && !HUMAN() && g.turn === ME() && S.mode === 'play')) return;
  if (!startPonder()) RT.preP = search(g.uci, { base: BASE(g), ms: 60000 }); // máy tính tiếp trong lúc bạn suy nghĩ
}
// Tính sẵn (ponder) ở Cấp 8-10: máy đoán nước bạn sẽ đi và tính trước nước đáp của nó trong lúc bạn suy nghĩ
function startPonder() {
  const g = S.play, pr = RT.pred;
  if (!E.on || HUMAN() || g.turn !== ME() || S.mode !== 'play' || !lvl().full) return false;
  if (!pr || pr.key !== g.uci.join(' ')) return false;
  const m = fromU(pr.m);
  if (!m || !isLegal(g.b, ME(), m)) return false;
  const u = g.uci.concat(pr.m), pd = { key: u.join(' '), t0: Date.now() };
  pd.p = search(u, { base: BASE(g), ms: 180000 });
  RT.pd = pd;
  return true;
}
async function getPre(b, uci) {
  // Đang tính sẵn: đánh giá thế cờ của bạn lấy từ lần tính gần nhất của máy, không dừng việc tính sẵn
  const pr = RT.pred;
  if (RT.pd && pr && pr.key === uci.join(' ')) { const m = fromU(pr.m); if (m && isLegal(b, ME(), m)) return { cp: pr.cp, m, mate: pr.mate }; }
  if (E.on) {
    if (!RT.preP) RT.preP = search(uci, { base: BASE(S.play), ms: 800 });
    if (E.job) send('stop');
    const r = await RT.preP;
    RT.preP = null;
    const m = r && fromU(r.best);
    if (m && isLegal(b, ME(), m)) return { cp: r.cp ?? 0, m, mate: r.mate };
  }
  const j = await think({ b, side: ME(), uci, g: S.play }, { ms: 800 });
  const jm = j && fromU(j.best);
  if (jm && isLegal(b, ME(), jm)) return { cp: j.cp, m: jm, mate: j.mate };
  const r = X.best(b, ME(), 2);
  return { cp: r.v, m: r.m, mate: r.v > 50000 ? 1 : null };
}
async function playMove(f, t) {
  if (HUMAN()) return humanMove(f, t);
  const g = S.play, b = g.b;
  busy = true; sel = null; hint = null;
  const oldUci = g.uci.slice(), n = NM(b, f, t);
  g.stack.push(X.enc(b)); g.moves.push(n); g.uci.push(toU([f, t]));
  g.b = X.make(b, [f, t]); g.last = [f, t];
  if (!X.legal(g.b, AI()).length) { stopAll(); g.turn = 'over'; clkPress(g, ME()); busy = false; g.msg = ['ok', `<p><b>Chiếu hết! Bạn đã thắng ván này.</b> Bấm "Ván mới" để chơi tiếp.</p>`]; render(); return; }
  g.turn = AI(); clkPress(g, ME()); RT.aiT0 = Date.now(); g.msg = ['', '<p>Máy đang nghĩ…</p>']; render();
  const pre = await getPre(b, oldUci);
  // Đánh giá nước vừa đi bằng máy ở sức mạnh cao nhất
  const L = lvl();
  // myAfter: điểm thế cờ nhìn từ phía người chơi
  let post = null, myAfter;
  if (g.turn === 'over') return;
  const only = X.legal(g.b, AI()).length === 1; // chỉ còn một nước: đi ngay
  const bk = L.full && !only && bookMove(g.b, AI()); // có trong sổ khai cuộc: đi ngay
  const pd = RT.pd; RT.pd = null;
  const hit = pd && pd.key === g.uci.join(' ') && L.full && !only && !bk; // bạn đi đúng nước máy đoán
  const tm = L.full && !only && !bk ? aiTM(L, b[t] ? U(t) : null) : null;
  if (hit && Date.now() - pd.t0 >= tm.soft) { // đã tính sẵn đủ lâu: đi luôn
    if (E.job) send('stop');
    post = await pd.p;
    if (post && post.best) post = Object.assign({}, post, { pondered: Date.now() - pd.t0 });
    else post = null;
  }
  if (!post) {
    let o = tm ? { tm } : { ms: only || bk ? 300 : 700 };
    if (hit) { const el = Date.now() - pd.t0; o = { tm: Object.assign({}, tm, { soft: Math.max(300, tm.soft - el), hard: Math.max(1000, tm.hard - el)}) }; RT.ponT = el; } // tính tiếp, phần đã tính vẫn còn trong bộ nhớ
    post = await think({ b: g.b, side: AI(), uci: g.uci, g }, o);
    if (hit && post) post = Object.assign({}, post, { pondered: RT.ponT });
  }
  if (bk) post = Object.assign({}, post, { best: bk, book: true });
  if (g.turn === 'over') return; // hết giờ trong lúc máy nghĩ
  myAfter = post && post.cp != null ? -post.cp : null;
  if (myAfter == null) { const r = X.best(g.b, AI(), 1); myAfter = -r.v; }
  const loss = clampV(pre.cp) - clampV(myAfter);
  const better = pre.m && (pre.m[0] !== f || pre.m[1] !== t);
  const bm = better ? NML(b, ...pre.m) : '';
  let coach;
  if (better && pre.mate > 0 && !(myAfter > 15000)) coach = ['bad', `<p>Bạn vừa bỏ lỡ đòn thắng: ${bm} dẫn tới chiếu hết sau ${pre.mate} nước.</p>`];
  else if (better && loss >= 200) coach = ['bad', `<p><b>Nước ${n} là nước hớ.</b> Nước tốt hơn: ${bm}. ${X.reason(b, pre.m, ME())}</p>`];
  else if (better && loss >= 70) coach = ['hint', `<p>Nước ${n} chưa chính xác. Nước tốt hơn: ${bm}.</p>`];
  else coach = ['ok', `<p>Nước ${n}: tốt!</p>`];
  coach.push(myAfter);
  if (S.play !== g) return;
  await aiMove(coach, L.full ? post : null);
}
async function aiMove(coach, ready) {
  const g = S.play, L = lvl();
  busy = true;
  let m = null;
  if (!ready) RT.aiT0 = Date.now();
  const bk = !(ready && ready.best) && L.full && bookMove(g.b, AI());
  const r = ready && ready.best ? ready : bk ? { best: bk, book: true } : await think({ b: g.b, side: AI(), uci: g.uci, g }, L.full && X.legal(g.b, AI()).length > 1 ? { tm: aiTM(L), lv: L } : { ms: L.full ? 300 : aiMs(L), lv: L });
  const secs = ((Date.now() - (RT.aiT0 || Date.now())) / 1000).toFixed(1).replace('.', ',');
  if (S.play !== g || g.turn === 'over') return; // ván mới hoặc hết giờ trong lúc máy nghĩ
  m = r && fromU(r.best);
  if (!isLegal(g.b, AI(), m)) m = null;
  if (!m) { const n = +S.lvl; m = (n === 1 ? X.best(g.b, AI(), 1, 120) : X.best(g.b, AI(), Math.min(3, n))).m; }
  const nl = NML(g.b, ...m), n = NM(g.b, ...m), cap = g.b[m[1]];
  g.stack.push(X.enc(g.b));
  g.b = X.make(g.b, m); g.last = m; g.moves.push(n); g.uci.push(toU(m)); g.turn = ME(); busy = false;
  clkPress(g, AI());
  // Nước máy đoán bạn sẽ đi (nước thứ hai trong diễn biến dự kiến), dùng để tính sẵn
  RT.pred = r && r.pv && r.pv[0] === toU(m) && r.pv[1] ? { key: g.uci.join(' '), m: r.pv[1], cp: r.cp != null ? -r.cp : 0, mate: r.mate != null ? -r.mate : null } : null;
  let txt = (coach ? coach[1] : '') + `<p>Máy đi ${nl}${cap ? ', ăn ' + PN(cap) + ' của bạn' : ''}. <span class="small">(nghĩ ${secs} giây${r && r.book ? ', theo sổ khai cuộc' : r && r.depth && r.depth < 100 && L.full ? `, tính trước ${r.depth} nước` : ''}${r && r.pondered >= 1000 ? `, đã tính sẵn ${(r.pondered / 1000).toFixed(0)} giây lúc bạn nghĩ` : ''})</span></p>`;
  let cls = coach ? coach[0] : '';
  if (coach && coach[2] != null) { const v = toRed(coach[2], ME()); txt += `<p class="small">Đánh giá: ${evalTxt(v, v > 15000 ? 20000 - v : v < -15000 ? -(20000 + v) : null)}</p>`; }
  if (!X.legal(g.b, ME()).length) { g.turn = 'over'; clkPause(g); if (g.clk) g.clk.paused = null; txt += '<p><b>Máy chiếu hết, bạn thua ván này.</b> Bấm "Đi lại" để thử cách khác.</p>'; cls = 'bad'; }
  else if (X.inCheck(g.b, ME())) { txt += '<p><b>Bạn đang bị chiếu!</b></p>'; cls = 'bad'; }
  g.msg = [cls, txt];
  render();
  redTurnStart();
}
// Hai người chơi trên một máy
function humanMove(f, t) {
  const g = S.play, b = g.b, side = g.turn, n = NML(b, f, t);
  g.stack.push(X.enc(b)); g.moves.push(NM(b, f, t)); g.uci.push(toU([f, t]));
  g.b = X.make(b, [f, t]); g.last = [f, t]; sel = null; hint = null;
  const o = X.opp(side);
  let txt = `<p>${SIDE(side)} đi ${n}.</p>`, cls = '';
  if (!X.legal(g.b, o).length) { g.turn = 'over'; clkPress(g, side); cls = 'ok'; txt += `<p><b>${X.inCheck(g.b, o) ? 'Chiếu hết!' : SIDE(o) + ' hết nước đi.'} ${SIDE(side)} thắng ván này.</b></p>`; }
  else { g.turn = o; clkPress(g, side); if (X.inCheck(g.b, o)) { cls = 'bad'; txt += `<p><b>${SIDE(o)} đang bị chiếu!</b></p>`; } txt += `<p class="small">Đến lượt ${SIDE(o)}.</p>`; }
  g.msg = [cls, txt];
  render();
}
async function showHint() {
  const g = S.play, b = g.b;
  busy = true; g.msg = ['hint', '<p>Máy đang phân tích…</p>']; render();
  let m = null, info = null;
  const me = ME();
  const p = think({ b, side: me, uci: g.uci, g }, { ms: 2000 });
  if (E.on) RT.preP = p;
  info = await p;
  m = info && fromU(info.best);
  if (!isLegal(b, me, m)) m = null;
  if (m && E.on) RT.preP = Promise.resolve(info);
  if (E.on && startPonder()) RT.preP = null; // tính sẵn lại sau khi gợi ý
  if (!m) m = X.best(b, me, 3).m;
  busy = false; hint = m; sel = null;
  let txt = `<p>Gợi ý: ${NML(b, ...m)}.</p><p>${X.reason(b, m, me)}</p>`;
  if (info && info.pv) txt += `<p class="small">${evalTxt(toRed(info.cp, me), toRed(info.mate, me))}. Diễn biến dự kiến:</p><p>${pvLine(b, info.pv, me)}</p>`;
  g.msg = ['hint', txt];
  render();
}

/* ---------- bàn phân tích ---------- */
function anaGo() {
  const a = S.ana;
  RT.ana = null; hint = null;
  if (!X.legal(a.b, a.turn).length) { stopAll(); return; }
  think({ b: a.b, side: a.turn, uci: a.uci, g: a }, { ms: E.on ? 0 : 20000, onInfo: i => {
    RT.ana = i;
    const now = Date.now();
    if (now - RT.anaT < 300) return;
    RT.anaT = now;
    anaPaint();
  } }).then(r => { if (r && S.mode === 'ana' && !E.on && S.ana.uci.join() === a.uci.join()) RT.ana = r; if (S.mode === 'ana') anaPaint(); });
}
function anaPaint() {
  if (S.mode !== 'ana') return;
  const i = RT.ana, m = i && i.pv && fromU(i.pv[0]);
  hint = m && S.ana.b[m[0]] ? m : null;
  drawPieces();
  const o = $('anaOut'); if (o) o.innerHTML = anaHTML();
  const bt = document.querySelector('[data-a="anaplay"]'); if (bt) bt.disabled = !hint;
}
function anaMove(m) {
  const a = S.ana;
  a.stack.push(X.enc(a.b)); a.moves.push(NM(a.b, ...m)); a.uci.push(toU(m));
  a.b = X.make(a.b, m); a.last = m; a.turn = X.opp(a.turn); sel = null;
  anaGo(); render();
}
function anaLoad(uciList, src) {
  const a = S.ana = newAna(src && src.fen, t0Of(src));
  for (const u of uciList) { const m = fromU(u); a.stack.push(X.enc(a.b)); a.moves.push(NM(a.b, ...m)); a.uci.push(u); a.b = X.make(a.b, m); a.last = m; a.turn = X.opp(a.turn); }
}

/* ---------- bài tập ---------- */
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function puzMove(f, t) {
  const P = S.puz, Z = PUZ[P.k], b = P.b, prevLast = P.last, u = toU([f, t]), nb = X.make(b, [f, t]), n = NML(b, f, t);
  sel = null; hint = null;
  P.b = nb; P.last = [f, t]; P.uci.push(u);
  const wrong = txt => {
    P.msg = ['bad', `<p>${txt} Thử lại nhé!</p>`]; busy = true; render();
    setTimeout(() => { if (S.puz !== P) return; P.b = b; P.uci.pop(); P.last = prevLast; busy = false; render(); }, 1600);
  };
  if (!X.legal(nb, 'b').length) {
    P.done = true; P.solved[P.k] = 1;
    P.msg = ['ok', `<p><b>Chính xác! ${n} chiếu hết.</b> Tướng đen không còn đường thoát.</p><p>Bấm "Bài tiếp" để làm bài sau.</p>`];
    return render();
  }
  if (P.left <= 1) return wrong(`${n}: ${X.inCheck(nb, 'b') ? 'có chiếu, nhưng Tướng đen vẫn thoát được.' : 'nước này chưa chiếu hết.'}`);
  busy = true; P.msg = ['', `<p>${n}. Máy (Đen) đang tìm cách đỡ…</p>`]; render();
  const ply = P.uci.length - 1;
  let reply = null;
  const onSol = Z.sol && P.uci.every((x, i) => x === Z.sol[i]);
  if (onSol && Z.sol[ply + 1]) { reply = Z.sol[ply + 1]; await sleep(700); }
  else {
    // Nước khác lời giải: nhờ máy kiểm tra xem vẫn chiếu hết kịp không
    const r = await think({ b: nb, side: 'b', uci: P.uci, g: PUZG(Z) }, { ms: E.on ? 1500 : 4000 });
    if (S.puz !== P) return;
    busy = false;
    if (r && r.best && r.mate != null && r.mate < 0 && -r.mate <= P.left - 1) reply = r.best;
    else return wrong(`${n}: chưa dẫn tới chiếu hết trong ${P.left} nước.`);
  }
  if (S.puz !== P) return;
  const m = fromU(reply);
  busy = false;
  if (!m || !isLegal(nb, 'b', m)) return wrong(`${n}: chưa đúng.`);
  const rn = NML(nb, ...m);
  P.b = X.make(nb, m); P.last = m; P.uci.push(reply); P.left -= 1;
  P.msg = ['ok', `<p><b>Đúng!</b> ${n}.</p><p>Đen đỡ: ${rn}.${X.inCheck(P.b, 'r') ? ' <b>Đen chiếu lại!</b>' : ''}</p><p>Còn <b>${P.left}</b> nước nữa để chiếu hết.</p>`];
  render();
}
async function puzHint() {
  const P = S.puz, Z = PUZ[P.k], ply = P.uci.length;
  let m = null;
  if (Z.sol && P.uci.every((x, i) => x === Z.sol[i]) && Z.sol[ply]) m = fromU(Z.sol[ply]);
  else {
    busy = true; P.msg = ['', '<p>Máy đang tìm nước tốt nhất…</p>']; render();
    const r = await think({ b: P.b, side: 'r', uci: P.uci, g: PUZG(Z) }, { ms: E.on ? 1500 : 4000 });
    busy = false;
    m = r && fromU(r.best);
    if (!isLegal(P.b, 'r', m)) m = null;
  }
  if (!m) { P.msg = ['hint', '<p>Chưa tìm được gợi ý, hãy bấm "Làm lại".</p>']; return render(); }
  // Lần đầu chỉ chỉ ra quân cần đi; bấm lần nữa mới hiện cả nước đi
  if (sel === m[0] && !hint) { hint = m; P.msg = ['hint', `<p>Nước nên đi: ${NML(P.b, ...m)}.</p>`]; }
  else { sel = m[0]; hint = null; P.msg = ['hint', `<p>Gợi ý: hãy đi quân <b>${PN(P.b[m[0]])}</b> đang được chọn. Bấm "Gợi ý" lần nữa để xem cả nước đi.</p>`]; }
  render();
}

/* ---------- cờ thế (luyện giải thế với máy hướng dẫn) ---------- */
const newStudy = (fen, t0, name, goal, idx, me = t0) => ({ idx, name, goal, fen, t0, me, b: X.parse(fen), turn: t0, uci: [], stack: [], moves: [], last: null, msg: null, v0: null, done: null, rep: {} });
const GOALTXT = { win: 'thắng (chiếu hết)', draw: 'giữ hòa', lose: 'cầm cự lâu nhất' };
const evalMine = r => r ? (r.mate != null ? (r.mate > 0 ? 20000 - r.mate : -20000 - r.mate) : r.cp) : 0;
function verdictTxt(r, me) {
  if (!r) return '';
  if (r.mate != null) return r.mate > 0 ? `${SIDE(me)} thắng: chiếu hết sau ${r.mate} nước` : `${SIDE(me)} thua: bị chiếu hết sau ${-r.mate} nước`;
  const v = r.cp;
  if (Math.abs(v) <= 60) return `Thế hòa (đánh giá ${evalTxt(toRed(v, me), null)})`;
  return v > 0 ? `${SIDE(me)} ưu thế (${evalTxt(toRed(v, me), null)})` : `${SIDE(me)} bất lợi (${evalTxt(toRed(v, me), null)})`;
}
function studyPonder() {
  const st = S.study;
  RT.stPre = !st.done && st.turn === st.me && S.mode === 'study' ? think({ b: st.b, side: st.me, uci: st.uci, g: st }, { ms: E.on ? 2500 : 3000 }) : null;
}
const seeTxt = (t, x) => `<details><summary>${t}</summary><p>${x}.</p></details>`;
const goalOf = r => r && r.mate != null ? (r.mate > 0 ? 'win' : 'lose') : r && r.cp > 250 ? 'win' : r && r.cp < -250 ? 'lose' : 'draw';
async function studyStart() {
  const st = S.study, me = st.me, op = X.opp(me);
  busy = true; RT.stPre = null; sel = null; hint = null;
  if (st.turn !== me) {
    // Máy cầm bên đi trước: máy đi nước đầu, rồi tới lượt bạn
    st.msg = ['', `<p>Máy (${SIDE(op)}) đi trước, đang tính nước…</p>`]; render();
    const r = await think({ b: st.b, side: op, uci: st.uci, g: st }, { ms: E.on ? 3000 : 4000 });
    if (S.study !== st) return;
    const v = r && { mate: r.mate != null ? -r.mate : null, cp: -(r.cp || 0) }; // đổi sang góc nhìn của bạn
    st.v0 = v; if (!st.goal) st.goal = goalOf(v);
    const m = r && fromU(r.best);
    if (!m || !isLegal(st.b, op, m)) { busy = false; st.msg = ['bad', '<p>Máy chưa tìm được nước đi. Bấm "Làm lại".</p>']; return render(); }
    const rn = NML(st.b, ...m);
    st.stack.push(X.enc(st.b)); st.moves.push(NM(st.b, ...m)); st.uci.push(r.best);
    st.b = X.make(st.b, m); st.last = m; st.turn = me; busy = false;
    let txt = `<p>Máy (${SIDE(op)}) đi trước: <b>${rn}</b>.${X.inCheck(st.b, me) ? ' <b>Bạn đang bị chiếu!</b>' : ''} Mục tiêu của bạn: <b>${GOALTXT[st.goal]}</b>.</p>${seeTxt('Xem máy đánh giá', verdictTxt(v, me))}`, cls = 'hint';
    if (!X.legal(st.b, me).length) { studyEnd(st, 'CHIẾU HẾT!', 'Máy thắng', st.b.indexOf(me === 'r' ? 'K' : 'k')); txt += '<p><b>Bạn bị chiếu hết.</b></p>'; cls = 'bad'; }
    st.msg = [cls, txt]; render(); return studyPonder();
  }
  st.msg = ['', '<p>Máy đang đánh giá thế cờ…</p>']; render();
  const r = await think({ b: st.b, side: me, uci: st.uci, g: st }, { ms: E.on ? 3000 : 4000 });
  if (S.study !== st) return;
  busy = false; st.v0 = r;
  if (!st.goal) st.goal = goalOf(r);
  st.msg = ['hint', `<p>Mục tiêu của bạn (cầm ${SIDE(me)}): <b>${GOALTXT[st.goal]}</b>. Máy cầm ${SIDE(op)} chống trả bằng nước tốt nhất.</p>${seeTxt('Xem máy đánh giá', verdictTxt(r, me))}`];
  render(); RT.stPre = Promise.resolve(r);
}
function studyEnd(st, title, who, k) { st.done = { title, who, k }; st.turn = 'over'; RT.stPre = null; if (who.startsWith('Bạn đã') && st.idx != null) S.stSolved[st.idx] = 1; }
// Hòa khi lặp lại thế cờ 3 lần hoặc cả hai bên không còn quân tấn công
function drawCheck(st) {
  const key = X.enc(st.b) + st.turn; st.rep[key] = (st.rep[key] || 0) + 1;
  if (st.rep[key] >= 3) return 'lặp lại thế cờ 3 lần';
  if (!st.b.some(p => p && 'RNCP'.includes(p.toUpperCase()))) return 'hai bên không còn quân tấn công';
  return null;
}
async function studyMove(f, t) {
  const st = S.study, b = st.b, me = st.me, op = X.opp(me), n = NML(b, f, t);
  busy = true; sel = null; hint = null; render();
  let pre = null;
  if (RT.stPre) { if (E.on && E.job) send('stop'); pre = await RT.stPre; RT.stPre = null; }
  if (S.study !== st) return;
  st.stack.push(X.enc(b)); st.moves.push(NM(b, f, t)); st.uci.push(toU([f, t]));
  st.b = X.make(b, [f, t]); st.last = [f, t]; st.turn = op;
  if (!X.legal(st.b, op).length) {
    const mate = X.inCheck(st.b, op);
    studyEnd(st, mate ? 'CHIẾU HẾT!' : 'HẾT NƯỚC ĐI!', 'Bạn đã giải xong thế cờ!', st.b.indexOf(op === 'r' ? 'K' : 'k'));
    st.msg = ['ok', `<p><b>${n}: ${mate ? 'chiếu hết' : 'đối phương hết nước đi'}! Bạn đã giải xong thế cờ.</b></p>`]; busy = false; return render();
  }
  const dr = drawCheck(st);
  if (dr) { studyEnd(st, 'HÒA', st.goal === 'draw' ? 'Bạn đã giữ hòa thành công!' : 'Chưa thắng được'); st.msg = [st.goal === 'draw' ? 'ok' : 'bad', `<p><b>Hòa</b> do ${dr}.</p>`]; busy = false; return render(); }
  st.msg = ['', `<p>${n}. Máy đang kiểm tra và tìm nước đáp…</p>`]; render();
  const post = await think({ b: st.b, side: op, uci: st.uci, g: st }, { ms: E.on ? 1800 : 3000 });
  if (S.study !== st) return;
  const before = evalMine(pre), after = -evalMine(post);
  let note = '', cls = 'ok', rv = '';
  const better = pre && pre.best && pre.best !== toU([f, t]) ? fromU(pre.best) : null;
  const bm = better && isLegal(b, me, better) ? NML(b, ...better) : '';
  if (st.goal === 'win') {
    if (before > 15000 && after <= 15000) { cls = 'bad'; note = '<b>Nước này làm mất thắng.</b> Bấm "Đi lại" để thử lại.'; rv = bm && seeTxt('Xem nước đúng', bm); }
    else if (before > 15000) note = `Đúng hướng! Vẫn chiếu hết được sau ${20000 - after} nước.`;
    else if (after < before - 150) { cls = 'hint'; note = 'Nước này chưa tốt.'; rv = bm && seeTxt('Xem nước nên đi', bm); }
    else note = 'Nước đi tốt.';
  } else if (st.goal === 'draw') {
    if (before > -150 && after < -150) { cls = 'bad'; note = '<b>Nước này để thua.</b> Bấm "Đi lại" để thử lại.'; rv = bm && seeTxt('Xem nước giữ hòa', bm); }
    else note = 'Vẫn giữ được thế hòa.';
  } else if (after < before - 150 && bm) { note = 'Có nước cầm cự tốt hơn.'; rv = seeTxt('Xem nước đó', bm); } else note = 'Cầm cự tốt.';
  // Máy đi đáp
  const m = post && fromU(post.best);
  if (!m || !isLegal(st.b, op, m)) { busy = false; st.msg = [cls, `<p>${n}. ${note}</p>${rv || ''}`]; render(); return; }
  await sleep(450);
  if (S.study !== st) return;
  const rn = NML(st.b, ...m);
  st.stack.push(X.enc(st.b)); st.moves.push(NM(st.b, ...m)); st.uci.push(post.best);
  st.b = X.make(st.b, m); st.last = m; st.turn = me; busy = false;
  let txt = `<p>${n}. ${note}</p>${rv || ''}<p>Máy đáp: ${rn}.${X.inCheck(st.b, me) ? ' <b>Bạn đang bị chiếu!</b>' : ''}</p>`;
  if (!X.legal(st.b, me).length) { studyEnd(st, 'CHIẾU HẾT!', 'Máy thắng', st.b.indexOf(me === 'r' ? 'K' : 'k')); txt += '<p><b>Bạn bị chiếu hết.</b> Bấm "Đi lại" hoặc "Làm lại".</p>'; cls = 'bad'; }
  else {
    const d2 = drawCheck(st);
    if (d2) { studyEnd(st, 'HÒA', st.goal === 'draw' ? 'Bạn đã giữ hòa thành công!' : 'Chưa thắng được'); txt += `<p><b>Hòa</b> do ${d2}.</p>`; cls = st.goal === 'draw' ? 'ok' : 'bad'; }
    else if (st.goal === 'draw' && st.moves.length >= 40 && after > -150) { studyEnd(st, 'HÒA', 'Bạn đã giữ hòa thành công!'); txt += '<p><b>Bạn đã cầm hòa 20 nước, máy công nhận thế hòa.</b></p>'; cls = 'ok'; }
  }
  st.msg = [cls, txt];
  render(); studyPonder();
}
async function studyHint(line) {
  const st = S.study;
  busy = true; st.msg = ['', '<p>Máy đang tìm nước tốt nhất…</p>']; render();
  let r = RT.stPre ? await RT.stPre : null;
  if (!r || !r.best) r = await think({ b: st.b, side: st.me, uci: st.uci, g: st }, { ms: 2000 });
  if (S.study !== st) return;
  busy = false; RT.stPre = Promise.resolve(r);
  const m = r && fromU(r.best);
  if (!m || !isLegal(st.b, st.me, m)) { st.msg = ['hint', '<p>Chưa tìm được gợi ý.</p>']; return render(); }
  hint = m;
  st.msg = ['hint', `<p>Nước tốt nhất: ${NML(st.b, ...m)}. ${verdictTxt(r, st.me)}.</p>${line && r.pv ? `<p class="small">Diễn biến dự kiến:</p><p>${pvLine(st.b, r.pv, st.me, 16)}</p>` : ''}`];
  render();
}
function studyDock() {
  const st = S.study;
  if (STED()) {
    const U2 = S.sted, han = HANMODE();
    const chip = p => `<button data-pick="${p}" class="pk ${U2.pick === p ? 'on' : ''}" style="color:${X.isRed(p) ? '#b3221b' : '#1e1a18'}" title="${PN(p)}">${han ? HAN[p] : X.NAME[p.toUpperCase()]}</button>`;
    const opt = (v, cur, t) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${t}</option>`;
    return `<div class="pal">${'KABNRCP'.split('').map(chip).join('')}</div>
    <div class="pal">${'kabnrcp'.split('').map(chip).join('')}<button data-pick="x" class="pk ${U2.pick === 'x' ? 'on' : ''}" style="font-size:13px;color:#7d1a17;font-family:Be Vietnam Pro,sans-serif">Xóa</button></div>
    <div class="row two"><label for="stMe">Bạn cầm</label><select id="stMe">${opt('r', U2.me, 'Đỏ')}${opt('b', U2.me, 'Đen (Xanh)')}</select>
      <label for="stTurn">Đi trước</label><select id="stTurn">${opt('r', U2.turn, 'Đỏ')}${opt('b', U2.turn, 'Đen')}</select></div>
    <div class="row"><button class="b pri" data-a="ste-go">Bắt đầu luyện</button><button class="b" data-a="ste-empty">Bàn trắng</button>${st ? '<button class="b" data-a="ste-back">Thế đang luyện</button>' : ''}</div>
    ${msgBox(U2.msg)}`;
  }
  return `<div class="row"><button class="b pri" data-a="sthint" ${busy || st.done ? 'disabled' : ''}>Gợi ý</button><button class="b" data-a="stline" ${busy || st.done ? 'disabled' : ''}>Lời giải</button><button class="b" data-a="stundo" ${busy || !st.stack.length ? 'disabled' : ''}>Đi lại</button><button class="b" data-a="streset" ${busy ? 'disabled' : ''}>Làm lại</button><button class="b" data-a="ste-new" ${busy ? 'disabled' : ''}>Xếp thế mới</button></div>
    <p class="small" style="margin:0"><b>${st.idx != null ? (st.idx + 1) + '. ' : ''}${st.name}</b> · Bạn cầm ${SIDE(st.me)}${st.t0 === st.me ? ', đi trước' : ', máy đi trước'}${st.goal ? ' · Mục tiêu: ' + GOALTXT[st.goal] : ''}</p>
    ${msgBox(st.msg)}`;
}
function studyHTML() {
  const st = S.study;
  const grp = (goal, title) => `<h3>${title}</h3><div class="list">${STUDY.map((x, i) => [x, i]).filter(([x]) => x.g === goal).map(([x, i]) => `<button data-study="${i}" class="${st && st.idx === i ? 'on' : ''}">${S.stSolved[i] ? '✓ ' : ''}${i + 1}. ${x.n}</button>`).join('')}</div>`;
  const lists = `<details ${STED() ? '' : 'open'}><summary>Thế cờ có sẵn (${STUDY.length} thế)</summary>${grp('win', 'Thế thắng: hãy chiếu hết')}${grp('draw', 'Thế hòa: hãy giữ hòa')}</details>`;
  if (STED()) return `<h2>Cờ thế</h2>
    <p class="small">Chọn quân ở thanh dưới bàn cờ rồi bấm vào ô để đặt; bấm lại vào quân trên bàn (hoặc chọn "Xóa") để bỏ. Chọn bên bạn cầm, bấm <b>Bắt đầu luyện</b>: máy cầm bên còn lại và chỉ ra khi bạn đi hỏng.</p>
    ${st ? '<div class="row"><button class="b" data-a="ste-cur">Chép thế đang luyện để sửa</button></div>' : ''}
    ${lists}`;
  return `<h2>Cờ thế</h2>
    ${st.moves.length ? `<h3>Các nước</h3><div class="moves">${moveList(listFromUci(st.uci, st))}</div>` : ''}
    ${lists}
    <p class="small" style="margin-top:12px">Máy chống trả từng nước bằng nước tốt nhất, báo ngay khi bạn đi hỏng. "Gợi ý" chỉ quân cần đi, "Lời giải" cho xem diễn biến tốt nhất.</p>`;
}
function studyEdit(a) {
  const U2 = S.sted, st = S.study;
  U2.msg = null; stopAll(); RT.stPre = null; sel = null; hint = null;
  if (a === 'ste-new') { U2.on = true; U2.b = kingsOnly(); }
  else if (a === 'ste-empty') U2.b = kingsOnly();
  else if (a === 'ste-cur' && st) { U2.b = st.b.slice(); U2.me = st.me; if (st.turn !== 'over') U2.turn = st.turn; }
  else if (a === 'ste-back' && st) { U2.on = false; render(); if (!st.done && !busy) { if (!st.v0 || st.turn !== st.me) studyStart(); else studyPonder(); } return; }
  else if (a === 'ste-go') {
    const err = checkPos(U2.b, U2.turn) || (U2.b.some(p => p && 'RNCP'.includes(p.toUpperCase())) ? null : 'Hãy đặt thêm ít nhất một quân tấn công (Xe, Mã, Pháo hoặc Tốt).');
    if (err) { U2.msg = ['bad', `<p>${err}</p>`]; return render(); }
    S.study = newStudy(toFen(U2.b), U2.turn, 'Thế cờ tự xếp', null, null, U2.me);
    U2.on = false; render(); return void studyStart();
  }
  render();
}

/* ---------- xếp quân ---------- */
const LIMIT = { K: 1, A: 2, B: 2, N: 2, R: 2, C: 2, P: 5 };
// Ô hợp lệ cho từng loại quân (Tướng, Sĩ trong cung; Tượng không qua sông; Tốt không lùi)
function canStand(p, i) {
  const red = X.isRed(p), T = p.toUpperCase();
  let r = (i / 9) | 0; const c = i % 9;
  if (!red) r = 9 - r; // quy về phía Đỏ
  if (T === 'K') return r >= 7 && c >= 3 && c <= 5;
  if (T === 'A') return (r === 7 || r === 9) ? (c === 3 || c === 5) : r === 8 && c === 4;
  if (T === 'B') return [[5, 2], [5, 6], [7, 0], [7, 4], [7, 8], [9, 2], [9, 6]].some(([a, b]) => a === r && b === c);
  if (T === 'P') return r <= 4 || ((r === 5 || r === 6) && c % 2 === 0);
  return true;
}
const countOf = (b, p) => b.filter(x => x === p).length;
function checkPos(b, turn) {
  for (const p of 'KABNRCPkabnrcp') if (countOf(b, p) > LIMIT[p.toUpperCase()]) return `Quá nhiều ${PN(p)} ${X.isRed(p) ? 'đỏ' : 'đen'}.`;
  if (countOf(b, 'K') !== 1 || countOf(b, 'k') !== 1) return 'Mỗi bên phải có đúng một Tướng.';
  for (let i = 0; i < 90; i++) if (b[i] && !canStand(b[i], i)) return `${PN(b[i])} ${X.isRed(b[i]) ? 'đỏ' : 'đen'} đứng ở ô không hợp lệ.`;
  const o = X.opp(turn);
  if (X.inCheck(b, o)) return `${SIDE(o)} đang bị chiếu (hoặc hai Tướng đối mặt) mà lại không tới lượt đi. Hãy sửa thế cờ hoặc đổi bên đi tiếp.`;
  if (!X.legal(b, turn).length) return `${SIDE(turn)} không còn nước đi nào (đã bị chiếu hết hoặc hết nước).`;
  return null;
}
function setupTap(i, U2 = S.setup) {
  const b = U2.b.slice(), pk = U2.pick, p = b[i];
  U2.msg = null;
  if (pk === 'x' || p === pk) b[i] = '';
  else {
    if (!canStand(pk, i)) { U2.msg = ['bad', `<p>${PN(pk)} ${X.isRed(pk) ? 'đỏ' : 'đen'} không đứng được ở ô này.</p>`]; return render(); }
    if (pk.toUpperCase() === 'K') { const k = b.indexOf(pk); if (k >= 0) b[k] = ''; } // Tướng: chuyển chỗ
    else if (countOf(b, pk) >= LIMIT[pk.toUpperCase()]) { U2.msg = ['bad', `<p>Đã đủ ${LIMIT[pk.toUpperCase()]} quân ${PN(pk)} ${X.isRed(pk) ? 'đỏ' : 'đen'}. Bấm vào quân đó trên bàn để bỏ bớt.</p>`]; return render(); }
    b[i] = pk;
  }
  U2.b = b; render();
}
function setupAction(a) {
  const U2 = S.setup;
  U2.msg = null;
  if (a === 'su-empty') U2.b = kingsOnly();
  else if (a === 'su-start') { U2.b = X.parse(X.START); U2.turn = 'r'; }
  else if (a === 'su-play') { U2.b = S.play.b.slice(); U2.turn = S.play.turn === 'b' ? 'b' : 'r'; }
  else if (a === 'su-ana') { U2.b = S.ana.b.slice(); U2.turn = S.ana.turn; }
  else {
    const err = checkPos(U2.b, U2.turn);
    if (err) { U2.msg = ['bad', `<p>${err}</p>`]; return render(); }
    const fen = toFen(U2.b), t0 = U2.turn;
    stopAll(); RT.preP = null; sel = null; hint = null;
    if (a === 'su-anal') { S.ana = newAna(fen, t0); return setMode('ana'); }
    if (a === 'su-study') { S.study = newStudy(fen, t0, 'Thế cờ tự xếp', null, null); S.sted.on = false; if (S.mode === 'study') return studyStart(); return setMode('study'); }
    const me = a === 'su-red' ? 'r' : a === 'su-black' ? 'b' : t0, opp = a === 'su-human' ? 'human' : 'ai';
    S.opp = opp; if (opp === 'ai') S.side = me;
    S.play = newPlay(me, opp, fen, t0);
    return setMode('play');
  }
  render();
}
function setupDock() {
  const U2 = S.setup, han = HANMODE();
  const chip = p => `<button data-pick="${p}" class="pk ${U2.pick === p ? 'on' : ''}" style="color:${X.isRed(p) ? '#b3221b' : '#1e1a18'}" title="${PN(p)}">${han ? HAN[p] : X.NAME[p.toUpperCase()]}</button>`;
  return `<div class="pal">${'KABNRCP'.split('').map(chip).join('')}</div>
    <div class="pal">${'kabnrcp'.split('').map(chip).join('')}<button data-pick="x" class="pk ${U2.pick === 'x' ? 'on' : ''}" style="font-size:13px;color:#7d1a17;font-family:Be Vietnam Pro,sans-serif">Xóa</button></div>
    <div class="row"><label for="stm">Bên đi tiếp</label>
      <select id="stm"><option value="r" ${U2.turn === 'r' ? 'selected' : ''}>Đỏ</option><option value="b" ${U2.turn === 'b' ? 'selected' : ''}>Đen</option></select>
      <button class="b" data-a="su-empty">Bàn trống</button><button class="b" data-a="su-start">Thế ban đầu</button></div>
    ${msgBox(U2.msg)}`;
}
function setupHTML() {
  return `<h2>Xếp quân</h2>
    <h3>Dùng thế cờ này để</h3>
    <div class="row">
      <button class="b pri" data-a="su-anal">Phân tích</button>
      <button class="b" data-a="su-red">Chơi với máy, tôi cầm Đỏ</button>
      <button class="b" data-a="su-black">Chơi với máy, tôi cầm Đen</button>
      <button class="b" data-a="su-human">Hai người chơi tiếp</button>
      <button class="b" data-a="su-study">Luyện giải thế (Cờ thế)</button>
    </div>
    <h3>Lấy thế cờ từ</h3>
    <div class="row">
      <button class="b" data-a="su-play">Ván đang chơi</button>
      <button class="b" data-a="su-ana">Bàn phân tích</button>
    </div>
    <p class="small">Chọn một quân ở thanh dưới bàn cờ rồi bấm vào ô trên bàn để đặt. Bấm lại vào quân cùng loại trên bàn (hoặc dùng "Xóa") để bỏ quân đó.</p>`;
}

/* ---------- thao tác ---------- */
function tap(i) {
  if (S.mode === 'setup') return setupTap(i);
  if (STED()) return setupTap(i, S.sted);
  if (busy || S.mode === 'open') return;
  if (S.mode === 'play' && S.play.turn !== ME()) return;
  if (S.mode === 'study' && (!S.study || S.study.done || S.study.turn !== S.study.me)) return;
  if (S.mode === 'puz' && (S.puz.done || busy)) return;
  const b = cur(), p = b[i], side = moverSide();
  if (sel != null && b[sel] && X.isRed(b[sel]) === (side === 'r')) {
    const m = selMoves(b).find(x => x[1] === i);
    if (m) {
      if (S.mode === 'play') return void playMove(sel, i);
      if (S.mode === 'study') return void studyMove(sel, i);
      if (S.mode === 'puz') return puzMove(sel, i);
      if (S.mode === 'ana') return anaMove(m);
      S.pieces.b = X.make(b, m); S.pieces.last = m; sel = i; return render();
    }
  }
  const canView = S.mode === 'play' || S.mode === 'ana' || S.mode === 'study';
  if (p && (X.isRed(p) === (side === 'r') || canView)) sel = sel === i ? null : i; else sel = null;
  render();
}
// Số nước lùi lại khi bấm "Đi lại" (0 = không lùi được)
const sideAt = (g, i) => i % 2 === 0 ? t0Of(g) : X.opp(t0Of(g));
function undoBack(g) {
  const n = g.moves.length;
  if (!n || g.stack.length < n) return 0;
  if (g.opp === 'human') return 1;
  for (let i = n - 1; i >= 0; i--) if (sideAt(g, i) === ME()) return n - i;
  return 0;
}
function newGame() {
  stopAll(); busy = false; RT.preP = null;
  S.play = newPlay(S.side === 'b' ? 'b' : 'r', S.opp === 'human' ? 'human' : 'ai'); sel = null; hint = null;
  S.play.clk = newClock(S.tc);

  render();
  if (S.mode !== 'play') return;
  if (S.play.turn === AI()) aiMove(null, null); else redTurnStart();
}
function setMode(m) {
  if (S.mode === m) return;
  if (S.mode === 'ana' || S.mode === 'play' || S.mode === 'study') stopAll();
  RT.stPre = null;
  RT.preP = null;
  S.mode = m; sel = null; hint = null;
  if (m === 'pieces') sel = sq(...LESSON[S.pieces.k].sel);
  if (m === 'ana') anaGo();
  render();
  if (m === 'study' && !STED() && !S.study.done && !busy) { if (!S.study.v0 || S.study.turn !== S.study.me) studyStart(); else studyPonder(); }
  if (m === 'play') { clkResume(S.play); if (S.play.turn === AI()) aiMove(null, null); else redTurnStart(); }
}

$('sv').addEventListener('click', e => {
  const sv = $('sv'), pt = sv.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  const q = pt.matrixTransform(sv.getScreenCTM().inverse());
  const c = Math.floor(q.x / 100), r = Math.floor(q.y / 100);
  if (r >= 0 && r < 10 && c >= 0 && c < 9) tap(FLIP() ? 89 - (r * 9 + c) : r * 9 + c);
});
$('tabs').addEventListener('click', e => { const m = e.target.closest('[data-mode]'); if (m && !busy) setMode(m.dataset.mode); });
document.querySelector('.seg').addEventListener('click', e => { const m = e.target.closest('[data-lab]'); if (m) { S.lab = m.dataset.lab; drawGrid(); render(); if (S.mode === 'ana') anaPaint(); } });
const onPD = (ev, fn) => { $('pane').addEventListener(ev, fn); $('dock').addEventListener(ev, fn); };
onPD('change', e => {
  if (e.target.id === 'lvl') { S.lvl = e.target.value; save(); }
  if (e.target.id === 'tc') {
    S.tc = e.target.value;
    const g = S.play;
    if (!busy && (!g.moves.length || g.turn === 'over')) return newGame();
    g.msg = ['hint', `<p>Bấm <b>Ván mới</b> để bắt đầu ván với thể thức: ${TC[S.tc][2]}.</p>`]; render(); return;
  }
  if (e.target.id === 'stMe') { S.sted.me = e.target.value; S.sted.msg = null; render(); return; }
  if (e.target.id === 'stTurn') { S.sted.turn = e.target.value; S.sted.msg = null; render(); return; }
  if (e.target.id === 'stm') { S.setup.turn = e.target.value; S.setup.msg = null; render(); return; }
  if (e.target.id === 'opp') {
    S.opp = e.target.value;
    const g = S.play;
    if (busy) return;
    stopAll(); RT.preP = null;
    g.opp = S.opp; sel = null; hint = null;
    if (g.opp === 'ai') g.me = g.turn === 'over' ? (S.side === 'b' ? 'b' : 'r') : g.turn; // đang chơi dở: bạn cầm bên đang tới lượt
    g.msg = ['', g.opp === 'human' ? playIntro(g.me, 'human') : `<p>Chơi tiếp với máy. Bạn cầm quân <b>${SIDE(ME())}</b>.</p>`];
    if (g.opp === 'ai' && !g.stack.length) { S.side = g.me; }
    render();
    if (g.opp === 'ai' && g.turn === ME()) redTurnStart();
    return;
  }
  if (e.target.id === 'side') {
    S.side = e.target.value;
    const g = S.play;
    if (g.me === S.side) { save(); return; }
    // Ván chưa đi hoặc đã kết thúc: đổi bên ngay; đang chơi dở thì chờ bấm "Ván mới"
    if (busy || (undoBack(g) && g.turn !== 'over')) { g.msg = ['hint', `<p>Bấm <b>Ván mới</b> để bắt đầu ván cầm quân ${SIDE(S.side)}.</p>`]; render(); return; }
    newGame();
  }
  if (e.target.id === 'thr') { S.thr = e.target.checked; render(); }
});
onPD('click', e => {
  const el = e.target.closest('button'); if (!el || el.disabled) return;
  const d = el.dataset, g = S.play, a = S.ana;
  if (d.a === 'new') return newGame();
  else if (d.a === 'undo') {
    stopAll();
    // Lùi về trước nước gần nhất của người chơi (Đỏ đi các nước chẵn, Đen các nước lẻ)
    const back = undoBack(g);
    if (!back) return;
    const n = g.moves.length;
    g.b = X.dec(g.stack[n - back]); g.stack.splice(-back); g.moves.splice(-back); g.uci.splice(-back); g.turn = sideAt(g, n - back); g.last = null; sel = null; hint = null;
    if (g.clk && !g.clk.flag) { clkPause(g); g.clk.paused = null; if (g.moves.length) { g.clk.run = g.turn; g.clk.at = Date.now(); } }
    g.msg = ['', '<p>Đã đi lại. Hãy thử một nước khác.</p>'];
    redTurnStart();
  }
  else if (d.a === 'hint') return void showHint();
  else if (d.a === 'toana') { anaLoad(g.uci, g); return setMode('ana'); }
  else if (d.a === 'opana') { const o = OPEN[S.open.k]; anaLoad(o.m.map(([f, t]) => toU([sq(...f), sq(...t)]))); return setMode('ana'); }
  else if (d.a === 'anaplay') { if (hint) return anaMove(hint); return; }
  else if (d.a === 'anaback') {
    if (!a.stack.length) return;
    a.b = X.dec(a.stack.pop()); a.moves.pop(); a.uci.pop(); a.turn = X.opp(a.turn); a.last = null; sel = null; anaGo();
  }
  else if (d.a === 'anareset') { S.ana = newAna(a.fen, t0Of(a)); sel = null; anaGo(); }
  else if (d.pick) (STED() ? S.sted : S.setup).pick = d.pick;
  else if (d.a && d.a.startsWith('ste-')) return studyEdit(d.a);
  else if (d.study) { stopAll(); const x = STUDY[+d.study]; S.study = newStudy(x.f, 'r', x.n, x.g, +d.study); S.sted.on = false; sel = null; hint = null; render(); return void studyStart(); }
  else if (d.a === 'sthint') return void studyHint(false);
  else if (d.a === 'stline') return void studyHint(true);
  else if (d.a === 'streset') { stopAll(); const o = S.study; S.study = newStudy(o.fen, o.t0, o.name, o.goal, o.idx, o.me); S.study.v0 = o.v0; sel = null; hint = null; S.study.msg = o.v0 ? ['hint', `<p>Làm lại từ đầu.</p>${seeTxt('Xem máy đánh giá', verdictTxt(o.v0, o.me))}`] : null; render(); return void (o.v0 && o.t0 === o.me ? studyPonder() : studyStart()); }
  else if (d.a === 'stundo') {
    stopAll(); const st = S.study;
    // lùi về trước nước gần nhất của người chơi
    let back = 0; for (let i = st.moves.length - 1; i >= 0; i--) { if (sideAt(st, i) === st.me) { back = st.moves.length - i; break; } }
    if (!back) return;
    const n = st.moves.length; st.b = X.dec(st.stack[n - back]); st.stack.splice(-back); st.moves.splice(-back); st.uci.splice(-back);
    st.turn = st.me; st.done = null; st.last = null; st.rep = {}; sel = null; hint = null; st.msg = ['', '<p>Đã đi lại. Hãy thử nước khác.</p>'];
    render(); return void studyPonder();
  }
  else if (d.a && d.a.startsWith('su-')) return setupAction(d.a);
  else if (d.piece) { S.pieces = { k: d.piece, b: X.place(LESSON[d.piece].pos), last: null }; sel = sq(...LESSON[d.piece].sel); }
  else if (d.a === 'reset') { S.pieces.b = X.place(LESSON[S.pieces.k].pos); S.pieces.last = null; sel = sq(...LESSON[S.pieces.k].sel); }
  else if (d.open) { S.open = { k: +d.open, step: 0 }; }
  else if (d.a === 'o0') S.open.step = 0;
  else if (d.a === 'oprev') S.open.step = Math.max(0, S.open.step - 1);
  else if (d.a === 'onext') S.open.step = Math.min(OPEN[S.open.k].m.length, S.open.step + 1);
  else if (d.step) S.open.step = +d.step;
  else if (d.puz) { stopAll(); S.puz = newPuz(+d.puz, S.puz.solved); sel = null; hint = null; }
  else if (d.a === 'pnext') { stopAll(); S.puz = newPuz((S.puz.k + 1) % PUZ.length, S.puz.solved); sel = null; hint = null; }
  else if (d.a === 'preset') { stopAll(); S.puz = newPuz(S.puz.k, S.puz.solved); sel = null; hint = null; }
  else if (d.a === 'phint') return void puzHint();
  else if (d.a === 'psol') {
    stopAll();
    const Z = PUZ[S.puz.k], P = S.puz = newPuz(S.puz.k, S.puz.solved);
    if (Z.sol) { const m = fromU(Z.sol[0]); hint = m; P.msg = ['hint', `<p>Lời giải (Đỏ đi trước):</p><p>${pvLine(P.b, Z.sol, 'r', 20)}</p><p class="small">Mũi tên là nước đầu tiên. Hãy tự đi lại trên bàn cờ.</p>`]; }
    sel = null;
  }
  render();
});
document.addEventListener('keydown', e => {
  if (S.mode !== 'open' || e.target.closest('input,select')) return;
  if (e.key === 'ArrowRight') { S.open.step = Math.min(OPEN[S.open.k].m.length, S.open.step + 1); render(); }
  if (e.key === 'ArrowLeft') { S.open.step = Math.max(0, S.open.step - 1); render(); }
});

const vals = [['Xe', 9], ['Pháo', 4.5], ['Mã', 4], ['Sĩ', 2], ['Tượng', 2], ['Tốt qua sông', 2], ['Tốt', 1]];
$('vals').innerHTML = vals.map(([n, v]) => `<div class="bar"><span>${n}</span><i style="width:${v / 9 * 100}%"></i><span>${v}</span></div>`).join('');

/* ---------- cài đặt ứng dụng và chế độ ngoại tuyến ---------- */
let deferred = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; $('install').style.display = 'inline-block'; });
$('install').addEventListener('click', async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; $('install').style.display = 'none'; });
if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) $('iosTip').style.display = 'none';

// Máy cờ cần trang được "cách ly" (crossOriginIsolated). Trên GitHub Pages, sw.js thêm các header cần thiết,
// nên lần mở đầu tiên trang tự tải lại một lần.
// Phiên bản ứng dụng: tăng cùng version.json mỗi lần phát hành. Khi trên mạng có bản mới, ứng dụng tự tải lại.
const APP_VER = '23';
let updAsk = false;
async function checkUpdate(manual) {
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
    const v = (await r.json()).v;
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) { const reg = await navigator.serviceWorker.getRegistration(); if (reg) reg.update().catch(() => {}); }
    if (v && v !== APP_VER) {
      const g = S.play, mid = busy || (g && g.clk && g.clk.run);
      if (!mid || manual) { location.reload(); return; }
      if (!updAsk) { updAsk = true; const el = $('updBar'); if (el) el.style.display = ''; }
    } else if (manual) alert('Bạn đang dùng bản mới nhất (phiên bản ' + APP_VER + ').');
  } catch (e) { if (manual) alert('Không kiểm tra được, hãy thử lại khi có mạng.'); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate(false); });
async function boot() {
  const sw = 'serviceWorker' in navigator && self.isSecureContext;
  if (sw && !self.crossOriginIsolated) {
    let tried = false;
    try { tried = sessionStorage.getItem('coi-reload') === '1'; } catch (e) {}
    try {
      await Promise.race([navigator.serviceWorker.register('sw.js'), new Promise((_, no) => setTimeout(() => no(new Error('sw timeout')), 4000))]);
      if (!tried) {
        try { sessionStorage.setItem('coi-reload', '1'); } catch (e) { throw e; }
        if (!navigator.serviceWorker.controller) await new Promise(r => { navigator.serviceWorker.addEventListener('controllerchange', r); setTimeout(r, 5000); });
        if (navigator.serviceWorker.controller) { location.reload(); return; }
      }
    } catch (e) {}
  } else if (sw) navigator.serviceWorker.register('sw.js').catch(() => {});
  checkUpdate(false); loadBook();
  $('verTxt').textContent = APP_VER;
  if (!S.play.clk && !S.play.moves.length && S.play.turn !== 'over' && newClock(S.tc)) { S.play.clk = newClock(S.tc); render(); }
  $('updBar').onclick = () => location.reload();
  $('chkUpd').onclick = () => checkUpdate(true);
  const eng = initEngine();
  if (S.mode === 'play') clkResume(S.play);
  render();
  if (S.mode === 'play' && S.play.turn === AI()) aiMove(null, null);
  if (S.mode === 'ana') anaGo();
  if (await eng) engineUp();
  else {
    render();
    if (E.why === 'timeout' || E.why === 'err' || E.why === 'net') { if (await initEngine()) engineUp(); } // thử lại ngay một lần
  }
}
// Mở lại ứng dụng (từ nền): nếu Pikafish chưa chạy thì tự thử lại
document.addEventListener('visibilitychange', () => { if (!document.hidden && E.state === 'off') retryEngine(false); });

if (S.mode === 'pieces') sel = sq(...LESSON[S.pieces.k].sel);
drawGrid(); render();
boot();
}
