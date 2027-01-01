#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

struct Cell {
    int h, r, c;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int R, C;
    cin >> R >> C;
    vector<vector<int>> height(R, vector<int>(C));
    vector<Cell> cells;
    cells.reserve(R * C);
    for (int r = 0; r < R; ++r) {
        for (int c = 0; c < C; ++c) {
            cin >> height[r][c];
            cells.push_back({height[r][c], r, c});
        }
    }

    sort(cells.begin(), cells.end(), [](const Cell& a, const Cell& b) {
        if (a.h != b.h) return a.h < b.h;
        if (a.r != b.r) return a.r < b.r;
        return a.c < b.c;
    });

    // f[r][c]：从 (r,c) 出发，最多能滑过多少个格子
    vector<vector<int>> f(R, vector<int>(C, 1));
    const int dr[4] = {-1, 1, 0, 0};
    const int dc[4] = {0, 0, -1, 1};
    int ans = 1;

    for (const Cell& cur : cells) {
        for (int d = 0; d < 4; ++d) {
            int nr = cur.r + dr[d];
            int nc = cur.c + dc[d];
            if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;
            // 只允许滑向严格更低的格子，等高格不能相接
            if (height[nr][nc] < cur.h) {
                f[cur.r][cur.c] = max(f[cur.r][cur.c], f[nr][nc] + 1);
            }
        }
        ans = max(ans, f[cur.r][cur.c]);
    }

    cout << ans << '\n';
    return 0;
}
