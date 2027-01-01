#include <algorithm>
#include <iostream>
using namespace std;

// a[i][j] 先存原数，填表后改存从 (i,j) 走到最底行的最大路径和
static int a[1005][1005];

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j <= i; ++j) {
            cin >> a[i][j];
        }
    }

    // 最底行不需要修改；从倒数第二行开始，自底向上利用下一行已算好的结果
    for (int i = n - 2; i >= 0; --i) {
        for (int j = 0; j <= i; ++j) {
            a[i][j] += max(a[i + 1][j], a[i + 1][j + 1]);
        }
    }

    cout << a[0][0] << '\n';
    return 0;
}
