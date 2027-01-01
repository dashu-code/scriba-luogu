#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // 题面没有给出导弹个数，一直读到输入结束
    vector<int> a;
    int x;
    while (cin >> x) a.push_back(x);

    // 第一问：最长不上升子序列（允许相等）
    // 把高度取相反数后变成最长不下降子序列，用 upper_bound 让相等元素也能接上
    vector<int> tails;
    for (int v : a) {
        int key = -v;
        auto it = upper_bound(tails.begin(), tails.end(), key);
        if (it == tails.end()) tails.push_back(key);
        else *it = key;
    }
    int ans1 = (int)tails.size();

    // 第二问：最少不上升子序列条数 = 最长严格上升子序列长度
    // 严格上升要求相等元素不能接上，所以用 lower_bound
    tails.clear();
    for (int v : a) {
        auto it = lower_bound(tails.begin(), tails.end(), v);
        if (it == tails.end()) tails.push_back(v);
        else *it = v;
    }
    int ans2 = (int)tails.size();

    cout << ans1 << '\n' << ans2 << '\n';
    return 0;
}
