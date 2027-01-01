#include <algorithm>
#include <iomanip>
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;

    // 每项保存 (接水时间, 原始编号)
    vector<pair<int, int>> a(n);
    for (int i = 0; i < n; ++i) {
        cin >> a[i].first;
        a[i].second = i + 1;
    }

    // pair 默认先比时间，时间相同再比编号，正好满足题意
    sort(a.begin(), a.end());

    long long sum = 0;  // 所有人等待时间之和
    long long t = 0;    // 前面的人已经用掉的接水总时间
    for (int i = 0; i < n; ++i) {
        if (i > 0) cout << ' ';
        cout << a[i].second;  // 输出排队顺序（原编号）
        sum += t;             // 自己的等待时间，不含自己接水时间
        t += a[i].first;
    }
    cout << '\n';
    cout << fixed << setprecision(2) << (double)sum / n << '\n';
    return 0;
}
