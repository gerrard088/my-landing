export const content = {
  brand: '지금몇석',
  nav: [
    { label: '좌석 현황', id: 'seat-demo' },
    { label: '이용 방법', id: 'how-to-use' },
  ],
  hero: {
    title: '혼자 앉을 한 자리도, 친구 넷이 함께할 한 테이블도',
    description:
      '고객과 직원이 확인한 좌석 정보를 확인하고 원하는 인원에 맞는 카페를 찾아보세요. 좌석 현황은 도착 시점과 다를 수 있어요.',
    button: '인원별 좌석 현황 보기',
  },
  demo: {
    title: '원하는 인원으로 좌석 찾아보기',
    description: '예시 매장의 좌석 상태를 바꿔보며 검색 결과가 어떻게 달라지는지 확인해 보세요.',
  },
  update: {
    title: '좌석 정보, 직접 바꿔보세요',
    description: '손님과 직원이 확인한 정보가 카페 현황에 바로 반영됩니다.',
  },
  guide: {
    title: '좌석 정보는 이렇게 읽어주세요',
  },
  footer: '수업용 좌석 현황 데모',
}

export const initialCafes = [
  {
    id: 'campus',
    name: '캠퍼스커피',
    tables: [
      { id: 'campus-2-1', capacity: 2, label: '2인 테이블 1' },
      { id: 'campus-2-2', capacity: 2, label: '2인 테이블 2' },
      { id: 'campus-1-1', capacity: 1, label: '1인 테이블 1' },
      { id: 'campus-1-2', capacity: 1, label: '1인 테이블 2' },
    ],
  },
  {
    id: 'alley',
    name: '골목로스터리',
    tables: [
      { id: 'alley-1-1', capacity: 1, label: '1인 테이블 1' },
      { id: 'alley-1-2', capacity: 1, label: '1인 테이블 2' },
      { id: 'alley-1-3', capacity: 1, label: '1인 테이블 3' },
      { id: 'alley-1-4', capacity: 1, label: '1인 테이블 4' },
    ],
  },
  {
    id: 'afternoon',
    name: '오후카페',
    tables: [
      { id: 'afternoon-4-1', capacity: 4, label: '4인 테이블 1' },
    ],
  },
]
