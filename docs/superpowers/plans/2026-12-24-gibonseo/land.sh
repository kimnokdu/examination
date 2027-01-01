# 쓰는 법: land.sh <번호> <합침 말> <적는 말>  (progress/notes 는 먼저 고쳐 두지 않고 stdin 의 파이썬이 고친다)
cd $REPO; S=$S; T='
Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01Hca2zV4MLbHNzc9BfVXgZP'
[ -z "$(git -C $S/book-$1 status -s)" ] || { echo 안 커밋된 것 있음; exit 1; }
git merge --no-ff book/$1 -m "$2
$T" | tail -1 || exit 1
python3 - || exit 1
for i in 1 2 3; do (npx vitest run --shard=$i/3 > $S/t$i.log 2>&1; echo "shard $i exit $?" >> $S/t$i.log) & done; npx tsc --noEmit -p . || { echo tsc 실패; wait; exit 1; }; wait
grep -hE 'Tests |FAIL|exit' $S/t[123].log
[ $(grep -h 'exit 0' $S/t[123].log | wc -l) = 3 ] || exit 1
git commit -qam "$3
$T"; git push 2>&1 | tail -1; rm $S/book-$1/node_modules; git worktree remove --force $S/book-$1; git branch -d book/$1
N=$(grep -hoE 'Tests +[0-9]+ passed' $S/t[123].log | grep -oE '[0-9]+' | paste -sd+ | bc); sed -i "s/전체 시험 [0-9,]*개/전체 시험 $N개/" $S/pr5.md; echo 모두 $N; P=$(cat $S/prnum 2>/dev/null); [ -z "$P" ] || gh api -X PATCH repos/kimnokdu/examination/pulls/$P -F body=@$S/pr5.md --jq .state
