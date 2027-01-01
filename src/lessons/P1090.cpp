#include <functional>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;

    // 小根堆：方便每次取出当前最小的两堆
    priority_queue<int, vector<int>, greater<int>> q;
    for (int i = 0; i < n; ++i) {
        int x;
        cin >> x;
        q.push(x);
    }

    long long ans = 0;  // 总代价可能较大，用 long long 累加
    while (q.size() > 1) {
        int x = q.top();
        q.pop();
        int y = q.top();
        q.pop();
        ans += (long long)x + y;  // 本次合并的代价
        q.push(x + y);            // 合并出的新堆放回堆中
    }

    cout << ans << '\n';
    return 0;
}
