#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string A, B;
    cin >> A >> B;
    int n = static_cast<int>(A.size());
    int m = static_cast<int>(B.size());

    // 二维转移只需上一行和当前行，滚动数组避免 2000×2000 的大表占栈
    vector<int> prev(m + 1), cur(m + 1);
    for (int j = 0; j <= m; ++j) {
        prev[j] = j;  // 空串 A 变成 B 的前 j 个字符，需要插入 j 次
    }

    for (int i = 1; i <= n; ++i) {
        cur[0] = i;  // A 的前 i 个字符变成空串，需要删除 i 次
        for (int j = 1; j <= m; ++j) {
            if (A[i - 1] == B[j - 1]) {
                cur[j] = prev[j - 1];  // 末尾字符相同，不用操作
            } else {
                // 依次对应：替换（左上）、删除（上方）、插入（左方）
                cur[j] = min({prev[j - 1], prev[j], cur[j - 1]}) + 1;
            }
        }
        swap(prev, cur);
    }

    cout << prev[m] << '\n';
    return 0;
}
