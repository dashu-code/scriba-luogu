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

    // L[i]：以第 i 人为峰顶左侧（含第 i 人）能留下的最长严格上升人数
    vector<int> L(n, 1), R(n, 1);
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < i; ++j) {
            if (a[j] < a[i]) L[i] = max(L[i], L[j] + 1); // 严格上升，相等不能接
        }
    }

    // R[i]：以第 i 人为峰顶右侧（含第 i 人）能留下的最长严格下降人数
    for (int i = n - 1; i >= 0; --i) {
        for (int j = n - 1; j > i; --j) {
            if (a[j] < a[i]) R[i] = max(R[i], R[j] + 1); // 严格下降，相等不能接
        }
    }

    int keep = 0;
    for (int i = 0; i < n; ++i) {
        keep = max(keep, L[i] + R[i] - 1); // 峰顶被左右各算一次，要减 1
    }

    cout << n - keep << '\n';
    return 0;
}
