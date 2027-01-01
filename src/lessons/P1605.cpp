#include <iostream>
using namespace std;

int N, M, T;
int sx, sy, fx, fy;
bool blocked[6][6];
bool vis[6][6];
long long ans = 0;
const int dr[4] = {-1, 1, 0, 0};
const int dc[4] = {0, 0, -1, 1};

void dfs(int x, int y) {
    if (x == fx && y == fy) {  // 到达终点，当前路线完整
        ++ans;
        return;
    }
    for (int d = 0; d < 4; ++d) {
        int nx = x + dr[d];
        int ny = y + dc[d];
        if (nx < 0 || nx >= N || ny < 0 || ny >= M) continue;
        if (blocked[nx][ny] || vis[nx][ny]) continue;
        vis[nx][ny] = true;    // 进入前标记，防止同一路线重复走格
        dfs(nx, ny);
        vis[nx][ny] = false;   // 回溯，让其他路线还能使用这一格
    }
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    cin >> N >> M >> T;
    cin >> sx >> sy >> fx >> fy;
    // 输入从 1 开始计，统一减 1 变成从 0 开始，方便数组下标和边界判断
    --sx;
    --sy;
    --fx;
    --fy;

    for (int i = 0; i < T; ++i) {
        int x, y;
        cin >> x >> y;
        --x;
        --y;
        blocked[x][y] = true;
    }

    vis[sx][sy] = true;
    dfs(sx, sy);

    cout << ans << '\n';
    return 0;
}
