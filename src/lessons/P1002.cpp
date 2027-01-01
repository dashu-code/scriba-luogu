#include <cstdlib>
#include <iostream>
using namespace std;

int main() {
    int n, m, x, y;
    cin >> n >> m >> x >> y;
    long long dp[21][21] = {};
    for (int i = 0; i <= n; ++i) {
        for (int j = 0; j <= m; ++j) {
            int dx = abs(i - x), dy = abs(j - y);
            bool blocked = (dx == 0 && dy == 0) ||
                           (dx == 1 && dy == 2) ||
                           (dx == 2 && dy == 1);
            if (blocked) {
                dp[i][j] = 0;
                continue;
            }
            if (i == 0 && j == 0) {
                dp[0][0] = 1;
                continue;
            }
            long long up = i > 0 ? dp[i-1][j] : 0;
            long long left = j > 0 ? dp[i][j-1] : 0;
            dp[i][j] = up + left;
        }
    }
    cout << dp[n][m] << '\n';
    return 0;
}
