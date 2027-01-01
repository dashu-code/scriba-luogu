#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;

    vector<long long> a(n);
    long long lo = 0, sum = 0; // 下界取最大元素，上界取总和，全部用 long long
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
        lo = max(lo, a[i]);
        sum += a[i];
    }

    long long hi = sum, ans = sum;
    while (lo <= hi) {
        long long mid = lo + (hi - lo) / 2; // 避免加法溢出
        int cnt = 1;
        long long cur = 0;
        for (int i = 0; i < n; ++i) {
            if (cur + a[i] <= mid) {
                cur += a[i]; // 当前段还能装下，尽量往右延伸
            } else {
                ++cnt;       // 装不下就另起一段
                cur = a[i];
            }
        }
        if (cnt <= m) {      // 最少段数不超过 M，就能补切成恰好 M 段
            ans = mid;
            hi = mid - 1;
        } else {
            lo = mid + 1;
        }
    }

    cout << ans << '\n';
    return 0;
}
