#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int w, n;
    if (!(cin >> w >> n)) return 0;

    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    sort(a.begin(), a.end());  // 从小到大排序，便于两端配对

    int l = 0, r = n - 1, ans = 0;
    while (l <= r) {
        if (l == r) {  // 只剩一件，单独成组
            ++ans;
            break;
        }
        if (a[l] + a[r] <= w) {  // 最便宜的和最贵的能同组
            ++ans;
            ++l;
            --r;
        } else {  // 最贵的连最便宜的也配不上，只能单独成组
            ++ans;
            --r;
        }
    }

    cout << ans << '\n';
    return 0;
}
