#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    long long L;
    int N, M;
    if (!(cin >> L >> N >> M)) return 0;

    vector<long long> d(N + 2);
    d[0] = 0;  // 起点
    for (int i = 1; i <= N; ++i) cin >> d[i];
    d[N + 1] = L;  // 终点

    long long lo = 1, hi = L, ans = 0;
    while (lo <= hi) {
        long long mid = lo + (hi - lo) / 2;

        // 贪心检查：最短跳跃距离至少为 mid 时，最少要移走几块
        int cnt = 0;
        long long last = 0;  // 上一块留下的落脚点位置
        for (int i = 1; i <= N; ++i) {
            if (d[i] - last < mid) {
                ++cnt;  // 距离不够，移走当前石头
            } else {
                last = d[i];  // 距离够，留下当前石头
            }
        }
        // 最后一跳不够时，只能移走最后留下的那块中间石头
        if (L - last < mid) ++cnt;

        if (cnt <= M) {  // 可行，尝试更大的最短距离
            ans = mid;
            lo = mid + 1;
        } else {  // 不可行，缩短最短距离
            hi = mid - 1;
        }
    }

    cout << ans << '\n';
    return 0;
}
