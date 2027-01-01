#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<int> a(n);
    for (int &x : a) cin >> x;

    // 标准库排序保证最坏 O(n log n) 次比较，避免固定尾基准退化
    sort(a.begin(), a.end());

    // 按升序输出，相邻数之间一个空格，行末不多打空格，重复元素保留
    for (int i = 0; i < n; ++i) {
        if (i > 0) cout << ' ';
        cout << a[i];
    }
    cout << '\n';
    return 0;
}
