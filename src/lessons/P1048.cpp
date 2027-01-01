#include <algorithm>
#include <iostream>
using namespace std;

// dp[i][j]：只在前 i 株药材中选、总时间不超过 j 分钟时的最大价值
static int dp[105][1005];

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T, M;
    cin >> T >> M;
    int w[105] = {}, v[105] = {};
    for (int i = 1; i <= M; ++i) {
        cin >> w[i] >> v[i];
    }

    for (int i = 1; i <= M; ++i) {
        for (int j = 0; j <= T; ++j) {
            dp[i][j] = dp[i - 1][j];  // 不采第 i 株
            if (j >= w[i]) {
                // 采第 i 株，剩余时间仍从上一行接，避免同一株被重复选择
                dp[i][j] = max(dp[i][j], dp[i - 1][j - w[i]] + v[i]);
            }
        }
    }

    cout << dp[M][T] << '\n';
    return 0;
}
