import java.io.*;
import java.util.*;

public class Main {
    static final int K    = 347;
    static final int K2   = 31;
    static final int MOD  = 1_000_000_007;
    static final int MOD2 = 1_234_567_891;
    static final int MAX  = 5001;
    static long[] arr  = new long[MAX + 1];
    static long[] arr2 = new long[MAX + 1];

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String st = br.readLine();
        br.close();

        int n = st.length();
        long ans = 0;

        // power 테이블 초기화
        arr[0]  = 1;
        arr2[0] = 1;
        for (int i = 1; i <= MAX; i++) {
            arr[i]  = (arr[i - 1]  * K)  % MOD;
            arr2[i] = (arr2[i - 1] * K2) % MOD2;
        }

        // 모든 부분 문자열 길이 size에 대해
        for (int size = 1; size <= n; size++) {
            Set<Long> s = new HashSet<>();
            long hash  = 0, hash2 = 0;

            // 첫 윈도우 해시 계산
            for (int i = 0; i < size; i++) {
                hash  = (hash  + st.charAt(i) * arr[size - 1 - i])  % MOD;
                hash2 = (hash2 + st.charAt(i) * arr2[size - 1 - i]) % MOD2;
            }
            long key = ((long)hash << 32) ^ (long)hash2;
            s.add(key);

            // 롤링 해시로 다음 윈도우들 처리
            for (int i = size; i < n; i++) {
                hash = ((hash - st.charAt(i - size) * arr[size - 1]) % MOD + MOD) % MOD;
                hash = (hash * K) % MOD;
                hash = (hash + st.charAt(i)) % MOD;

                hash2 = ((hash2 - st.charAt(i - size) * arr2[size - 1]) % MOD2 + MOD2) % MOD2;
                hash2 = (hash2 * K2) % MOD2;
                hash2 = (hash2 + st.charAt(i)) % MOD2;

                key = ((long)hash << 32) ^ (long)hash2;
                s.add(key);
            }

            ans += s.size();
        }

        System.out.println(ans);
    }
}